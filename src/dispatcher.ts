import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { DispatcherModule } from "./modules/maintenance/maintenance.module";
NestFactory.createApplicationContext(DispatcherModule).then((app) =>
  app.enableShutdownHooks(),
);
