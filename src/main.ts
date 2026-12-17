import "reflect-metadata";
import { setupDocs } from "./swagger";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";
import { RequestMiddleware } from "./common/request.middleware";
export async function build() {
  if (
    !process.env.APP_ORIGIN ||
    !process.env.CSRF_SECRET ||
    process.env.CSRF_SECRET.length < 32
  )
    throw Error("Set APP_ORIGIN and CSRF_SECRET (32+ characters)");
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: false,
    bodyParser: false,
  });
  app.setGlobalPrefix("api/v1");
  app.enableShutdownHooks();
  if (process.env.TRUST_PROXY === "1")
    app.getHttpAdapter().getInstance().set("trust proxy", 1);
  app.use(cookieParser());
  const middleware = app.get(RequestMiddleware);
  app.use(middleware.use.bind(middleware));
  app.useBodyParser("json", { limit: "64kb" });
  setupDocs(app);
  return app;
}
if (require.main === module)
  build().then((app) => app.listen(Number(process.env.PORT || 3000)));
