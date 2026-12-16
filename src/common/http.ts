import { createHash, createHmac, randomBytes } from "node:crypto";
import { HttpException } from "@nestjs/common";
import { Request } from "express";
import { z } from "zod";

export const ok = <T>(data: T) => ({ data, warnings: [] });
export function fail(status: number, code: string): never {
  throw new HttpException(code, status);
}
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export const secret = () => randomBytes(32).toString("hex");
export const token = (s: string) =>
  createHmac("sha256", process.env.CSRF_SECRET!).update(s).digest("hex");
export const cookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
export const sid = (r: Request) => digest(r.cookies.sid || "");
export const currency = z
  .string()
  .refine((c) => Intl.supportedValuesOf("currency").includes(c));
export const version = (r: Request) =>
  z.coerce.number().int().positive().parse(r.get("X-Expected-Version"));
