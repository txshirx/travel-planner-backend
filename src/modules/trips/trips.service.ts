import { Context, scoped, owner, check, bump } from "../../common/trip-context";
import { TripPatchDto } from "./dto/trips.dto";
import { pager } from "../../common/trip-context";
import { Injectable } from "@nestjs/common";
import { Member, Trip, Prisma } from "@prisma/client";
import { digest, fail, ok } from "../../common/http";
import { Db } from "../../infrastructure/db";
import { CreateTripDto, ListTripsDto } from "./dto/trips.dto";
function dto(
  { members, startDate, endDate, ...trip }: Trip & { members: Member[] },
  uid: string,
) {
  const me = members.find((m) => m.userId === uid)!,
    owner = me.role === "organizer";
  return {
    ...trip,
    startDate: startDate.toISOString().slice(0, 10),
    endDate: endDate.toISOString().slice(0, 10),
    organizerMemberId: members.find((m) => m.role === "organizer")!.id,
    myMemberId: me.id,
    myRole: me.role,
    permissions: {
      manageTrip: owner,
      manageMembers: owner,
      editSharedData: true,
      addExpense: true,
    },
  };
}

@Injectable()
export class TripsService {
  constructor(private db: Db) {}
  async create(userId: string, key: string, data: CreateTripDto) {
    const hash = digest(JSON.stringify(data));
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${userId}))`;
      const prior = await tx.replay.findUnique({
        where: { userId_key: { userId, key } },
      });
      if (prior) {
        if (
          !(await tx.member.findFirst({
            where: { userId, state: "active", tripId: prior.tripId },
          }))
        )
          fail(404, "NOT_FOUND");
        if (prior.digest !== hash) fail(409, "IDEMPOTENCY_CONFLICT");
        return prior.response;
      }
      const trip = await tx.trip.create({
        data: {
          ...data,
          startDate: new Date(data.startDate),
          endDate: new Date(data.endDate),
          members: { create: { userId, role: "organizer" } },
          budget: { create: {} },
          categories: {
            create: ["Транспорт", "Жильё", "Еда", "Развлечения", "Прочее"].map(
              (name) => ({ name }),
            ),
          },
        },
        include: { members: true },
      });
      const response = ok(dto(trip, userId));
      await tx.replay.create({
        data: {
          userId,
          key,
          tripId: trip.id,
          digest: hash,
          response: JSON.parse(JSON.stringify(response)),
        },
      });
      return response;
    });
  }

  async detail(userId: string, id: string) {
    const trip = await this.db.trip.findFirst({
      where: {
        id,
        members: { some: { userId, state: "active" } },
      },
      include: { members: true },
    });
    if (!trip) fail(404, "NOT_FOUND");
    return ok(dto(trip, userId));
  }

  async list(userId: string, { limit, cursor, status }: ListTripsDto) {
    const p = pager(
      { uid: userId, tripId: "", id: "", operation: "GET /trips" },
      { limit, cursor, ...(status ? { status } : {}) },
    );
    const where: Prisma.TripWhereInput = {
      members: { some: { userId, state: "active" } },
      status,
    };
    if (
      p.args.cursor &&
      !(await this.db.trip.findFirst({
        where: { ...where, id: p.args.cursor.id },
      }))
    )
      fail(422, "INVALID_CURSOR");
    const rows = await this.db.trip.findMany({
      where,
      include: { members: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...p.args,
    });
    return p.result(rows.map((t) => dto(t, userId)));
  }
  edit(c: Context, data: TripPatchDto) {
    return scoped(this.db, c, async (tx, me, t) => {
      owner(me);
      check(c, t);
      return ok(
        dto(
          await tx.trip.update({
            where: { id: t.id },
            data: { ...data, version: bump },
            include: { members: true },
          }),
          c.uid,
        ),
      );
    });
  }
  remove(c: Context) {
    return scoped(this.db, c, async (tx, me, t) => {
      owner(me);
      check(c, t);
      await tx.replay.deleteMany({ where: { tripId: t.id } });
      await tx.trip.delete({ where: { id: t.id } });
    });
  }
}
