import { z } from "zod";
import { page, flag } from "../../common/trip-context";
export const filters = page.extend({ unreadOnly: flag });
export const mark = z.strictObject({ read: z.literal(true) });
