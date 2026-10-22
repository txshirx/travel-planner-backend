import { Injectable } from "@nestjs/common";
import * as argon from "argon2";
import { Db } from "../../infrastructure/db";
import { fail, digest, secret } from "../../common/http";
import { RegisterDto, LoginDto, ProfileDto } from "./dto/auth.dto";
@Injectable()
export class AuthService {
  constructor(private db: Db) {}
  async register({ password, ...data }: RegisterDto, hash: string) {
    const passwordHash = await argon.hash(password, { type: argon.argon2id });
    return this.issue(hash, { ...data, passwordHash });
  }
  async login({ email, password }: LoginDto, ip: string, hash: string) {
    const subjects = [digest("email:" + email), digest("ip:" + ip)];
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
    return this.issue(hash, user.id);
  }
  private async issue(
    hash: string,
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
      await tx.session.deleteMany({ where: { hash } });
      await tx.session.create({
        data: { hash: digest(key), expiresAt, userId: user.id },
      });
      return user;
    });

    return { user, key, maxAge, expiresAt };
  }
  async patch(id: string, version: number, data: ProfileDto) {
    const [updated] = await this.db.user.updateManyAndReturn({
      where: { id, version },
      data: { ...data, version: { increment: 1 } },
    });
    if (!updated) fail(409, "VERSION_CONFLICT");
    const { passwordHash, ...user } = updated;

    return user;
  }
  async logout(hash: string) {
    await this.db.session.deleteMany({ where: { hash } });
  }
}
