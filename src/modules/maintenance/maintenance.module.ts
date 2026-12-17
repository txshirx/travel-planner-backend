import { ReminderProcessor, ReminderDispatcher } from "./reminders";
import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { DatabaseModule } from "../../infrastructure/database.module";
import { connection } from "../../infrastructure/db";
import { MaintenanceProcessor } from "./maintenance.processor";
import { MaintenanceScheduler } from "./maintenance.scheduler";
@Module({
  imports: [
    BullModule.forRoot({ connection }),
    BullModule.registerQueue({ name: "maintenance" }, { name: "reminders" }),
  ],
  exports: [BullModule],
})
class QueueModule {}
@Module({
  imports: [QueueModule, DatabaseModule],
  providers: [MaintenanceProcessor, ReminderProcessor],
})
export class WorkerModule {}
@Module({
  imports: [QueueModule, DatabaseModule],
  providers: [MaintenanceScheduler, ReminderDispatcher],
})
export class DispatcherModule {}
