import {
  CanActivate,
  ExecutionContext,
  Injectable,
  createParamDecorator,
  SetMetadata,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { User } from "@prisma/client";
import { Request } from "express";
import { Db } from "../infrastructure/db";
import { sid, fail } from "./http";
export const Public = () => SetMetadata("public", true);
export type Principal = Omit<User, "passwordHash">;
export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user,
);
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private db: Db,
    private reflector: Reflector,
  ) {}
  async canActivate(ctx: ExecutionContext) {
    if (
      this.reflector.getAllAndOverride("public", [
        ctx.getHandler(),
        ctx.getClass(),
      ])
    )
      return true;
    const r = ctx.switchToHttp().getRequest<Request & { user: Principal }>();
    const session = await this.db.session.findUnique({
      where: { hash: sid(r) },
      include: { user: true },
    });
    if (!session || session.expiresAt <= new Date()) fail(401, "UNAUTHORIZED");
    const { passwordHash, ...user } = session.user;
    r.user = user;
    return true;
  }
}
