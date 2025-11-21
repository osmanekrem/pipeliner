import { db, execution, pipeline } from "@osman-boru/db";
import type {
  ExecutionCreateSchema,
  ExecutionDeleteSchema,
  ExecutionFindByIdSchema,
  ExecutionFindManyByPipelineIdSchema,
  ExecutionFindManyByUserIdPaginatedSchema,
  ExecutionFindManyPaginateSchema,
  ExecutionUpdateByInngestEventIdSchema,
  ExecutionUpdateSchema,
  UserIdSchema,
} from "@osman-boru/validation";
import type { SQL } from "drizzle-orm";
import { and, asc, count, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";

const getEndOfDayIfNeeded = (date: Date): Date => {
  // If time is 00:00:00.000, treat it as "end of day" for that date
  // Otherwise, use the exact time the user selected
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const milliseconds = date.getMilliseconds();

  if (hours === 0 && minutes === 0 && seconds === 0 && milliseconds === 0) {
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    return endOfDay;
  }

  return date;
};

const buildDateRangeConditions = (
  startedAtStartDate?: Date,
  startedAtEndDate?: Date,
  completedAtStartDate?: Date,
  completedAtEndDate?: Date
): SQL[] => {
  const conditions: SQL[] = [];
  if (startedAtStartDate) {
    conditions.push(gte(execution.startedAt, startedAtStartDate));
  }
  if (startedAtEndDate) {
    conditions.push(
      lte(execution.startedAt, getEndOfDayIfNeeded(startedAtEndDate))
    );
  }
  if (completedAtStartDate) {
    conditions.push(gte(execution.completedAt, completedAtStartDate));
  }
  if (completedAtEndDate) {
    conditions.push(
      lte(execution.completedAt, getEndOfDayIfNeeded(completedAtEndDate))
    );
  }
  return conditions;
};

const buildDurationConditions = (
  durationMin?: number,
  durationMax?: number
): SQL[] => {
  const conditions: SQL[] = [];

  // Duration only makes sense for completed executions
  // Calculate duration as EXTRACT(EPOCH FROM (completedAt - startedAt))
  if (durationMin !== undefined || durationMax !== undefined) {
    // First, ensure we only filter completed executions
    conditions.push(sql`${execution.completedAt} IS NOT NULL`);

    if (durationMin !== undefined) {
      conditions.push(
        sql`EXTRACT(EPOCH FROM (${execution.completedAt} - ${execution.startedAt})) >= ${durationMin}`
      );
    }
    if (durationMax !== undefined) {
      conditions.push(
        sql`EXTRACT(EPOCH FROM (${execution.completedAt} - ${execution.startedAt})) <= ${durationMax}`
      );
    }
  }

  return conditions;
};

export const executionsRepository = (
  drizzle: typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0] = db
) => ({
  findById: async (data: ExecutionFindByIdSchema) => {
    const [result] = await drizzle
      .select()
      .from(execution)
      .where(eq(execution.id, data.id))
      .limit(1);
    return result;
  },

  findMany: async () =>
    await drizzle.select().from(execution).orderBy(desc(execution.startedAt)),

  create: async (data: ExecutionCreateSchema) => {
    const [result] = await drizzle.insert(execution).values(data).returning();
    return result;
  },

  update: async (data: ExecutionUpdateSchema) => {
    const [result] = await drizzle
      .update(execution)
      .set(data)
      .where(eq(execution.id, data.id))
      .returning();
    return result;
  },

  updateByInngestEventId: async (
    data: ExecutionUpdateByInngestEventIdSchema
  ) => {
    const { inngestEventId, ...updateData } = data;
    const [result] = await drizzle
      .update(execution)
      .set(updateData)
      .where(eq(execution.inngestEventId, inngestEventId))
      .returning();
    return result;
  },

  delete: async (data: ExecutionDeleteSchema) => {
    const [result] = await drizzle
      .delete(execution)
      .where(eq(execution.id, data.id))
      .returning();
    return result;
  },

  findManyByPipelineId: async (data: ExecutionFindManyByPipelineIdSchema) =>
    await drizzle
      .select()
      .from(execution)
      .where(eq(execution.pipelineId, data.pipelineId))
      .orderBy(desc(execution.startedAt)),

  findManyByUserId: async (userId: UserIdSchema) =>
    await drizzle
      .select({
        id: execution.id,
        pipelineId: execution.pipelineId,
        inngestEventId: execution.inngestEventId,
        startedAt: execution.startedAt,
        completedAt: execution.completedAt,
        status: execution.status,
        error: execution.error,
        errorStack: execution.errorStack,
        result: execution.result,
      })
      .from(execution)
      .innerJoin(pipeline, eq(execution.pipelineId, pipeline.id))
      .where(eq(pipeline.userId, userId))
      .orderBy(desc(execution.startedAt)),

  findManyPaginated: async (data: ExecutionFindManyPaginateSchema) => {
    const {
      page,
      limit,
      pipelineId,
      status,
      startedAt,
      completedAt,
      sort,
      sortBy,
    } = data;

    const conditions: SQL[] = [];
    if (pipelineId) {
      conditions.push(eq(execution.pipelineId, pipelineId));
    }
    if (status) {
      conditions.push(eq(execution.status, status));
    }
    if (startedAt) {
      conditions.push(eq(execution.startedAt, startedAt));
    }
    if (completedAt) {
      conditions.push(eq(execution.completedAt, completedAt));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const orderByColumn =
      sortBy === "completedAt" ? execution.completedAt : execution.startedAt;
    const orderByFn = sort === "asc" ? asc : desc;

    const [result, [totalResult]] = await Promise.all([
      drizzle
        .select({
          id: execution.id,
          pipelineId: execution.pipelineId,
          inngestEventId: execution.inngestEventId,
          startedAt: execution.startedAt,
          completedAt: execution.completedAt,
          status: execution.status,
          error: execution.error,
          errorStack: execution.errorStack,
          result: execution.result,
          pipelineName: pipeline.name,
        })
        .from(execution)
        .innerJoin(pipeline, eq(execution.pipelineId, pipeline.id))
        .where(whereClause)
        .limit(limit)
        .offset((page - 1) * limit)
        .orderBy(orderByFn(orderByColumn)),
      drizzle.select({ count: count() }).from(execution).where(whereClause),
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

  findManyByUserIdPaginated: async (
    data: ExecutionFindManyByUserIdPaginatedSchema,
    userId: UserIdSchema
  ) => {
    const {
      page,
      limit,
      pipelineId,
      status,
      startedAtStartDate,
      startedAtEndDate,
      completedAtStartDate,
      completedAtEndDate,
      durationMin,
      durationMax,
      sort,
      sortBy,
    } = data;

    const conditions: SQL[] = [eq(pipeline.userId, userId)];
    if (pipelineId && pipelineId.length > 0) {
      conditions.push(inArray(execution.pipelineId, pipelineId));
    }
    if (status && status.length > 0) {
      conditions.push(inArray(execution.status, status));
    }
    conditions.push(
      ...buildDateRangeConditions(
        startedAtStartDate,
        startedAtEndDate,
        completedAtStartDate,
        completedAtEndDate
      ),
      ...buildDurationConditions(durationMin, durationMax)
    );

    const whereClause = and(...conditions);
    const orderByColumn =
      sortBy === "completedAt" ? execution.completedAt : execution.startedAt;
    const orderByFn = sort === "asc" ? asc : desc;

    const [result, [totalResult]] = await Promise.all([
      drizzle
        .select({
          id: execution.id,
          pipelineId: execution.pipelineId,
          inngestEventId: execution.inngestEventId,
          startedAt: execution.startedAt,
          completedAt: execution.completedAt,
          status: execution.status,
          error: execution.error,
          errorStack: execution.errorStack,
          result: execution.result,
          pipelineName: pipeline.name,
        })
        .from(execution)
        .innerJoin(pipeline, eq(execution.pipelineId, pipeline.id))
        .where(whereClause)
        .limit(limit)
        .offset((page - 1) * limit)
        .orderBy(orderByFn(orderByColumn)),
      drizzle
        .select({ count: count() })
        .from(execution)
        .innerJoin(pipeline, eq(execution.pipelineId, pipeline.id))
        .where(whereClause),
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
