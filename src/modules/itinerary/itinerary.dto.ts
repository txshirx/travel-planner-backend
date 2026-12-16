import { z } from "zod";
import {
  page,
  flag,
  amount,
  nonempty,
  categories,
} from "../../common/trip-context";
const text = z.string().trim().min(1).max(200),
  description = z.string().max(5000).nullish(),
  time = z.iso.time({ precision: -1 }).nullish(),
  offset = z.number().int().min(-840).max(840).nullish();
export const place = z.strictObject({
  name: text,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().trim().min(1).max(500).nullish(),
  description,
});
export const placePatch = place.partial().refine(nonempty);
export const placeFilters = page.extend({
  day: z.iso.date().optional(),
  activityCategory: z.enum(categories).optional(),
});
export const detach = z.strictObject({
  detachActivities: flag,
  expectedReferencesVersion: z.coerce.number().int().positive(),
});
export const activity = z.strictObject({
  title: text,
  category: z.enum(categories),
  scheduledDate: z.iso.date().nullish(),
  startLocalTime: time,
  endLocalTime: time,
  startOffsetMinutes: offset,
  endOffsetMinutes: offset,
  locationId: z.uuid().nullish(),
  plannedAmountMinor: amount.nullish(),
  description,
  url: z
    .url({ protocol: /^https?$/ })
    .max(2048)
    .nullish(),
  status: z.enum(["planned", "completed", "cancelled"]).optional(),
});
export const patch = activity.partial().refine(nonempty);
export const activityFilters = page
  .extend({
    date: z.iso.date().optional(),
    unscheduled: flag,
    locationId: z.uuid().optional(),
  })
  .refine((q) => !(q.date && q.unscheduled));
