import { Injectable, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import {
  InjectQueue,
  Processor,
  WorkerHost,
  OnWorkerEvent,
} from "@nestjs/bullmq";
import { Queue, Job } from "bullmq";
import { Db, log } from "../../infrastructure/db";
import { lock } from "../../common/trip-context";

// Reminder is the transactional outbox: one row per active generation.
// Jobs contain only the generation UUID. Replacing the row invalidates delayed jobs.
@Injectable()
export class ReminderDispatcher implements OnModuleInit, OnModuleDestroy {
  private timer?: NodeJS.Timeout;
  private busy = false;
  constructor(
    private db: Db,
    @InjectQueue("reminders") private queue: Queue,
  ) {}
  onModuleInit() {
    this.queue.on("error", () => log.warn("Reminder queue unavailable"));
    void this.tick();
    this.timer = setInterval(() => void this.tick(), 1000);
  }
  onModuleDestroy() {
    clearInterval(this.timer);
  }
  async tick() {
    if (this.busy) return;
    this.busy = true;
    try {
      const rows = await this.db.$queryRaw<
        { id: string; runAt: Date }[]
      >`UPDATE "Reminder" SET "leaseUntil"=(now() AT TIME ZONE 'UTC')+interval '30 seconds'
 WHERE id IN (SELECT id FROM "Reminder" WHERE state='pending' AND "leaseUntil"<=now() AT TIME ZONE 'UTC'
 AND "runAt"<= (now() AT TIME ZONE 'UTC')+interval '30 seconds' ORDER BY "runAt" LIMIT 100 FOR UPDATE SKIP LOCKED)
 RETURNING id,"runAt"`;
      for (const r of rows) {
        const existing = await this.queue.getJob(r.id);
        if (existing && (await existing.isFailed())) {
          await this.db.reminder.updateMany({
            where: { id: r.id, state: "pending" },
            data: { state: "failed" },
          });
          continue;
        }
        await this.queue.add(
          "remind",
          { id: r.id },
          {
            jobId: r.id,
            delay: Math.max(0, +r.runAt - Date.now()),
            attempts: 5,
            backoff: { type: "exponential", delay: 1000, jitter: 0.3 },
            removeOnComplete: 100,
            removeOnFail: 100,
          },
        );
      }
    } catch {
      log.warn("Reminder dispatch deferred");
    } finally {
      this.busy = false;
    }
  }
}
@Processor("reminders")
export class ReminderProcessor extends WorkerHost {
  constructor(private db: Db) {
    super();
  }
  @OnWorkerEvent("error") error() {
    log.warn("Reminder worker unavailable");
  }
  @OnWorkerEvent("failed") async failed(job?: Job) {
    if (job && job.attemptsMade >= 5) {
      log.error({ jobId: job.id }, "Reminder retries exhausted");
      await this.db.reminder
        .updateMany({
          where: { id: job.data.id, state: "pending" },
          data: { state: "failed" },
        })
        .catch(() => log.error("Cannot record failed job"));
    }
  }
  async process(job: Job<{ id: string }>) {
    const id = job.data.id;
    const task = await this.db.reminder.findUnique({
      where: { id },
      include: { activity: true },
    });
    if (!task) return;
    const tripId = task.activity.tripId;
    await this.db.$transaction(async (tx) => {
      await lock(tx, tripId);
      const current = await tx.reminder.findUnique({
        where: { id },
        include: { activity: true },
      });
      if (!current || current.state !== "pending") return;
      if (current.runAt > new Date()) throw Error("Reminder not due");
      const a = current.activity;
      if (a.status === "planned" && a.startsAt && a.startsAt > new Date()) {
        const members = await tx.member.findMany({
          where: { tripId, state: "active" },
        });
        await tx.notification.createMany({
          data: members.map((m) => ({
            userId: m.userId,
            tripId,
            type: "activity_reminder",
            resourceId: a.id,
            dedup: id + "-" + m.id,
          })),
          skipDuplicates: true,
        });
      }
      await tx.reminder.update({ where: { id }, data: { state: "done" } });
    });
  }
}
