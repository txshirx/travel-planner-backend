import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Request } from "express";
import { fail, token } from "./http";
@Injectable()
export class CsrfGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const r = ctx.switchToHttp().getRequest<Request>();
    if (["GET", "HEAD", "OPTIONS"].includes(r.method)) return true;
    const key = r.cookies.sid || r.cookies.pre;
    if (
      !key ||
      r.get("Origin") !== process.env.APP_ORIGIN ||
      r.get("X-CSRF-Token") !== token(key)
    )
      fail(403, "CSRF_INVALID");
    return true;
  }
}
