import { Controller, Get } from "@nestjs/common";
import { Public } from "../../common/session.guard";
import { HealthService } from "./health.service";
@Public()
@Controller("health")
export class HealthController {
  constructor(private health: HealthService) {}
  @Get("live") live() {
    return this.health.live();
  }
  @Get("ready") ready() {
    return this.health.ready();
  }
}
