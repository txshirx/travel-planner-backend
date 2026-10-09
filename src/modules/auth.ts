import {
  Controller,
  Post,
  Get,
  Patch,
  HttpCode,
  Req,
  Res,
} from "@nestjs/common";
import { Request, Response } from "express";
import { z } from "zod";
import * as argon from "argon2";
import { Db } from "../infrastructure/db";
import {
  ok,
  fail,
  token,
  cookie,
  secret,
  sid,
  current,
  digest,
  currency,
  version,
} from "../common/http";
const credentials = z.strictObject({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).max(128),
});
const profile = z.strictObject({
  name: z.string().trim().min(1).max(100),
  preferredCurrency: currency,
});
const registration = credentials.extend({
  ...profile.shape,
  preferredCurrency: currency.default("RUB"),
});
@Controller()
export class Auth {
  constructor(private db: Db) {}
  @Get("auth/csrf") csrf(
    @Req() r: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    let key = r.cookies.sid || r.cookies.pre;
    if (!key) {
      key = secret();
      res.cookie("pre", key, { ...cookie, maxAge: 900000 });
    }
    return ok({ csrfToken: token(key) });
  }
  @Post("auth/register") async register(
    @Req() r: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { password, ...data } = registration.parse(r.body);
    const passwordHash = await argon.hash(password, { type: argon.argon2id });
    return this.issue(r, res, { ...data, passwordHash });
  }
  @Post("auth/login") @HttpCode(200) async login(
    @Req() r: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { email, password } = credentials.parse(r.body);
    const subjects = [digest("email:" + email), digest("ip:" + r.ip)];
    const ids = await this.db.$transaction(async (tx) => {
      for (const subject of subjects) {
        await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${subject}))`;
        if (
          (await tx.attempt.count({
            where: {
              subject,
              createdAt: { gt: new Date(Date.now() - 900000) },
            },
          })) >= 10
        )
          fail(429, "RATE_LIMITED");
      }
      return tx.attempt.createManyAndReturn({
        data: subjects.map((subject) => ({ subject })),
      });
    });
    const user = await this.db.user.findUnique({ where: { email } });
    if (!user || !(await argon.verify(user.passwordHash, password)))
      fail(401, "INVALID_CREDENTIALS");
    await this.db.attempt.deleteMany({
      where: { id: { in: ids.map((i) => i.id) } },
    });
    return this.issue(r, res, user.id);
  }
  private async issue(
    r: Request,
    res: Response,
    input:
      | string
      | {
          email: string;
          name: string;
          passwordHash: string;
          preferredCurrency: string;
        },
  ) {
    const key = secret(),
      maxAge = 7 * 86400000,
      expiresAt = new Date(Date.now() + maxAge);
    const user = await this.db.$transaction(async (tx) => {
      const { passwordHash, ...user } =
        typeof input === "string"
          ? await tx.user.findUniqueOrThrow({ where: { id: input } })
          : await tx.user.create({ data: input });
      await tx.session.deleteMany({ where: { hash: sid(r) } });
      await tx.session.create({
        data: { hash: digest(key), expiresAt, userId: user.id },
      });
      return user;
    });
    res.clearCookie("pre", cookie).cookie("sid", key, { ...cookie, maxAge });
    return ok({ user, expiresAt, csrfToken: token(key) });
  }
  @Get("me") async me(@Req() r: Request) {
    return ok(await current(this.db, r));
  }
  @Patch("me") async patch(@Req() r: Request) {
    const { id } = await current(this.db, r);
    const data = profile
      .partial()
      .refine((v) => Object.keys(v).length > 0)
      .parse(r.body);
    const [updated] = await this.db.user.updateManyAndReturn({
      where: { id, version: version(r) },
      data: { ...data, version: { increment: 1 } },
    });
    if (!updated) fail(409, "VERSION_CONFLICT");
    const { passwordHash, ...user } = updated;
    return ok(user);
  }
  @Post("auth/logout") @HttpCode(204) async logout(
    @Req() r: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    await current(this.db, r);
    await this.db.session.deleteMany({ where: { hash: sid(r) } });
    res.clearCookie("sid", cookie);
  }
}
