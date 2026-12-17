import { Injectable } from "@nestjs/common";
import { z } from "zod";
import { Db } from "../../infrastructure/db";
import { ok, fail } from "../../common/http";
import {
  Context,
  Tx,
  check,
  required,
  bump,
  scoped,
  pager,
  newest,
} from "../../common/trip-context";
import * as dto from "./itinerary.dto";
import { Activity, Location, Trip } from "@prisma/client";
import { Temporal } from "@js-temporal/polyfill";
const permissions = { canEdit: true, canDelete: true };
const include = { _count: { select: { activities: true } } };
function placeView({
  _count,
  ...place
}: Location & { _count: { activities: number } }) {
  return { ...place, linkedActivityCount: _count.activities, permissions };
}
async function findPlace(tx: Tx, { id, tripId }: Context) {
  return required(
    await tx.location.findFirst({ where: { id, tripId }, include }),
  );
}
async function findActivity(tx: Tx, { id, tripId }: Context) {
  return required(await tx.activity.findFirst({ where: { id, tripId } }));
}
async function changed(tx: Tx, tripId: string) {
  await tx.trip.update({
    where: { id: tripId },
    data: { scheduleVersion: bump },
  });
}
async function notify(tx: Tx, c: Context, resourceId: string) {
  const recipients = await tx.member.findMany({
    where: { tripId: c.tripId, state: "active", userId: { not: c.uid } },
  });
  await tx.notification.createMany({
    data: recipients.map((m) => ({
      userId: m.userId,
      tripId: c.tripId,
      type: "itinerary_changed",
      resourceId,
    })),
  });
}
async function references(
  tx: Tx,
  oldId?: string | null,
  newId?: string | null,
) {
  if (oldId === newId) return;
  for (const id of [oldId, newId])
    if (id)
      await tx.location.update({
        where: { id },
        data: { referencesVersion: bump },
      });
}
export function instant(
  zone: string,
  date?: string | null,
  time?: string | null,
  offset?: number | null,
) {
  if (!time) {
    if (offset != null) fail(422, "INVALID_OFFSET");
    return null;
  }
  if (!date) fail(422, "DATE_REQUIRED");
  const local = Temporal.PlainDateTime.from(date + "T" + time);
  const candidates = (["earlier", "later"] as const)
    .map((disambiguation) => local.toZonedDateTime(zone, { disambiguation }))
    .filter((t) => t.toPlainDateTime().equals(local));
  if (!candidates.length) fail(422, "NONEXISTENT_TIME");
  if (
    offset == null &&
    candidates[0].epochMilliseconds !== candidates[1].epochMilliseconds
  )
    fail(422, "AMBIGUOUS_TIME");
  const chosen = candidates.find(
    (t) => offset == null || t.offsetNanoseconds / 6e10 === offset,
  );
  if (!chosen) fail(422, "INVALID_OFFSET");
  return new Date(chosen.epochMilliseconds);
}
async function save(
  tx: Tx,
  c: Context,
  t: Trip,
  input: z.infer<typeof dto.activity>,
  old?: Activity,
) {
  const tripId = t.id,
    date = input.scheduledDate ?? null;
  if (date && (new Date(date) < t.startDate || new Date(date) > t.endDate))
    fail(422, "OUTSIDE_TRIP");
  const startsAt = instant(
    t.timezone,
    date,
    input.startLocalTime,
    input.startOffsetMinutes,
  );
  const endsAt = instant(
    t.timezone,
    date,
    input.endLocalTime,
    input.endOffsetMinutes,
  );
  if (
    endsAt &&
    (!startsAt ||
      endsAt <= startsAt ||
      input.endLocalTime! <= input.startLocalTime!)
  )
    fail(422, "INVALID_INTERVAL");
  if (input.locationId)
    required(
      await tx.location.findFirst({ where: { id: input.locationId, tripId } }),
    );
  const position =
    old && old.scheduledDate === date
      ? old.position
      : 1 +
        ((
          await tx.activity.aggregate({
            where: { tripId, scheduledDate: date },
            _max: { position: true },
          })
        )._max.position ?? -1);
  const data = { ...input, startsAt, endsAt, position };
  const row = old
    ? await tx.activity.update({
        where: { id: old.id },
        data: { ...data, version: bump },
      })
    : await tx.activity.create({ data: { ...data, tripId } });
  await changed(tx, tripId);
  await references(tx, old?.locationId, row.locationId);
  const moved =
    old?.startsAt?.getTime() !== startsAt?.getTime() ||
    old?.status !== row.status;
  if (moved) {
    await tx.reminder.deleteMany({ where: { activityId: row.id } });
    if (startsAt && row.status === "planned" && startsAt.getTime() > Date.now())
      await tx.reminder.create({
        data: {
          activityId: row.id,
          runAt: new Date(Math.max(Date.now(), startsAt.getTime() - 3600000)),
        },
      });
  }
  if (
    !old ||
    moved ||
    old.scheduledDate !== date ||
    old.endsAt?.getTime() !== endsAt?.getTime() ||
    old.locationId !== row.locationId
  )
    await notify(tx, c, row.id);
  const matches =
    startsAt && endsAt && row.status !== "cancelled"
      ? await tx.activity.findMany({
          where: {
            tripId,
            id: { not: row.id },
            status: { not: "cancelled" },
            startsAt: { lt: endsAt },
            endsAt: { gt: startsAt },
          },
          select: { id: true },
        })
      : [];
  return {
    data: { ...row, permissions },
    warnings: matches.length
      ? [
          {
            code: "SCHEDULE_OVERLAP",
            message: "Мероприятия пересекаются",
            resourceIds: matches.map((m) => m.id),
          },
        ]
      : [],
  };
}
@Injectable()
export class ItineraryService {
  constructor(private db: Db) {}
  schedule(c: Context) {
    return scoped(this.db, c, async (tx, me, t) => {
      const counts = new Map(
        (
          await tx.activity.groupBy({
            by: ["scheduledDate"],
            where: { tripId: t.id },
            _count: true,
          })
        ).map((x) => [x.scheduledDate, x._count]),
      );
      const days = [];
      for (let d = +t.startDate; d <= +t.endDate; d += 86400000) {
        const date = new Date(d).toISOString().slice(0, 10);
        days.push({ date, activityCount: counts.get(date) ?? 0 });
      }
      return ok({
        tripId: t.id,
        scheduleVersion: t.scheduleVersion,
        days,
        unscheduledCount: counts.get(null) ?? 0,
      });
    });
  }
  activities(c: Context, q: z.infer<typeof dto.activityFilters>) {
    return scoped(this.db, c, async (tx) => {
      const p = pager(c, q);
      return p.result(
        (
          await tx.activity.findMany({
            ...p.args,
            where: {
              tripId: c.tripId,
              locationId: q.locationId,
              scheduledDate: q.unscheduled ? null : q.date,
            },
            orderBy: [
              { scheduledDate: { sort: "asc", nulls: "last" } },
              { position: "asc" },
              { id: "asc" },
            ],
          })
        ).map((a) => ({ ...a, permissions })),
      );
    });
  }
  detail(c: Context) {
    return scoped(this.db, c, async (tx) =>
      ok({ ...(await findActivity(tx, c)), permissions }),
    );
  }
  add(c: Context, data: z.infer<typeof dto.activity>) {
    return scoped(this.db, c, (tx, me, t) => save(tx, c, t, data), data);
  }
  edit(c: Context, data: z.infer<typeof dto.patch>) {
    return scoped(this.db, c, async (tx, me, t) => {
      const old = await findActivity(tx, c);
      check(c, old);
      const merged = { ...old, ...data };
      if (data.scheduledDate !== undefined || data.startLocalTime !== undefined)
        merged.startOffsetMinutes = data.startOffsetMinutes ?? null;
      if (data.scheduledDate !== undefined || data.endLocalTime !== undefined)
        merged.endOffsetMinutes = data.endOffsetMinutes ?? null;
      return save(tx, c, t, dto.activity.strip().parse(merged), old);
    });
  }
  remove(c: Context) {
    return scoped(this.db, c, async (tx) => {
      const a = await findActivity(tx, c);
      check(c, a);
      await tx.activity.delete({ where: { id: a.id } });
      await references(tx, a.locationId);
      await changed(tx, c.tripId);
      await notify(tx, c, a.id);
    });
  }
  places(c: Context, q: z.infer<typeof dto.placeFilters>) {
    return scoped(this.db, c, async (tx) => {
      const p = pager(c, q);
      return p.result(
        (
          await tx.location.findMany({
            ...p.args,
            orderBy: newest,
            where: {
              tripId: c.tripId,
              activities:
                q.day || q.activityCategory
                  ? {
                      some: {
                        scheduledDate: q.day,
                        category: q.activityCategory,
                      },
                    }
                  : undefined,
            },
            include,
          })
        ).map(placeView),
      );
    });
  }
  place(c: Context) {
    return scoped(this.db, c, async (tx) =>
      ok(placeView(await findPlace(tx, c))),
    );
  }
  createPlace(c: Context, data: z.infer<typeof dto.place>) {
    return scoped(
      this.db,
      c,
      async (tx) =>
        ok(
          placeView(
            await tx.location.create({
              data: { ...data, tripId: c.tripId },
              include,
            }),
          ),
        ),
      data,
    );
  }
  editPlace(c: Context, data: z.infer<typeof dto.placePatch>) {
    return scoped(this.db, c, async (tx) => {
      check(c, await findPlace(tx, c));
      return ok(
        placeView(
          await tx.location.update({
            where: { id: c.id },
            data: { ...data, version: bump },
            include,
          }),
        ),
      );
    });
  }
  deletePlace(c: Context, q: z.infer<typeof dto.detach>) {
    return scoped(this.db, c, async (tx) => {
      const place = await findPlace(tx, c);
      check(c, place);
      if (place.referencesVersion !== q.expectedReferencesVersion)
        fail(409, "RELATED_DATA_CHANGED");
      if (place._count.activities) {
        if (!q.detachActivities) fail(409, "LOCATION_IN_USE");
        const affected = await tx.activity.updateManyAndReturn({
          where: { locationId: c.id },
          data: { locationId: null, version: bump },
        });
        await changed(tx, c.tripId);
        for (const a of affected) await notify(tx, c, a.id);
      }
      await tx.location.delete({ where: { id: c.id } });
    });
  }
}
