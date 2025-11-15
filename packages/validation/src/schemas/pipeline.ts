import { z } from "zod";
import { PAGINATION } from "../constants";
import { idSchema } from "./general";
import { nodeTypeSchema } from "./node";

export const pipelineIdSchema = idSchema;
export type PipelineIdSchema = z.infer<typeof pipelineIdSchema>;

export const pipelineCreateSchema = z.object({
  name: z.string().min(1, "Name is required"),
});

export type PipelineCreateSchema = z.infer<typeof pipelineCreateSchema>;

export const pipelineUpdateSchema = z.object({
  id: idSchema,
  name: z.string().min(1, "Name is required"),
});

export type PipelineUpdateSchema = z.infer<typeof pipelineUpdateSchema>;

export const pipelineDeleteSchema = z.object({
  id: idSchema,
});

export type PipelineDeleteSchema = z.infer<typeof pipelineDeleteSchema>;

export const pipelineFindByIdSchema = z.object({
  id: idSchema,
});

export type PipelineFindByIdSchema = z.infer<typeof pipelineFindByIdSchema>;

export const userIdSchema = z.string().min(1, "User ID is required");
export type UserIdSchema = z.infer<typeof userIdSchema>;

export const pipelineFindManyPaginatedSchema = z.object({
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
  search: z.string().default(""),
});

export type PipelineFindManyPaginateSchema = z.infer<
  typeof pipelineFindManyPaginatedSchema
>;

export const pipelineFindManyByUserIdPaginatedSchema = z.object({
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
  search: z.string().default(""),
});

export type PipelineFindManyByUserIdPaginateSchema = z.infer<
  typeof pipelineFindManyByUserIdPaginatedSchema
>;

export const pipelineUpdateRelationsSchema = z.object({
  id: idSchema,
  nodes: z.array(
    z.object({
      id: idSchema,
      type: nodeTypeSchema,
      data: z.record(z.string(), z.any()).optional(),
      position: z.object({
        x: z.number(),
        y: z.number(),
      }),
    })
  ),
  edges: z.array(
    z.object({
      id: idSchema,
      source: idSchema,
      target: idSchema,
      sourceHandle: z.string().nullish(),
      targetHandle: z.string().nullish(),
    })
  ),
});

export type PipelineUpdateRelationsSchema = z.infer<
  typeof pipelineUpdateRelationsSchema
>;
