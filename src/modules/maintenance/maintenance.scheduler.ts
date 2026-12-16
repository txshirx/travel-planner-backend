import { Injectable, OnModuleInit } from "@nestjs/common";
import { InjectQueue } from "@nestjs/bullmq";
import { Queue } from "bullmq";
import { log } from "../../infrastructure/db";
@Injectable()
export class MaintenanceScheduler implements OnModuleInit {
  constructor(@InjectQueue("maintenance") private queue: Queue) {}
  async onModuleInit() {
    this.queue.on("error", () => log.warn("Queue unavailable"));
    await this.queue.upsertJobScheduler(
      "expire-sessions",
      { every: 60000 },
      {
        name: "expire-sessions",
        opts: {
          attempts: 5,
          backoff: { type: "exponential", delay: 1000 },
          removeOnComplete: 100,
          removeOnFail: 100,
        },
      },
    );
    log.info("Session cleanup scheduled");
  }
}
