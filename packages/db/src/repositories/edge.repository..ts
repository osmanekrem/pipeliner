import { db, edge } from "@osman-boru/db";
import type {
  EdgeCreateSchema,
  EdgeDeleteSchema,
  EdgeFindByIdSchema,
  EdgeFindManyByPipelineIdSchema,
  EdgeUpdateSchema,
} from "@osman-boru/validation";
import { desc, eq } from "drizzle-orm";

export const edgeRepository = (
  drizzle: typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0] = db
) => ({
  findMany: async () =>
    await drizzle.select().from(edge).orderBy(desc(edge.updatedAt)),

  findById: async (data: EdgeFindByIdSchema) => {
    const [result] = await drizzle
      .select()
      .from(edge)
      .where(eq(edge.id, data.id))
      .limit(1);
    return result;
  },

  create: async (data: EdgeCreateSchema) => {
    const [result] = await drizzle.insert(edge).values(data).returning();
    return result;
  },

  update: async (data: EdgeUpdateSchema) => {
    const [result] = await drizzle
      .update(edge)
      .set(data)
      .where(eq(edge.id, data.id))
      .returning();
    return result;
  },

  delete: async (data: EdgeDeleteSchema) => {
    const [result] = await drizzle
      .delete(edge)
      .where(eq(edge.id, data.id))
      .returning();
    return result;
  },

  findManyByPipelineId: async (data: EdgeFindManyByPipelineIdSchema) =>
    await drizzle
      .select()
      .from(edge)
      .where(eq(edge.pipelineId, data.pipelineId))
      .orderBy(desc(edge.updatedAt)),
});
