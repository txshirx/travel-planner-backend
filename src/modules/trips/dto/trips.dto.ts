import { nonempty } from "../../../common/trip-context";
import { z } from "zod";
import { currency } from "../../../common/http";
export const input = z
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
export const filters = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().max(2048).optional(),
  status: z.enum(["draft", "planning", "in_progress", "completed"]).optional(),
});

export type CreateTripDto = z.infer<typeof input>;
export type ListTripsDto = z.infer<typeof filters>;

export const trip = z
  .strictObject({
    title: z.string().trim().min(1).max(200),
    destination: z.string().trim().min(1).max(300),
    status: z.enum(["draft", "planning", "in_progress", "completed"]),
  })
  .partial()
  .refine(nonempty);
export type TripPatchDto = z.infer<typeof trip>;
