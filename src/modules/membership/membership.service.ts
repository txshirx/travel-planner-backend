import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { Db } from "../../infrastructure/db";
import { ok, fail } from "../../common/http";
import {
  Context,
  Tx,
  check,
  owner,
  required,
  bump,
  lock,
  scoped,
  pager,
  newest,
  categories,
} from "../../common/trip-context";
import * as dto from "./membership.dto";
import { Member, Invitation } from "@prisma/client";

function member(
  { userId, user, ...m }: Member & { user: { name: string } },
  uid: string,
) {
  return { ...m, displayName: user.name, isMe: userId === uid };
}
const withName = { user: { select: { name: true } } };
function invitation(
  { recipientId, trip, ...i }: Invitation & { trip: { title: string } },
  uid: string,
) {
  return {
    ...i,
    tripTitle: trip.title,
    isRecipient: recipientId === uid,
    role: "participant",
    status:
      i.status === "pending" && i.expiresAt <= new Date()
        ? "expired"
        : i.status,
  };
}
@Injectable()
export class MembershipService {
  constructor(private db: Db) {}
  reference(c: Context) {
    const labels = [
      "Транспорт",
      "Жильё",
      "Питание",
      "Достопримечательности",
      "Развлечения",
      "Покупки",
      "Другое",
    ];
    const names = new Intl.DisplayNames("ru", { type: "currency" });
    return ok({
      currencies: Intl.supportedValuesOf("currency").map((code) => ({
        code,
        label: names.of(code),
        minorUnitDigits: new Intl.NumberFormat("ru", {
          style: "currency",
          currency: code,
        }).resolvedOptions().maximumFractionDigits,
      })),
      timezones: ["UTC", ...Intl.supportedValuesOf("timeZone")],
      activityCategories: categories.map((code, i) => ({
        code,
        label: labels[i],
      })),
    });
  }
  members(c: Context, q: z.infer<typeof dto.members>) {
    return scoped(this.db, c, async (tx) => {
      const p = pager(c, q);
      return p.result(
        (
          await tx.member.findMany({
            ...p.args,
            where: { tripId: c.tripId, state: q.state, role: q.role },
            orderBy: newest,
            include: withName,
          })
        ).map((m) => member(m, c.uid)),
      );
    });
  }
  exclude(c: Context) {
    return scoped(this.db, c, async (tx, me) => {
      owner(me);
      const m = required(
        await tx.member.findFirst({
          where: { id: c.id, tripId: c.tripId, state: "active" },
        }),
      );
      if (m.role === "organizer") fail(409, "ORGANIZER_REQUIRED");
      check(c, m);
      await tx.member.update({
        where: { id: m.id },
        data: { state: "removed", version: bump },
      });
    });
  }
  sent(c: Context, q: z.infer<typeof dto.page>) {
    return scoped(this.db, c, async (tx, me) => {
      owner(me);
      return this.list(tx, c, q, true);
    });
  }
  incoming(c: Context, q: z.infer<typeof dto.page>) {
    return this.list(this.db, c, q, false);
  }
  private async list(
    tx: Tx,
    c: Context,
    q: z.infer<typeof dto.page>,
    sent: boolean,
  ) {
    const p = pager(c, q);
    return p.result(
      (
        await tx.invitation.findMany({
          ...p.args,
          where: sent
            ? { tripId: c.tripId }
            : {
                recipientId: c.uid,
                status: "pending",
                expiresAt: { gt: new Date() },
              },
          include: { trip: true },
          orderBy: newest,
        })
      ).map((i) => invitation(i, c.uid)),
    );
  }
  invite(c: Context, data: z.infer<typeof dto.invite>) {
    return scoped(this.db, c, async (tx, me) => {
      owner(me);
      const recipient = await tx.user.findUnique({
        where: { email: data.recipientEmail },
      });
      if (!recipient) fail(422, "RECIPIENT_NOT_FOUND");
      const tripId = c.tripId,
        recipientId = recipient.id;
      if (
        await tx.member.findFirst({
          where: { tripId, userId: recipientId, state: "active" },
        })
      )
        fail(409, "ALREADY_MEMBER");
      if (
        await tx.invitation.findFirst({
          where: {
            tripId,
            recipientId,
            status: "pending",
            expiresAt: { gt: new Date() },
          },
        })
      )
        fail(409, "INVITATION_ALREADY_PENDING");
      const i = await tx.invitation.create({
        data: {
          tripId,
          recipientId,
          expiresAt: new Date(Date.now() + 72 * 3600000),
        },
        include: { trip: true },
      });
      await tx.notification.create({
        data: {
          type: "invitation",
          resourceId: i.id,
          tripId,
          userId: recipientId,
        },
      });
      return ok(invitation(i, c.uid));
    });
  }
  revoke(c: Context) {
    return scoped(this.db, c, async (tx, me) => {
      owner(me);
      const i = required(
        await tx.invitation.findFirst({
          where: { id: c.id, tripId: c.tripId },
        }),
      );
      check(c, i);
      if (i.status !== "pending" || i.expiresAt <= new Date())
        fail(409, "INVITATION_INACTIVE");
      await tx.invitation.update({
        where: { id: i.id },
        data: { status: "revoked", version: bump },
      });
    });
  }
  async accept(c: Context) {
    const where = { id: c.id, recipientId: c.uid };
    const { tripId } = required(await this.db.invitation.findFirst({ where }));
    return this.db.$transaction(async (tx) => {
      await lock(tx, tripId);
      const i = required(await tx.invitation.findFirst({ where }));
      const pair = { tripId, userId: c.uid };
      if (i.status === "accepted") {
        const active = await tx.member.findFirst({
          where: { ...pair, state: "active" },
          include: withName,
        });
        if (active) return ok(member(active, c.uid));
      }
      if (i.status !== "pending" || i.expiresAt <= new Date())
        fail(409, "INVITATION_INACTIVE");
      await tx.invitation.update({
        where: { id: i.id },
        data: { status: "accepted", version: bump },
      });
      return ok(
        member(
          await tx.member.upsert({
            where: { tripId_userId: pair },
            create: { ...pair, role: "participant" },
            update: { state: "active", version: bump },
            include: withName,
          }),
          c.uid,
        ),
      );
    });
  }
}
