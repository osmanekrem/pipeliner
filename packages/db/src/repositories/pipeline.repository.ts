import { db, edge, node, pipeline } from "@osman-boru/db";
import type {
  NodeType,
  PipelineCreateSchema,
  PipelineDeleteSchema,
  PipelineFindByIdSchema,
  PipelineFindManyByUserIdPaginateSchema,
  PipelineFindManyPaginateSchema,
  PipelineUpdateRelationsSchema,
  PipelineUpdateSchema,
  UserIdSchema,
} from "@osman-boru/validation";
import { and, count, desc, eq, ilike } from "drizzle-orm";

export const pipelineRepository = (
  drizzle: typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0] = db
) => ({
  findMany: async () =>
    await drizzle.select().from(pipeline).orderBy(desc(pipeline.updatedAt)),

  findById: async (data: PipelineFindByIdSchema) => {
    const [result] = await drizzle
      .select()
      .from(pipeline)
      .where(eq(pipeline.id, data.id))
      .limit(1);
    return result;
  },

  create: async (data: PipelineCreateSchema, userId: UserIdSchema) => {
    const [result] = await drizzle
      .insert(pipeline)
      .values({ name: data.name, userId })
      .returning();
    return result;
  },

  update: async (data: PipelineUpdateSchema, userId: UserIdSchema) => {
    const [result] = await drizzle
      .update(pipeline)
      .set({
        name: data.name,
      })
      .where(and(eq(pipeline.id, data.id), eq(pipeline.userId, userId)))
      .returning();
    return result;
  },

  delete: async (data: PipelineDeleteSchema, userId: UserIdSchema) => {
    const [result] = await drizzle
      .delete(pipeline)
      .where(and(eq(pipeline.id, data.id), eq(pipeline.userId, userId)))
      .returning();
    return result;
  },

  findManyByUserId: async (userId: UserIdSchema) => {
    const result = await drizzle
      .select()
      .from(pipeline)
      .where(eq(pipeline.userId, userId))
      .orderBy(desc(pipeline.updatedAt));
    return result;
  },

  findManyByUserIdPaginated: async (
    data: PipelineFindManyByUserIdPaginateSchema,
    userId: UserIdSchema
  ) => {
    const { page, limit, search } = data;

    const [result, [totalResult]] = await Promise.all([
      drizzle
        .select()
        .from(pipeline)
        .where(
          and(eq(pipeline.userId, userId), ilike(pipeline.name, `%${search}%`))
        )
        .limit(limit)
        .offset((page - 1) * limit)
        .orderBy(desc(pipeline.updatedAt)),
      drizzle
        .select({ count: count() })
        .from(pipeline)
        .where(
          and(eq(pipeline.userId, userId), ilike(pipeline.name, `%${search}%`))
        ),
    ]);
    const totalCount = totalResult?.count ?? 0;
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;
    return {
      data: result,
      totalCount,
      totalPages,
      hasNextPage,
      hasPreviousPage,
      page,
      limit,
    };
  },

  findManyPaginated: async (data: PipelineFindManyPaginateSchema) => {
    const { page, limit, search } = data;
    const [result, [totalResult]] = await Promise.all([
      drizzle
        .select()
        .from(pipeline)
        .where(ilike(pipeline.name, `%${search}%`))
        .limit(limit)
        .offset((page - 1) * limit)
        .orderBy(desc(pipeline.updatedAt)),
      drizzle
        .select({ count: count() })
        .from(pipeline)
        .where(ilike(pipeline.name, `%${search}%`)),
    ]);
    const totalCount = totalResult?.count ?? 0;
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;
    return {
      data: result,
      totalCount,
      totalPages,
      hasNextPage,
      hasPreviousPage,
      page,
      limit,
    };
  },

  findByIdWithRelations: async (data: PipelineFindByIdSchema) => {
    const result = await drizzle.query.pipeline.findFirst({
      where: eq(pipeline.id, data.id),
      with: {
        nodes: true,
        edges: true,
      },
    });
    return result;
  },

  updateRelations: async (data: PipelineUpdateRelationsSchema) => {
    await drizzle.transaction(async (tx) => {
      // delete nodes and edges
      await tx.delete(node).where(eq(node.pipelineId, data.id));
      await tx.delete(edge).where(eq(edge.pipelineId, data.id));

      const nodes = data.nodes.map((n) => ({
        ...n,
        pipelineId: data.id,
        name: n.type || "unknown",
        type: n.type as NodeType,
        data: n.data ?? {},
        position: n.position ?? { x: 0, y: 0 },
      }));
      const edges = data.edges.map((e) => ({
        pipelineId: data.id,
        sourceNodeId: e.source,
        targetNodeId: e.target,
        sorceOutput: e.sourceHandle ?? "main",
        targetInput: e.targetHandle ?? "main",
      }));

      if (nodes.length > 0) {
        await tx.insert(node).values(nodes);
      }
      if (edges.length > 0) {
        await tx.insert(edge).values(edges);
      }
      await tx
        .update(pipeline)
        .set({ updatedAt: new Date() })
        .where(eq(pipeline.id, data.id));
      return { id: data.id };
    });
  },
});
