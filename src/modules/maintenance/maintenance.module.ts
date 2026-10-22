import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bullmq";
import { DatabaseModule } from "../../infrastructure/database.module";
import { connection } from "../../infrastructure/db";
import { MaintenanceProcessor } from "./maintenance.processor";
import { MaintenanceScheduler } from "./maintenance.scheduler";
@Module({
  imports: [
    BullModule.forRoot({ connection }),
    BullModule.registerQueue({ name: "maintenance" }),
  ],
  exports: [BullModule],
})
class QueueModule {}
@Module({
  imports: [QueueModule, DatabaseModule],
  providers: [MaintenanceProcessor],
})
export class WorkerModule {}
@Module({ imports: [QueueModule], providers: [MaintenanceScheduler] })
export class DispatcherModule {}
