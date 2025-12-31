import { z } from "zod";
import { idSchema } from "./general";

export const nodeIdSchema = idSchema;
export type NodeIdSchema = z.infer<typeof nodeIdSchema>;

export const nodeTypeSchema = z.enum([
  "INITIAL",
  "MANUAL_TRIGGER",
  "HTTP_REQUEST",
  "WEBHOOK_TRIGGER",
  "GEMINI",
  "JAVASCRIPT",
  "IF",
]);

export type NodeType = z.infer<typeof nodeTypeSchema>;
export const nodeCreateSchema = z.object({
  pipelineId: idSchema,
  name: z.string().min(1, "Name is required"),
  type: nodeTypeSchema,
  data: z.record(z.string(), z.any()),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
});

export type NodeCreateSchema = z.infer<typeof nodeCreateSchema>;

export const nodeUpdateSchema = z.object({
  id: nodeIdSchema,
  name: z.string().optional(),
  type: z.enum(["INITIAL"]),
  data: z.record(z.string(), z.any()),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
});

export type NodeUpdateSchema = z.infer<typeof nodeUpdateSchema>;

export const nodeFindByIdSchema = z.object({
  id: nodeIdSchema,
});

export type NodeFindByIdSchema = z.infer<typeof nodeFindByIdSchema>;

export const nodeDeleteSchema = z.object({
  id: nodeIdSchema,
});

export type NodeDeleteSchema = z.infer<typeof nodeDeleteSchema>;

export const nodeFindManyByPipelineIdSchema = z.object({
  pipelineId: idSchema,
});

export type NodeFindManyByPipelineIdSchema = z.infer<
  typeof nodeFindManyByPipelineIdSchema
>;

export const nodeDeleteManyByPipelineIdSchema = z.object({
  pipelineId: idSchema,
});

export type NodeDeleteManyByPipelineIdSchema = z.infer<
  typeof nodeDeleteManyByPipelineIdSchema
>;
