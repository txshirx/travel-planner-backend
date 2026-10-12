import { Queue } from "bullmq";
import { connection, log } from "./infrastructure/db";
const queue = new Queue("maintenance", { connection });
queue.on("error", () => log.warn("Queue unavailable"));
queue
  .upsertJobScheduler(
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
  )
  .then(() => log.info("Session cleanup scheduled"))
  .catch(() => {
    log.error("Schedule failed");
    process.exit(1);
  });
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => queue.close());
