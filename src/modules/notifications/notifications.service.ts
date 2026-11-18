import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { Db } from "../../infrastructure/db";
import { ok } from "../../common/http";
import {
  Context,
  Tx,
  required,
  pager,
  newest,
} from "../../common/trip-context";
import * as dto from "./notifications.dto";
import { Notification } from "@prisma/client";
async function render(tx: Tx, uid: string, rows: Notification[]) {
  const ids = rows.map((r) => r.resourceId);
  const invites = await tx.invitation.findMany({
    where: {
      id: { in: ids },
      recipientId: uid,
      status: "pending",
      expiresAt: { gt: new Date() },
    },
    include: { trip: true },
  });
  const activities = await tx.activity.findMany({
    where: {
      id: { in: ids },
      trip: { members: { some: { userId: uid, state: "active" } } },
    },
    include: { trip: true },
  });
  return rows.map(({ id, type, createdAt, readAt, resourceId }) => {
    const base = { id, type, createdAt, readAt };
    const i = invites.find((x) => x.id === resourceId);
    if (type === "invitation" && i)
      return {
        ...base,
        title: "Приглашение в поездку",
        message: i.trip.title,
        resourceAvailable: true,
        resourceType: "invitation",
        resourceId,
        tripId: i.tripId,
      };
    const a = activities.find((x) => x.id === resourceId);
    if (type !== "invitation" && a)
      return {
        ...base,
        title:
          type === "activity_reminder"
            ? "Скоро мероприятие"
            : "Программа изменилась",
        message: [a.title, a.scheduledDate, a.startLocalTime, a.trip.timezone]
          .filter(Boolean)
          .join(" · "),
        resourceAvailable: true,
        resourceType: "activity",
        resourceId,
        tripId: a.tripId,
      };
    return {
      ...base,
      title: "Уведомление",
      message: "Объект больше недоступен",
      resourceAvailable: false,
      resourceType: null,
      resourceId: null,
      tripId: null,
    };
  });
}
@Injectable()
export class NotificationsService {
  constructor(private db: Db) {}
  list(c: Context, q: z.infer<typeof dto.filters>) {
    const p = pager(c, q);
    return this.db.$transaction(
      async (tx) => {
        const rows = await tx.notification.findMany({
          ...p.args,
          orderBy: newest,
          where: { userId: c.uid, readAt: q.unreadOnly ? null : undefined },
        });
        return p.result(await render(tx, c.uid, rows));
      },
      { isolationLevel: "RepeatableRead" },
    );
  }
  async count(c: Context) {
    return ok({
      count: await this.db.notification.count({
        where: { userId: c.uid, readAt: null },
      }),
    });
  }
  mark(c: Context, data: z.infer<typeof dto.mark>) {
    return this.db.$transaction(async (tx) => {
      const where = { userId: c.uid, id: c.id };
      await tx.notification.updateMany({
        where: { ...where, readAt: null },
        data: { readAt: new Date() },
      });
      return ok(
        (
          await render(tx, c.uid, [
            required(await tx.notification.findFirst({ where })),
          ])
        )[0],
      );
    });
  }
}
