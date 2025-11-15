import { db, node } from "@osman-boru/db";
import type {
  NodeCreateSchema,
  NodeDeleteManyByPipelineIdSchema,
  NodeDeleteSchema,
  NodeFindByIdSchema,
  NodeFindManyByPipelineIdSchema,
  NodeUpdateSchema,
} from "@osman-boru/validation";
import { desc, eq } from "drizzle-orm";

export const nodeRepository = (
  drizzle: typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0] = db
) => ({
  findMany: async () =>
    await drizzle.select().from(node).orderBy(desc(node.updatedAt)),

  findById: async (data: NodeFindByIdSchema) =>
    await drizzle.select().from(node).where(eq(node.id, data.id)).limit(1),

  create: async (data: NodeCreateSchema) =>
    await drizzle.insert(node).values(data).returning(),

  update: async (data: NodeUpdateSchema) =>
    await drizzle
      .update(node)
      .set(data)
      .where(eq(node.id, data.id))
      .returning(),

  delete: async (data: NodeDeleteSchema) =>
    await drizzle.delete(node).where(eq(node.id, data.id)).returning(),

  deleteManyByPipelineId: async (data: NodeDeleteManyByPipelineIdSchema) =>
    await drizzle
      .delete(node)
      .where(eq(node.pipelineId, data.pipelineId))
      .returning(),

  findManyByPipelineId: async (data: NodeFindManyByPipelineIdSchema) =>
    await drizzle
      .select()
      .from(node)
      .where(eq(node.pipelineId, data.pipelineId))
      .orderBy(desc(node.updatedAt)),
});
