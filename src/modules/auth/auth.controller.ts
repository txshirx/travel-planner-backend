import {
  Controller,
  Get,
  Post,
  Patch,
  HttpCode,
  Req,
  Res,
  Body,
} from "@nestjs/common";
import { Request, Response } from "express";
import { ok, secret, cookie, token, sid, version } from "../../common/http";
import { Public, CurrentUser, Principal } from "../../common/session.guard";
import { SchemaPipe } from "../../common/schema.pipe";
import { AuthService } from "./auth.service";
import {
  registration,
  credentials,
  updateProfile,
  RegisterDto,
  LoginDto,
  ProfileDto,
} from "./dto/auth.dto";
@Controller()
export class AuthController {
  constructor(private auth: AuthService) {}
  private respond(
    res: Response,
    { user, key, maxAge, expiresAt }: Awaited<ReturnType<AuthService["login"]>>,
  ) {
    res.clearCookie("pre", cookie).cookie("sid", key, { ...cookie, maxAge });
    return ok({ user, expiresAt, csrfToken: token(key) });
  }
  @Public()
  @Get("auth/csrf")
  csrf(@Req() r: Request, @Res({ passthrough: true }) res: Response) {
    let key = r.cookies.sid || r.cookies.pre;
    if (!key) {
      key = secret();
      res.cookie("pre", key, { ...cookie, maxAge: 900000 });
    }
    return ok({ csrfToken: token(key) });
  }

  @Public() @Post("auth/register") async register(
    @Body(new SchemaPipe(registration)) body: RegisterDto,
    @Req() r: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.respond(res, await this.auth.register(body, sid(r)));
  }
  @Public() @Post("auth/login") @HttpCode(200) async login(
    @Body(new SchemaPipe(credentials)) body: LoginDto,
    @Req() r: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.respond(
      res,
      await this.auth.login(body, r.ip || "unknown", sid(r)),
    );
  }
  @Get("me") me(@CurrentUser() user: Principal) {
    return ok(user);
  }
  @Patch("me") async patch(
    @CurrentUser() user: Principal,
    @Req() r: Request,
    @Body(new SchemaPipe(updateProfile)) body: ProfileDto,
  ) {
    return ok(await this.auth.patch(user.id, version(r), body));
  }
  @Post("auth/logout") @HttpCode(204) async logout(
    @Req() r: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.logout(sid(r));
    res.clearCookie("sid", cookie);
  }
}
