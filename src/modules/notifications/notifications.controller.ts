import { Controller, Get, Patch, Body, Query } from "@nestjs/common";
import { z } from "zod";
import { ContextParam, Context } from "../../common/trip-context";
import { SchemaPipe } from "../../common/schema.pipe";
import * as dto from "./notifications.dto";
import { NotificationsService } from "./notifications.service";
@Controller()
export class NotificationsController {
  constructor(private service: NotificationsService) {}
  @Get("notifications") list(
    @ContextParam("-") c: Context,
    @Query(new SchemaPipe(dto.filters)) data: z.infer<typeof dto.filters>,
  ) {
    return this.service.list(c, data);
  }
  @Get("notifications/unread-count") count(@ContextParam("") c: Context) {
    return this.service.count(c);
  }
  @Patch("notifications/:notificationId") mark(
    @ContextParam("-") c: Context,
    @Body(new SchemaPipe(dto.mark)) data: z.infer<typeof dto.mark>,
  ) {
    return this.service.mark(c, data);
  }
}
