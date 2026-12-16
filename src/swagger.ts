import { NestExpressApplication } from "@nestjs/platform-express";
import { SwaggerModule, OpenAPIObject } from "@nestjs/swagger";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Response, Request } from "express";

// Swagger serializes this function into the browser. Keep it self-contained.
export async function withCsrf(request: {
  url: string;
  method: string;
  headers: Record<string, string>;
}) {
  const url = new URL(request.url, window.location.origin);
  if (url.origin !== window.location.origin)
    throw new Error("Only same-origin requests are allowed");
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method.toUpperCase())) {
    const response = await fetch(new URL("/api/v1/auth/csrf", url), {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Не удалось получить CSRF-токен");
    request.headers["X-CSRF-Token"] = (await response.json()).data.csrfToken;
  }
  return request;
}
export function setupDocs(app: NestExpressApplication) {
  const enabled = process.env.SWAGGER_ENABLED;
  if (
    enabled !== "true" &&
    (enabled === "false" || process.env.NODE_ENV === "production")
  )
    return;
  const document: OpenAPIObject = JSON.parse(
    readFileSync(join(__dirname, "../contracts/openapi.json"), "utf8"),
  );
  app
    .getHttpAdapter()
    .getInstance()
    .get("/api/openapi.json", (_req: Request, res: Response) =>
      res.json(document),
    );
  const ui = structuredClone(document);
  ui.info.description =
    "[Скачать OpenAPI](/api/openapi.json). Войдите через POST /auth/login или /auth/register. Браузер отправит cookie, Swagger добавит CSRF автоматически. Для создания используйте новый UUID в Idempotency-Key. При повторе запроса оставьте тот же UUID.";
  for (const path of Object.values(ui.paths)) {
    for (const method of ["post", "put", "patch", "delete"] as const) {
      const op = path[method];
      if (op?.parameters)
        op.parameters = op.parameters.filter(
          (p) => !("name" in p && p.name === "X-CSRF-Token"),
        );
    }
  }
  SwaggerModule.setup("api/docs", app, ui, {
    raw: false,
    customSiteTitle: "Travel Planner · API",
    swaggerOptions: {
      validatorUrl: null,
      withCredentials: true,
      requestInterceptor: withCsrf,
      displayRequestDuration: true,
      deepLinking: true,
      persistAuthorization: false,
    },
  });
}
