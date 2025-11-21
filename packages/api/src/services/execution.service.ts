import { db, executionsRepository } from "@osman-boru/db";
import type {
  ExecutionCreateSchema,
  ExecutionDeleteSchema,
  ExecutionFindByIdSchema,
  ExecutionFindManyByPipelineIdSchema,
  ExecutionFindManyByUserIdPaginatedSchema,
  ExecutionFindManyPaginateSchema,
  ExecutionUpdateSchema,
  UserIdSchema,
} from "@osman-boru/validation";

export const executionService = (
  drizzle: typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0] = db
) => {
  const repository = executionsRepository(drizzle);

  return {
    findById: (data: ExecutionFindByIdSchema) => repository.findById(data),
    findMany: () => repository.findMany(),
    create: (data: ExecutionCreateSchema) => repository.create(data),
    update: (data: ExecutionUpdateSchema) => repository.update(data),
    delete: (data: ExecutionDeleteSchema) => repository.delete(data),
    findManyByPipelineId: (data: ExecutionFindManyByPipelineIdSchema) =>
      repository.findManyByPipelineId(data),
    findManyByUserId: (userId: UserIdSchema) =>
      repository.findManyByUserId(userId),
    findManyPaginated: (data: ExecutionFindManyPaginateSchema) =>
      repository.findManyPaginated(data),
    findManyByUserIdPaginated: (
      data: ExecutionFindManyByUserIdPaginatedSchema,
      userId: UserIdSchema
    ) => repository.findManyByUserIdPaginated(data, userId),
  };
};

