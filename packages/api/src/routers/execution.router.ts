import { db } from "@osman-boru/db";
import {
  executionCreateSchema,
  executionDeleteSchema,
  executionFindByIdSchema,
  executionFindManyByPipelineIdSchema,
  executionFindManyByUserIdPaginatedSchema,
  executionFindManyPaginateSchema,
  executionUpdateSchema,
} from "@osman-boru/validation";
import { protectedProcedure, router } from "../index";
import { executionService } from "../services/execution.service";
import { successResponse } from "../utils/response";

export const executionRouter = router({
  findById: protectedProcedure
    .input(executionFindByIdSchema)
    .query(async ({ input }) => {
      const result = await executionService(db).findById(input);
      return successResponse(result, "Execution fetched successfully");
    }),
  findMany: protectedProcedure.query(async () => {
    const result = await executionService(db).findMany();
    return successResponse(result, "Executions fetched successfully");
  }),
  create: protectedProcedure
    .input(executionCreateSchema)
    .mutation(async ({ input }) => {
      const result = await executionService(db).create(input);
      return successResponse(result, "Execution created successfully");
    }),
  update: protectedProcedure
    .input(executionUpdateSchema)
    .mutation(async ({ input }) => {
      const result = await executionService(db).update(input);
      return successResponse(result, "Execution updated successfully");
    }),
  delete: protectedProcedure
    .input(executionDeleteSchema)
    .mutation(async ({ input }) => {
      const result = await executionService(db).delete(input);
      return successResponse(result, "Execution deleted successfully");
    }),
  findManyByPipelineId: protectedProcedure
    .input(executionFindManyByPipelineIdSchema)
    .query(async ({ input }) => {
      const result = await executionService(db).findManyByPipelineId(input);
      return successResponse(result, "Executions fetched successfully");
    }),
  findManyByUserId: protectedProcedure.query(async ({ ctx }) => {
    const result = await executionService(db).findManyByUserId(
      ctx.session.user.id
    );
    return successResponse(result, "Executions fetched successfully");
  }),
  findManyPaginated: protectedProcedure
    .input(executionFindManyPaginateSchema)
    .query(async ({ input }) => {
      const result = await executionService(db).findManyPaginated(input);
      return successResponse(result, "Executions fetched successfully");
    }),
  findManyByUserIdPaginated: protectedProcedure
    .input(executionFindManyByUserIdPaginatedSchema)
    .query(async ({ input, ctx }) => {
      const result = await executionService(db).findManyByUserIdPaginated(
        input,
        ctx.session.user.id
      );
      return successResponse(result, "Executions fetched successfully");
    }),
});
