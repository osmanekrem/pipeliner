import { db } from "@osman-boru/db";
import {
  pipelineDeleteSchema,
  pipelineFindByIdSchema,
  pipelineFindManyByUserIdPaginatedSchema,
  pipelineFindManyPaginatedSchema,
  pipelineUpdateRelationsSchema,
  pipelineUpdateSchema,
} from "@osman-boru/validation";
import { generateSlug } from "random-word-slugs";
import { protectedProcedure, router } from "../index";
import { pipelineService } from "../services/pipeline.service";
import { successResponse } from "../utils/response";

export const pipelineRouter = router({
  findMany: protectedProcedure.query(async () => {
    const result = await pipelineService(db).findMany();
    return successResponse(result, "Pipelines fetched successfully");
  }),
  findById: protectedProcedure
    .input(pipelineFindByIdSchema)
    .query(async ({ input }) => {
      const result = await pipelineService(db).findById(input);
      return successResponse(result, "Pipeline fetched successfully");
    }),
  create: protectedProcedure.mutation(async ({ ctx }) => {
    const name = generateSlug(3);
    const result = await pipelineService(db).create(
      { name },
      ctx.session.user.id
    );
    return successResponse(result, "Pipeline created successfully");
  }),
  update: protectedProcedure
    .input(pipelineUpdateSchema)
    .mutation(async ({ input, ctx }) => {
      const result = await pipelineService(db).update(
        input,
        ctx.session.user.id
      );
      return successResponse(result, "Pipeline updated successfully");
    }),
  delete: protectedProcedure
    .input(pipelineDeleteSchema)
    .mutation(async ({ input, ctx }) => {
      const result = await pipelineService(db).delete(
        input,
        ctx.session.user.id
      );
      return successResponse(result, "Pipeline deleted successfully");
    }),
  findManyByUserId: protectedProcedure.query(async ({ ctx }) => {
    const result = await pipelineService(db).findManyByUserId(
      ctx.session.user.id
    );
    return successResponse(result, "Pipelines fetched successfully");
  }),
  findManyByUserIdPaginated: protectedProcedure
    .input(pipelineFindManyByUserIdPaginatedSchema)
    .query(async ({ input, ctx }) => {
      const result = await pipelineService(db).findManyByUserIdPaginated(
        input,
        ctx.session.user.id
      );
      return successResponse(result, "Pipelines fetched successfully");
    }),
  findManyPaginated: protectedProcedure
    .input(pipelineFindManyPaginatedSchema)
    .query(async ({ input }) => {
      const result = await pipelineService(db).findManyPaginated(input);
      return successResponse(result, "Pipelines fetched successfully");
    }),
  findByIdWithRelations: protectedProcedure
    .input(pipelineFindByIdSchema)
    .query(async ({ input }) => {
      const result = await pipelineService(db).findByIdWithRelations(input);
      return successResponse(result, "Pipeline fetched successfully");
    }),
  updateRelations: protectedProcedure
    .input(pipelineUpdateRelationsSchema)
    .mutation(async ({ input }) => {
      const result = await pipelineService(db).updateRelations(input);
      return successResponse(result, "Pipeline relations updated successfully");
    }),
});
