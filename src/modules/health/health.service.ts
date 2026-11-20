import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import Redis from "ioredis";
import { Db, log, connection } from "../../infrastructure/db";
import { ok } from "../../common/http";
@Injectable()
export class HealthService {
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
  live() {
    return ok({
      status: "ok",
      backgroundJobs:
        this.redis.status === "ready" ? "available" : "unavailable",
    });
  }
  async ready() {
    try {
      await this.db.session.count({ take: 1 });
      await this.db.trip.count({ take: 1 });
      await this.db.reminder.count({ take: 1 });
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
