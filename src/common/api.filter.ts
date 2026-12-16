import {
  Catch,
  ArgumentsHost,
  ExceptionFilter,
  HttpException,
} from "@nestjs/common";
import { Response } from "express";
import { ZodError } from "zod";
@Catch()
export class ApiFilter implements ExceptionFilter {
  catch(e: any, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const validation = e instanceof ZodError;
    const status = validation
      ? 422
      : e.code === "P2002"
        ? 409
        : e instanceof HttpException
          ? e.getStatus()
          : e.status === 400
            ? 400
            : 500;
    const code = validation
      ? "VALIDATION_ERROR"
      : e.code === "P2002"
        ? "EMAIL_ALREADY_REGISTERED"
        : e instanceof HttpException && typeof e.getResponse() === "string"
          ? e.message
          : "HTTP_" + status;
    if (status === 429) res.set("Retry-After", "900");
    const details = validation
      ? {
          fields: e.issues.map((i) => ({
            path: "$." + i.path.join("."),
            message: i.message,
          })),
        }
      : {};
    res.status(status).json({
      error: {
        code,
        message: code === "CSRF_INVALID" ? "Обновите страницу" : code,
        details,
      },
      requestId: res.get("X-Request-Id"),
    });
  }
}
