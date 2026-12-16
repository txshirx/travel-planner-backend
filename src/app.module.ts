import { NotificationsModule } from "./modules/notifications/notifications.module";
import { ItineraryModule } from "./modules/itinerary/itinerary.module";
import { FinanceModule } from "./modules/finance/finance.module";
import { MembershipModule } from "./modules/membership/membership.module";
import { Module } from "@nestjs/common";
import { APP_GUARD, APP_FILTER } from "@nestjs/core";
import { DatabaseModule } from "./infrastructure/database.module";
import { RequestMiddleware } from "./common/request.middleware";
import { CsrfGuard } from "./common/csrf.guard";
import { SessionGuard } from "./common/session.guard";
import { ApiFilter } from "./common/api.filter";
import { AuthModule } from "./modules/auth/auth.module";
import { TripsModule } from "./modules/trips/trips.module";
import { HealthModule } from "./modules/health/health.module";
@Module({
  imports: [
    DatabaseModule,
    NotificationsModule,
    ItineraryModule,
    FinanceModule,
    MembershipModule,
    AuthModule,
    TripsModule,
    HealthModule,
  ],
  providers: [
    RequestMiddleware,
    { provide: APP_GUARD, useClass: CsrfGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_FILTER, useClass: ApiFilter },
  ],
})
export class AppModule {}
