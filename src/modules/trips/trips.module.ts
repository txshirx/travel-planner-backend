import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../infrastructure/database.module";
import { TripsService } from "./trips.service";
import { TripsController } from "./trips.controller";
@Module({
  imports: [DatabaseModule],
  controllers: [TripsController],
  providers: [TripsService],
})
export class TripsModule {}
