import { z } from "zod";
import { currency } from "../../../common/http";
export const credentials = z.strictObject({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(128),
});
export const profile = z.strictObject({
  name: z.string().trim().min(1).max(100),
  preferredCurrency: currency,
});
export const registration = credentials.extend({
  ...profile.shape,
  password: z.string().min(12).max(128),
  preferredCurrency: currency.default("RUB"),
});
export const updateProfile = profile
  .partial()
  .refine((v) => Object.keys(v).length > 0);
export type RegisterDto = z.infer<typeof registration>;
export type LoginDto = z.infer<typeof credentials>;
export type ProfileDto = z.infer<typeof updateProfile>;
