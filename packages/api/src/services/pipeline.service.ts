import { db, nodeRepository, pipelineRepository } from "@osman-boru/db";
import type {
  PipelineCreateSchema,
  PipelineDeleteSchema,
  PipelineFindByIdSchema,
  PipelineFindManyByUserIdPaginateSchema,
  PipelineFindManyPaginateSchema,
  PipelineUpdateRelationsSchema,
  PipelineUpdateSchema,
  UserIdSchema,
} from "@osman-boru/validation";

export const pipelineService = (
  drizzle: typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0] = db
) => {
  const repository = pipelineRepository(drizzle);
  const nodeRepo = nodeRepository(drizzle);
  return {
    findMany: () => repository.findMany(),
    findById: (data: PipelineFindByIdSchema) => repository.findById(data),
    create: async (data: PipelineCreateSchema, userId: UserIdSchema) => {
      const pipeline = await repository.create(data, userId);
      if (!pipeline) {
        throw new Error("Pipeline not created");
      }
      await nodeRepo.create({
        pipelineId: pipeline.id,
        name: "INITIAL",
        type: "INITIAL",
        position: { x: 0, y: 0 },
        data: {},
      });
      return pipeline;
    },
    update: (data: PipelineUpdateSchema, userId: UserIdSchema) =>
      repository.update(data, userId),
    delete: (data: PipelineDeleteSchema, userId: UserIdSchema) =>
      repository.delete(data, userId),
    findManyByUserId: (data: UserIdSchema) => repository.findManyByUserId(data),
    findManyByUserIdPaginated: (
      data: PipelineFindManyByUserIdPaginateSchema,
      userId: UserIdSchema
    ) => repository.findManyByUserIdPaginated(data, userId),
    findManyPaginated: (data: PipelineFindManyPaginateSchema) =>
      repository.findManyPaginated(data),
    findByIdWithRelations: async (data: PipelineFindByIdSchema) => {
      const pipeline = await repository.findByIdWithRelations(data);
      if (!pipeline) {
        throw new Error("Pipeline not found");
      }
      const nodes = pipeline.nodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position as { x: number; y: number },
        data: node.data as Record<string, unknown>,
      }));

      const edges = pipeline.edges.map((edge) => ({
        id: edge.id,
        source: edge.sourceNodeId,
        target: edge.targetNodeId,
        sourceHandle: edge.sourceOutput,
        targetHandle: edge.targetInput,
      }));
      return { nodes, edges, id: pipeline.id, name: pipeline.name };
    },
    updateRelations: async (data: PipelineUpdateRelationsSchema) => {
      await repository.updateRelations(data);
      return { id: data.id };
    },
  };
};
