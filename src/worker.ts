import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { WorkerModule } from "./modules/maintenance/maintenance.module";
NestFactory.createApplicationContext(WorkerModule).then((app) =>
  app.enableShutdownHooks(),
);
