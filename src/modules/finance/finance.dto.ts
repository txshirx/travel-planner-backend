import { z } from "zod";
import { page, amount, nonempty } from "../../common/trip-context";
export { page };
export const budget = z.strictObject({ totalLimitMinor: amount.nullable() });
export const expense = z.strictObject({
  amountMinor: z.string().regex(/^[1-9][0-9]{0,17}$/),
  spentOn: z.iso.date(),
  currencyCode: z.string().regex(/^[A-Z]{3}$/),
  categoryId: z.uuid(),
  payerMemberId: z.uuid(),
  description: z.string().max(2000),
});
export const patch = expense.partial().refine(nonempty);
export const filters = page
  .extend({
    dateFrom: z.iso.date().optional(),
    dateTo: z.iso.date().optional(),
    categoryId: z.uuid().optional(),
    payerMemberId: z.uuid().optional(),
  })
  .refine((q) => !q.dateFrom || !q.dateTo || q.dateFrom <= q.dateTo);
