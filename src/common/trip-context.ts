import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Request } from "express";
import { Prisma, Member, Trip } from "@prisma/client";
import { z } from "zod";
import { Db } from "../infrastructure/db";
import { digest, fail, token, version } from "./http";
export type Tx = Prisma.TransactionClient;
export type Context = {
  uid: string;
  tripId: string;
  id: string;
  expected?: number;
  key?: string;
  operation: string;
};
export const ContextParam = createParamDecorator(
  (options: string, ctx: ExecutionContext): Context => {
    const r = ctx
      .switchToHttp()
      .getRequest<Request & { user: { id: string } }>();
    const { tripId, ...ids } = z.record(z.string(), z.uuid()).parse(r.params);
    return {
      uid: r.user.id,
      tripId,
      id: Object.values(ids)[0],
      expected: options.includes("v") ? version(r) : undefined,
      key: options.includes("k")
        ? z.uuid().parse(r.get("Idempotency-Key"))
        : undefined,
      operation: r.method + " " + r.path,
    };
  },
);
export function required<T>(value: T | null | undefined): T {
  if (!value) fail(404, "NOT_FOUND");
  return value;
}
export function check(c: Context, row: { version: number }) {
  if (row.version !== c.expected) fail(409, "VERSION_CONFLICT");
}
export function owner(me: Member) {
  if (me.role !== "organizer") fail(403, "FORBIDDEN");
}
export const bump = { increment: 1 };
export async function lock(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT id FROM "Trip" WHERE id=${id}::uuid FOR UPDATE`;
}
export function scoped<T>(
  db: Db,
  c: Context,
  fn: (tx: Tx, me: Member, trip: Trip) => Promise<T>,
  body?: unknown,
) {
  const { uid: userId, tripId, key } = c;
  const read = c.operation.startsWith("GET ");
  return db.$transaction(
    async (tx) => {
      if (!read) await lock(tx, tripId);
      const me = required(
        await tx.member.findFirst({
          where: { tripId, userId, state: "active" },
        }),
      );
      const trip = required(
        await tx.trip.findUnique({ where: { id: tripId } }),
      );
      if (!key) return fn(tx, me, trip);
      await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${userId}))`;
      const hash = digest(JSON.stringify([c.operation, c.expected, body]));
      const prior = await tx.replay.findUnique({
        where: { userId_key: { userId, key } },
      });
      if (prior) {
        if (prior.digest !== hash) fail(409, "IDEMPOTENCY_CONFLICT");
        return prior.response;
      }
      const result = await fn(tx, me, trip);
      await tx.replay.create({
        data: {
          tripId,
          userId,
          key,
          digest: hash,
          response: JSON.parse(JSON.stringify(result ?? {})),
        },
      });
      return result;
    },
    { isolationLevel: read ? "RepeatableRead" : "ReadCommitted" },
  );
}
export const page = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().max(2048).optional(),
});
export const flag = z
  .enum(["true", "false"])
  .transform((v) => v === "true")
  .optional();
export const newest = [{ createdAt: "desc" as const }, { id: "desc" as const }];
export function pager(c: Context, q: { limit: number; cursor?: string }) {
  const { cursor, limit, ...filters } = q;
  const sign = (id: string) =>
    token(JSON.stringify([c.uid, c.operation, filters, id]));
  const [id, sig, ...extra] = cursor?.split(".") ?? [];
  if (
    cursor !== undefined &&
    (!z.uuid().safeParse(id).success || sig !== sign(id) || extra.length)
  )
    fail(422, "INVALID_CURSOR");
  return {
    args: { take: limit + 1, ...(id ? { cursor: { id }, skip: 1 } : {}) },
    result<T extends { id: string }>(rows: T[]) {
      const last = rows[limit - 1]?.id;
      return {
        items: rows.slice(0, limit),
        nextCursor: rows.length > limit ? last + "." + sign(last) : null,
      };
    },
  };
}
export const categories = [
  "transport",
  "accommodation",
  "food",
  "sightseeing",
  "entertainment",
  "shopping",
  "other",
] as const;
export const amount = z.string().regex(/^(0|[1-9][0-9]{0,17})$/);
export const nonempty = (v: object) => Object.keys(v).length > 0;
