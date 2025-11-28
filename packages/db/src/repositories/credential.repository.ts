import type {
  CredentialCreateSchema,
  CredentialDeleteSchema,
  CredentialFindByIdSchema,
  CredentialFindManyPaginatedSchema,
  CredentialTypeSchema,
  CredentialUpdateSchema,
  UserIdSchema,
} from "@osman-boru/validation";
import { and, count, desc, eq, ilike } from "drizzle-orm";
import { db } from "..";
import { credential } from "../schema/credential";
import type { DrizzleType } from "../types";

export const credentialRepository = (drizzle: DrizzleType = db) => ({
  findMany: async () =>
    await drizzle.select().from(credential).orderBy(desc(credential.updatedAt)),
  findManyByUserId: async (userId: UserIdSchema) =>
    await drizzle
      .select()
      .from(credential)
      .where(eq(credential.userId, userId))
      .orderBy(desc(credential.updatedAt)),
  findManyByType: async (type: CredentialTypeSchema) =>
    await drizzle
      .select()
      .from(credential)
      .where(eq(credential.type, type))
      .orderBy(desc(credential.updatedAt)),
  findById: async (data: CredentialFindByIdSchema) => {
    const [result] = await drizzle
      .select()
      .from(credential)
      .where(eq(credential.id, data.id))
      .limit(1);
    return result;
  },
  create: async (data: CredentialCreateSchema, userId: UserIdSchema) => {
    const [result] = await drizzle
      .insert(credential)
      .values({ ...data, userId })
      .returning();
    return result;
  },
  update: async (data: CredentialUpdateSchema) => {
    const [result] = await drizzle.update(credential).set(data).returning();
    return result;
  },
  delete: async (data: CredentialDeleteSchema) => {
    const [result] = await drizzle
      .delete(credential)
      .where(eq(credential.id, data.id))
      .returning();
    return result;
  },
  findManyPaginated: async (data: CredentialFindManyPaginatedSchema) => {
    const { page, limit, search, type } = data;

    const whereClause = and(
      ilike(credential.name, `%${search}%`),
      type ? eq(credential.type, type) : undefined
    );

    const [result, [totalResult]] = await Promise.all([
      drizzle
        .select()
        .from(credential)
        .where(whereClause)
        .limit(limit)
        .offset((page - 1) * limit)
        .orderBy(desc(credential.updatedAt)),
      drizzle.select({ count: count() }).from(credential).where(whereClause),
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
  findManyPaginatedByUserId: async (
    data: CredentialFindManyPaginatedSchema,
    userId: UserIdSchema
  ) => {
    const { page, limit, search, type } = data;
    const whereClause = and(
      ilike(credential.name, `%${search}%`),
      type ? eq(credential.type, type) : undefined,
      eq(credential.userId, userId)
    );

    const [result, [totalResult]] = await Promise.all([
      drizzle
        .select()
        .from(credential)
        .where(whereClause)
        .limit(limit)
        .offset((page - 1) * limit)
        .orderBy(desc(credential.updatedAt)),
      drizzle.select({ count: count() }).from(credential).where(whereClause),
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
});
