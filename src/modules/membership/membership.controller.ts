import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Query,
  HttpCode,
} from "@nestjs/common";
import { z } from "zod";
import { ContextParam, Context } from "../../common/trip-context";
import { SchemaPipe } from "../../common/schema.pipe";
import * as dto from "./membership.dto";
import { MembershipService } from "./membership.service";
@Controller()
export class MembershipController {
  constructor(private service: MembershipService) {}
  @Get("reference-data") reference(@ContextParam("") c: Context) {
    return this.service.reference(c);
  }
  @Get("trips/:tripId/members") members(
    @ContextParam("-") c: Context,
    @Query(new SchemaPipe(dto.members)) data: z.infer<typeof dto.members>,
  ) {
    return this.service.members(c, data);
  }
  @Delete("trips/:tripId/members/:memberId") @HttpCode(204) exclude(
    @ContextParam("v") c: Context,
  ) {
    return this.service.exclude(c);
  }
  @Get("trips/:tripId/invitations") sent(
    @ContextParam("-") c: Context,
    @Query(new SchemaPipe(dto.page)) data: z.infer<typeof dto.page>,
  ) {
    return this.service.sent(c, data);
  }
  @Post("trips/:tripId/invitations") invite(
    @ContextParam("-") c: Context,
    @Body(new SchemaPipe(dto.invite)) data: z.infer<typeof dto.invite>,
  ) {
    return this.service.invite(c, data);
  }
  @Delete("trips/:tripId/invitations/:invitationId") @HttpCode(204) revoke(
    @ContextParam("v") c: Context,
  ) {
    return this.service.revoke(c);
  }
  @Get("invitations") incoming(
    @ContextParam("-") c: Context,
    @Query(new SchemaPipe(dto.page)) data: z.infer<typeof dto.page>,
  ) {
    return this.service.incoming(c, data);
  }
  @Post("invitations/:invitationId/accept") @HttpCode(200) accept(
    @ContextParam("") c: Context,
  ) {
    return this.service.accept(c);
  }
}
