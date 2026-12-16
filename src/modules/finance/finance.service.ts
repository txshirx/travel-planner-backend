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
import * as dto from "./finance.dto";
import { Member, Expense, Trip } from "@prisma/client";
function view(row: Expense, me: Member) {
  const canEdit = me.role === "organizer" || row.createdByMemberId === me.id;
  return {
    ...row,
    amountMinor: String(row.amountMinor),
    permissions: { canEdit, canDelete: canEdit },
  };
}
async function summary(tx: Tx, t: Trip) {
  const tripId = t.id,
    b = required(await tx.budget.findUnique({ where: { tripId } }));
  const sums = await tx.$queryRaw<
    { categoryId: string; total: string }[]
  >`SELECT "categoryId",sum("amountMinor")::text as total FROM "Expense" WHERE "tripId"=${tripId}::uuid GROUP BY "categoryId"`;
  const totals = new Map(sums.map((x) => [x.categoryId, x.total]));
  const categories = (
    await tx.category.findMany({ where: { tripId }, orderBy: newest })
  ).map((x) => ({ ...x, actualMinor: totals.get(x.id) ?? "0" }));
  const actual = sums.reduce((a, x) => a + BigInt(x.total), 0n),
    limit = b.totalLimitMinor;
  const over = limit !== null && actual > limit ? actual - limit : 0n;
  const usagePercent = limit
    ? Number((actual * 10000n + limit / 2n) / limit) / 100
    : null;
  return {
    data: {
      ...b,
      totalLimitMinor: limit?.toString() ?? null,
      currencyCode: t.currencyCode,
      actualMinor: String(actual),
      remainingMinor: limit === null ? null : String(limit - actual),
      overrunMinor: String(over),
      usagePercent,
      categories,
    },
    warnings: over
      ? [
          {
            code: "BUDGET_EXCEEDED",
            message: "Превышен общий бюджет",
            resourceIds: [tripId],
          },
        ]
      : [],
  };
}
async function validate(
  tx: Tx,
  t: Trip,
  data: z.infer<typeof dto.patch>,
  previous?: Expense,
) {
  const tripId = t.id;
  if (data.currencyCode && data.currencyCode !== t.currencyCode)
    fail(422, "CURRENCY_MISMATCH");
  if (data.categoryId)
    required(
      await tx.category.findFirst({ where: { tripId, id: data.categoryId } }),
    );
  if (data.payerMemberId && data.payerMemberId !== previous?.payerMemberId)
    required(
      await tx.member.findFirst({
        where: { tripId, id: data.payerMemberId, state: "active" },
      }),
    );
}
async function find(tx: Tx, c: Context, me: Member) {
  const row = required(
    await tx.expense.findFirst({ where: { tripId: c.tripId, id: c.id } }),
  );
  if (c.expected !== undefined) {
    if (!view(row, me).permissions.canEdit) fail(403, "FORBIDDEN");
    check(c, row);
  }
  return row;
}
@Injectable()
export class FinanceService {
  constructor(private db: Db) {}
  budget(c: Context) {
    return scoped(this.db, c, (tx, me, t) => summary(tx, t));
  }
  put(c: Context, data: z.infer<typeof dto.budget>) {
    return scoped(this.db, c, async (tx, me, t) => {
      const where = { tripId: t.id };
      check(c, required(await tx.budget.findUnique({ where })));
      await tx.budget.update({
        where,
        data: {
          version: bump,
          totalLimitMinor:
            data.totalLimitMinor === null ? null : BigInt(data.totalLimitMinor),
        },
      });
      return summary(tx, t);
    });
  }
  categoriesList(c: Context, q: z.infer<typeof dto.page>) {
    return scoped(this.db, c, async (tx, me, t) => {
      const p = pager(c, q),
        rows = (await summary(tx, t)).data.categories;
      const start = p.args.cursor
        ? rows.findIndex((x) => x.id === p.args.cursor?.id) + 1
        : 0;
      return p.result(rows.slice(start));
    });
  }
  list(c: Context, q: z.infer<typeof dto.filters>) {
    return scoped(this.db, c, async (tx, me) => {
      const p = pager(c, q);
      return p.result(
        (
          await tx.expense.findMany({
            ...p.args,
            orderBy: newest,
            where: {
              tripId: c.tripId,
              categoryId: q.categoryId,
              payerMemberId: q.payerMemberId,
              spentOn: { gte: q.dateFrom, lte: q.dateTo },
            },
          })
        ).map((x) => view(x, me)),
      );
    });
  }
  get(c: Context) {
    return scoped(this.db, c, async (tx, me) =>
      ok(view(await find(tx, c, me), me)),
    );
  }
  create(c: Context, data: z.infer<typeof dto.expense>) {
    return scoped(
      this.db,
      c,
      async (tx, me, t) => {
        await validate(tx, t, data);
        const row = await tx.expense.create({
          data: {
            ...data,
            tripId: t.id,
            amountMinor: BigInt(data.amountMinor),
            createdByMemberId: me.id,
          },
        });
        return {
          data: view(row, me),
          warnings: (await summary(tx, t)).warnings,
        };
      },
      data,
    );
  }
  edit(c: Context, data: z.infer<typeof dto.patch>) {
    return scoped(
      this.db,
      c,
      async (tx, me, t) => {
        const old = await find(tx, c, me);
        await validate(tx, t, data, old);
        const row = await tx.expense.update({
          where: { id: old.id },
          data: {
            ...data,
            amountMinor: data.amountMinor
              ? BigInt(data.amountMinor)
              : undefined,
            version: bump,
          },
        });
        return {
          data: view(row, me),
          warnings: (await summary(tx, t)).warnings,
        };
      },
      data,
    );
  }
  remove(c: Context) {
    return scoped(this.db, c, async (tx, me) => {
      const old = await find(tx, c, me);
      await tx.expense.delete({ where: { id: old.id } });
    });
  }
}
