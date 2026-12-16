import { Processor, WorkerHost, OnWorkerEvent } from "@nestjs/bullmq";
import { Job } from "bullmq";
import { Db, log } from "../../infrastructure/db";
@Processor("maintenance")
export class MaintenanceProcessor extends WorkerHost {
  constructor(private db: Db) {
    super();
  }
  async process(job: Job) {
    if (job.name !== "expire-sessions") throw Error("Unknown job");
    const [sessions, attempts] = await this.db.$transaction([
      this.db.session.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
      this.db.attempt.deleteMany({
        where: { createdAt: { lt: new Date(Date.now() - 900000) } },
      }),
    ]);
    log.info({
      jobId: job.id,
      sessions: sessions.count,
      attempts: attempts.count,
    });
  }
  @OnWorkerEvent("error") error() {
    log.warn("Worker connection error");
  }
  @OnWorkerEvent("failed") failed(job?: Job) {
    log.error({ jobId: job?.id, attempt: job?.attemptsMade });
  }
}
