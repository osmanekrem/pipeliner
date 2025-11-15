import { inngestClient, tokenRegistry } from "@osman-boru/inngest-client";
import {
  nodeTypeSchema,
  pipelineUpdateRelationsSchema,
} from "@osman-boru/validation";
import { z } from "zod";
import { protectedProcedure, router } from "../index";
import { successResponse } from "../utils/response";

export const realtimeRouter = router({
  getSubscriptionToken: protectedProcedure
    .input(
      z.object({
        nodeType: nodeTypeSchema,
      })
    )
    .query(async ({ input }) => {
      const token = await tokenRegistry[input.nodeType]();
      if (!token) {
        throw new Error(`Token not found for node type: ${input.nodeType}`);
      }
      return successResponse(token, "Token fetched successfully");
    }),
  executePipeline: protectedProcedure
    .input(
      z.object({
        pipeline: pipelineUpdateRelationsSchema,
        triggerNodeId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      await inngestClient.send({
        name: "pipelines/execute.pipeline",
        data: {
          pipeline: input.pipeline,
          triggerNodeId: input.triggerNodeId,
        },
      });

      return successResponse(null, "Pipeline executed successfully");
    }),
});
