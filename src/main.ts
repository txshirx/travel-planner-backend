import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import {
  Module,
  Controller,
  Get,
  HttpException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";
import { ZodError } from "zod";
import cookieParser from "cookie-parser";
import Redis from "ioredis";
import { Auth } from "./modules/auth";
import { Trips } from "./modules/trips";
import { ok, token } from "./common/http";
import { Db, log, connection } from "./infrastructure/db";
@Controller("health")
class Health {
  private redis = new Redis({
    ...connection,
    enableOfflineQueue: false,
    commandTimeout: 1000,
  });
  constructor(private db: Db) {
    this.redis.on("error", () => log.warn("Redis unavailable"));
  }
  onModuleDestroy() {
    this.redis.disconnect();
  }
  @Get("live") live() {
    return ok({
      status: "ok",
      backgroundJobs:
        this.redis.status === "ready" ? "available" : "unavailable",
    });
  }
  @Get("ready") async ready() {
    try {
      await this.db.session.count({ take: 1 });
      await this.db.trip.count({ take: 1 });
    } catch {
      throw new ServiceUnavailableException();
    }
    const connected = await this.redis.ping().then(
      () => true,
      () => false,
    );
    return ok({
      status: connected ? "ok" : "degraded",
      backgroundJobs: connected ? "available" : "unavailable",
    });
  }
}
@Module({ controllers: [Health, Auth, Trips], providers: [Db] })
class App {}
export async function build() {
  if (
    !process.env.APP_ORIGIN ||
    !process.env.CSRF_SECRET ||
    process.env.CSRF_SECRET.length < 32
  )
    throw Error("Set APP_ORIGIN and CSRF_SECRET (32+ characters)");
  const app = await NestFactory.create(App, {
    logger: false,
    bodyParser: false,
  });
  app.setGlobalPrefix("api/v1");
  app.enableShutdownHooks();
  if (process.env.TRUST_PROXY === "1")
    app.getHttpAdapter().getInstance().set("trust proxy", 1);
  app.use(cookieParser());
  app.use((req: Request, res: Response, next: NextFunction) => {
    const id = randomUUID(),
      start = Date.now();
    res.set({ "X-Request-Id": id, "Cache-Control": "no-store" });
    res.on("finish", () =>
      log.info({
        requestId: id,
        route: req.route?.path,
        status: res.statusCode,
        duration: Date.now() - start,
      }),
    );
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
      const key = req.cookies.sid || req.cookies.pre;
      if (
        !key ||
        req.get("Origin") !== process.env.APP_ORIGIN ||
        req.get("X-CSRF-Token") !== token(key)
      ) {
        res
          .status(403)
          .json({
            error: {
              code: "CSRF_INVALID",
              message: "Обновите страницу",
              details: {},
            },
            requestId: id,
          });
        return;
      }
    }
    next();
  });
  app.use(require("express").json({ limit: "64kb" }));
  app.useGlobalFilters({
    catch(e: any, host) {
      const res = host.switchToHttp().getResponse<Response>();
      const validation = e instanceof ZodError;
      const status = validation
        ? 422
        : e.code === "P2002"
          ? 409
          : e instanceof HttpException
            ? e.getStatus()
            : e.status === 400
              ? 400
              : 500;
      const code = validation
        ? "VALIDATION_ERROR"
        : e.code === "P2002"
          ? "EMAIL_ALREADY_REGISTERED"
          : e instanceof HttpException && typeof e.getResponse() === "string"
            ? e.message
            : "HTTP_" + status;
      if (status === 429) res.set("Retry-After", "900");
      const details = validation
        ? {
            fields: e.issues.map((i) => ({
              path: "$." + i.path.join("."),
              message: i.message,
            })),
          }
        : {};
      res
        .status(status)
        .json({
          error: { code, message: code, details },
          requestId: res.get("X-Request-Id"),
        });
    },
  });
  return app;
}
if (require.main === module)
  build().then((app) => app.listen(Number(process.env.PORT || 3000)));
