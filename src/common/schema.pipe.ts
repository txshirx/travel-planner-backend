import { PipeTransform } from "@nestjs/common";
import { z } from "zod";
export class SchemaPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: z.ZodType<T>) {}
  transform(value: unknown) {
    return this.schema.parse(value);
  }
}
