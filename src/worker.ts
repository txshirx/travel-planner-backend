import { Worker } from "bullmq";
import { Db, connection, log } from "./infrastructure/db";
const db = new Db();
const worker = new Worker(
  "maintenance",
  async (job) => {
    if (job.name !== "expire-sessions") throw Error("Unknown job");
    const [sessions, attempts] = await db.$transaction([
      db.session.deleteMany({ where: { expiresAt: { lte: new Date() } } }),
      db.attempt.deleteMany({
        where: { createdAt: { lt: new Date(Date.now() - 900000) } },
      }),
    ]);
    log.info({
      jobId: job.id,
      sessions: sessions.count,
      attempts: attempts.count,
    });
  },
  { connection },
);
worker.on("error", () => log.warn("Worker connection error"));
worker.on("failed", (job) =>
  log.error({ jobId: job?.id, attempt: job?.attemptsMade }),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, async () => {
    await worker.close();
    await db.$disconnect();
  });
