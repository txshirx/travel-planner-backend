import { z } from "zod";
import { page } from "../../common/trip-context";
export { page };
export const members = page.extend({
  state: z.enum(["active", "removed"]).optional(),
  role: z.enum(["participant", "organizer"]).optional(),
});
export const invite = z.strictObject({
  recipientEmail: z.string().trim().toLowerCase().email().max(254),
  role: z.literal("participant"),
});
