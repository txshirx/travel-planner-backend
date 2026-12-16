import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";
import { log } from "../infrastructure/db";
@Injectable()
export class RequestMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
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
    next();
  }
}
