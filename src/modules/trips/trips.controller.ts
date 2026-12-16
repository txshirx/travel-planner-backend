import {
  Controller,
  Post,
  Get,
  Param,
  Query,
  Headers,
  Body,
} from "@nestjs/common";
import { z } from "zod";
import { CurrentUser, Principal } from "../../common/session.guard";
import { SchemaPipe } from "../../common/schema.pipe";
import { TripsService } from "./trips.service";
import { input, filters, CreateTripDto, ListTripsDto } from "./dto/trips.dto";
@Controller("trips")
export class TripsController {
  constructor(private trips: TripsService) {}
  @Post() create(
    @CurrentUser() user: Principal,
    @Headers("idempotency-key") key: string,
    @Body(new SchemaPipe(input)) body: CreateTripDto,
  ) {
    return this.trips.create(user.id, z.uuid().parse(key), body);
  }
  @Get(":tripId") detail(
    @CurrentUser() user: Principal,
    @Param("tripId", new SchemaPipe(z.uuid())) id: string,
  ) {
    return this.trips.detail(user.id, id);
  }
  @Get() list(
    @CurrentUser() user: Principal,
    @Query(new SchemaPipe(filters)) query: ListTripsDto,
  ) {
    return this.trips.list(user.id, query);
  }
}
