import { Controller, Post, Get, Req } from "@nestjs/common";
import { Request } from "express";
import { z } from "zod";
import { Member, Trip, Prisma } from "@prisma/client";
import { current, currency, digest, fail, ok } from "../common/http";
import { Db } from "../infrastructure/db";
const input = z
  .strictObject({
    title: z.string().trim().min(1).max(200),
    destination: z.string().trim().min(1).max(300),
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    currencyCode: currency,
    timezone: z
      .string()
      .refine(
        (v) => v === "UTC" || Intl.supportedValuesOf("timeZone").includes(v),
      ),
  })
  .refine((t) => t.startDate <= t.endDate);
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
@Controller("trips")
export class Trips {
  constructor(private db: Db) {}
  @Post() async create(@Req() r: Request) {
    const { id: userId } = await current(this.db, r);
    const key = z.uuid().parse(r.get("Idempotency-Key")),
      data = input.parse(r.body),
      hash = digest(JSON.stringify(data));
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${userId}))`;
      const prior = await tx.replay.findUnique({
        where: { userId_key: { userId, key } },
      });
      if (prior) {
        if (
          !(await tx.member.findFirst({
            where: { userId, tripId: prior.tripId },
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
  @Get(":tripId") async detail(@Req() r: Request) {
    const { id: userId } = await current(this.db, r);
    const trip = await this.db.trip.findFirst({
      where: {
        id: z.uuid().parse(r.params.tripId),
        members: { some: { userId } },
      },
      include: { members: true },
    });
    if (!trip) fail(404, "NOT_FOUND");
    return ok(dto(trip, userId));
  }
  @Get() async list(@Req() r: Request) {
    const { id: userId } = await current(this.db, r);
    const { limit, cursor, status } = z
      .strictObject({
        limit: z.coerce.number().int().min(1).max(100).default(20),
        cursor: z.uuid().optional(),
        status: z
          .enum(["draft", "planning", "in_progress", "completed"])
          .optional(),
      })
      .parse(r.query);
    const where: Prisma.TripWhereInput = {
      members: { some: { userId } },
      status,
    };
    if (
      cursor &&
      !(await this.db.trip.findFirst({ where: { ...where, id: cursor } }))
    )
      fail(422, "INVALID_CURSOR");
    const rows = await this.db.trip.findMany({
      where,
      include: { members: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });
    return {
      items: rows.slice(0, limit).map((t) => dto(t, userId)),
      nextCursor: rows.length > limit ? rows[limit - 1].id : null,
    };
  }
}
