import { z } from "zod";
import { nodeIdSchema } from "./node";
import { pipelineIdSchema } from "./pipeline";

export const edgeIdSchema = z.string().min(1, "ID is required");

export const sourceOutputSchema = z
  .string()
  .min(1, "Source output is required");
export const targetInputSchema = z.string().min(1, "Target input is required");

export const edgeCreateSchema = z.object({
  pipelineId: pipelineIdSchema,
  sourceNodeId: nodeIdSchema,
  targetNodeId: nodeIdSchema,
  sourceOutput: sourceOutputSchema,
  targetInput: targetInputSchema,
});

export type EdgeCreateSchema = z.infer<typeof edgeCreateSchema>;

export const edgeUpdateSchema = z.object({
  id: edgeIdSchema,
  sourceNodeId: nodeIdSchema,
  targetNodeId: nodeIdSchema,
  sourceOutput: sourceOutputSchema,
  targetInput: targetInputSchema,
});

export type EdgeUpdateSchema = z.infer<typeof edgeUpdateSchema>;

export const edgeDeleteSchema = z.object({
  id: edgeIdSchema,
});

export type EdgeDeleteSchema = z.infer<typeof edgeDeleteSchema>;

export const edgeFindByIdSchema = z.object({
  id: edgeIdSchema,
});

export type EdgeFindByIdSchema = z.infer<typeof edgeFindByIdSchema>;

export const edgeFindManyByPipelineIdSchema = z.object({
  pipelineId: pipelineIdSchema,
});

export type EdgeFindManyByPipelineIdSchema = z.infer<
  typeof edgeFindManyByPipelineIdSchema
>;
