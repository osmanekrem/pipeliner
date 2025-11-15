import { db, nodeRepository } from "@osman-boru/db";
import type {
  NodeCreateSchema,
  NodeDeleteSchema,
  NodeFindByIdSchema,
  NodeFindManyByPipelineIdSchema,
  NodeUpdateSchema,
} from "@osman-boru/validation";

export const nodeService = (
  drizzle: typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0] = db
) => {
  const repository = nodeRepository(drizzle);

  return {
    findMany: () => repository.findMany(),
    findById: (data: NodeFindByIdSchema) => repository.findById(data),
    create: (data: NodeCreateSchema) => repository.create(data),
    update: (data: NodeUpdateSchema) => repository.update(data),
    delete: (data: NodeDeleteSchema) => repository.delete(data),
    findManyByPipelineId: (data: NodeFindManyByPipelineIdSchema) =>
      repository.findManyByPipelineId(data),
  };
};
