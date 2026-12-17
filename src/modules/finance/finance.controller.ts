import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Query,
  HttpCode,
} from "@nestjs/common";
import { z } from "zod";
import { ContextParam, Context } from "../../common/trip-context";
import { SchemaPipe } from "../../common/schema.pipe";
import * as dto from "./finance.dto";
import { FinanceService } from "./finance.service";
@Controller()
export class FinanceController {
  constructor(private service: FinanceService) {}
  @Get("trips/:tripId/budget") budget(@ContextParam("") c: Context) {
    return this.service.budget(c);
  }
  @Put("trips/:tripId/budget") put(
    @ContextParam("v") c: Context,
    @Body(new SchemaPipe(dto.budget)) data: z.infer<typeof dto.budget>,
  ) {
    return this.service.put(c, data);
  }
  @Get("trips/:tripId/budget/categories") categoriesList(
    @ContextParam("-") c: Context,
    @Query(new SchemaPipe(dto.page)) data: z.infer<typeof dto.page>,
  ) {
    return this.service.categoriesList(c, data);
  }
  @Get("trips/:tripId/expenses") list(
    @ContextParam("-") c: Context,
    @Query(new SchemaPipe(dto.filters)) data: z.infer<typeof dto.filters>,
  ) {
    return this.service.list(c, data);
  }
  @Post("trips/:tripId/expenses") create(
    @ContextParam("k") c: Context,
    @Body(new SchemaPipe(dto.expense)) data: z.infer<typeof dto.expense>,
  ) {
    return this.service.create(c, data);
  }
  @Get("trips/:tripId/expenses/:expenseId") get(@ContextParam("") c: Context) {
    return this.service.get(c);
  }
  @Patch("trips/:tripId/expenses/:expenseId") edit(
    @ContextParam("vk") c: Context,
    @Body(new SchemaPipe(dto.patch)) data: z.infer<typeof dto.patch>,
  ) {
    return this.service.edit(c, data);
  }
  @Delete("trips/:tripId/expenses/:expenseId") @HttpCode(204) remove(
    @ContextParam("vk") c: Context,
  ) {
    return this.service.remove(c);
  }
}
