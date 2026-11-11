import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Query,
  HttpCode,
} from "@nestjs/common";
import { z } from "zod";
import { ContextParam, Context } from "../../common/trip-context";
import { SchemaPipe } from "../../common/schema.pipe";
import * as dto from "./itinerary.dto";
import { ItineraryService } from "./itinerary.service";
@Controller()
export class ItineraryController {
  constructor(private service: ItineraryService) {}
  @Get("trips/:tripId/schedule") schedule(@ContextParam("") c: Context) {
    return this.service.schedule(c);
  }
  @Get("trips/:tripId/activities") activities(
    @ContextParam("-") c: Context,
    @Query(new SchemaPipe(dto.activityFilters))
    data: z.infer<typeof dto.activityFilters>,
  ) {
    return this.service.activities(c, data);
  }
  @Post("trips/:tripId/activities") add(
    @ContextParam("k") c: Context,
    @Body(new SchemaPipe(dto.activity)) data: z.infer<typeof dto.activity>,
  ) {
    return this.service.add(c, data);
  }
  @Get("trips/:tripId/activities/:activityId") detail(
    @ContextParam("") c: Context,
  ) {
    return this.service.detail(c);
  }
  @Patch("trips/:tripId/activities/:activityId") edit(
    @ContextParam("v") c: Context,
    @Body(new SchemaPipe(dto.patch)) data: z.infer<typeof dto.patch>,
  ) {
    return this.service.edit(c, data);
  }
  @Delete("trips/:tripId/activities/:activityId") @HttpCode(204) remove(
    @ContextParam("v") c: Context,
  ) {
    return this.service.remove(c);
  }
  @Get("trips/:tripId/locations") places(
    @ContextParam("-") c: Context,
    @Query(new SchemaPipe(dto.placeFilters))
    data: z.infer<typeof dto.placeFilters>,
  ) {
    return this.service.places(c, data);
  }
  @Post("trips/:tripId/locations") createPlace(
    @ContextParam("k") c: Context,
    @Body(new SchemaPipe(dto.place)) data: z.infer<typeof dto.place>,
  ) {
    return this.service.createPlace(c, data);
  }
  @Get("trips/:tripId/locations/:locationId") place(
    @ContextParam("") c: Context,
  ) {
    return this.service.place(c);
  }
  @Patch("trips/:tripId/locations/:locationId") editPlace(
    @ContextParam("v") c: Context,
    @Body(new SchemaPipe(dto.placePatch)) data: z.infer<typeof dto.placePatch>,
  ) {
    return this.service.editPlace(c, data);
  }
  @Delete("trips/:tripId/locations/:locationId") @HttpCode(204) deletePlace(
    @ContextParam("v") c: Context,
    @Query(new SchemaPipe(dto.detach)) data: z.infer<typeof dto.detach>,
  ) {
    return this.service.deletePlace(c, data);
  }
}
