import { z } from "zod";
import { PAGINATION } from "../constants";
import { idSchema } from "./general";

export const executionIdSchema = idSchema;
export type ExecutionIdSchema = z.infer<typeof executionIdSchema>;

export const executionStatusSchema = z.enum(["running", "success", "failed"]);
export type ExecutionStatusSchema = z.infer<typeof executionStatusSchema>;

export const executionCreateSchema = z.object({
  pipelineId: idSchema,
  inngestEventId: z.string(),
});

export type ExecutionCreateSchema = z.infer<typeof executionCreateSchema>;

export const executionUpdateSchema = z.object({
  id: idSchema,
  status: executionStatusSchema,
  completedAt: z.date().optional(),
  error: z.string().optional(),
  errorStack: z.string().optional(),
  result: z.record(z.string(), z.any()).optional(),
});

export type ExecutionUpdateSchema = z.infer<typeof executionUpdateSchema>;

export const executionUpdateByInngestEventIdSchema = z.object({
  inngestEventId: z.string(),
  status: executionStatusSchema.optional(),
  completedAt: z.date().optional(),
  error: z.string().nullable().optional(),
  errorStack: z.string().nullable().optional(),
  result: z.record(z.string(), z.any()).optional(),
});

export type ExecutionUpdateByInngestEventIdSchema = z.infer<
  typeof executionUpdateByInngestEventIdSchema
>;

export const executionDeleteSchema = z.object({
  id: idSchema,
});

export type ExecutionDeleteSchema = z.infer<typeof executionDeleteSchema>;

export const executionFindByIdSchema = z.object({
  id: idSchema,
});

export type ExecutionFindByIdSchema = z.infer<typeof executionFindByIdSchema>;

export const executionFindByInngestEventIdSchema = z.object({
  inngestEventId: z.string(),
});

export type ExecutionFindByInngestEventIdSchema = z.infer<
  typeof executionFindByInngestEventIdSchema
>;

export const executionFindManyByPipelineIdSchema = z.object({
  pipelineId: idSchema,
});

export type ExecutionFindManyByPipelineIdSchema = z.infer<
  typeof executionFindManyByPipelineIdSchema
>;

export const executionFindManyPaginateSchema = z.object({
  page: z.number().default(PAGINATION.DEFAULT_PAGE),
  limit: z
    .number()
    .min(
      PAGINATION.MIN_PAGE_SIZE,
      `Limit must be greater than ${PAGINATION.MIN_PAGE_SIZE}`
    )
    .max(
      PAGINATION.MAX_PAGE_SIZE,
      `Limit must be less than ${PAGINATION.MAX_PAGE_SIZE}`
    )
    .default(PAGINATION.DEFAULT_PAGE_SIZE),
  pipelineId: idSchema.optional(),
  status: executionStatusSchema.optional(),
  startedAt: z.date().optional(),
  completedAt: z.date().optional(),
  sort: z.enum(["asc", "desc"]).default("desc"),
  sortBy: z.enum(["startedAt", "completedAt"]).default("startedAt"),
});

export type ExecutionFindManyPaginateSchema = z.infer<
  typeof executionFindManyPaginateSchema
>;

export const executionFindManyByUserIdPaginatedSchema = z.object({
  page: z.number().default(PAGINATION.DEFAULT_PAGE),
  limit: z
    .number()
    .min(
      PAGINATION.MIN_PAGE_SIZE,
      `Limit must be greater than ${PAGINATION.MIN_PAGE_SIZE}`
    )
    .max(
      PAGINATION.MAX_PAGE_SIZE,
      `Limit must be less than ${PAGINATION.MAX_PAGE_SIZE}`
    )
    .default(PAGINATION.DEFAULT_PAGE_SIZE),
  pipelineId: z.array(idSchema).optional(),
  status: z.array(executionStatusSchema).optional(),
  startedAtStartDate: z
    .preprocess(
      (val) => (typeof val === "string" ? new Date(val) : val),
      z.date()
    )
    .optional(),
  startedAtEndDate: z
    .preprocess(
      (val) => (typeof val === "string" ? new Date(val) : val),
      z.date()
    )
    .optional(),
  completedAtStartDate: z
    .preprocess(
      (val) => (typeof val === "string" ? new Date(val) : val),
      z.date()
    )
    .optional(),
  completedAtEndDate: z
    .preprocess(
      (val) => (typeof val === "string" ? new Date(val) : val),
      z.date()
    )
    .optional(),
  durationMin: z.number().int().min(0).optional(),
  durationMax: z.number().int().min(0).optional(),
  sort: z.enum(["asc", "desc"]).default("desc"),
  sortBy: z.enum(["startedAt", "completedAt"]).default("startedAt"),
});

export type ExecutionFindManyByUserIdPaginatedSchema = z.infer<
  typeof executionFindManyByUserIdPaginatedSchema
>;
