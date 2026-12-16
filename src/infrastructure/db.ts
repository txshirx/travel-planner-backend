import { PrismaClient } from "@prisma/client";
import { Injectable } from "@nestjs/common";
import pino from "pino";
export const log = pino();
export const connection = {
  host: process.env.REDIS_HOST || "127.0.0.1",
  port: Number(process.env.REDIS_PORT || 6379),
};
@Injectable()
export class Db extends PrismaClient {
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
