import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../infrastructure/database.module";
import { ItineraryController } from "./itinerary.controller";
import { ItineraryService } from "./itinerary.service";
@Module({
  imports: [DatabaseModule],
  controllers: [ItineraryController],
  providers: [ItineraryService],
})
export class ItineraryModule {}
