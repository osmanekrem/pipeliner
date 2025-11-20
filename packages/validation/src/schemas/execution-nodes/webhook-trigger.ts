import { z } from "zod";

export const webhookTriggerNodeDataSchema = z.object({
  path: z.string().optional(),
  httpMethod: z
    .enum(["GET", "POST", "PUT", "DELETE", "PATCH"], {
      message: "Invalid HTTP method",
    })
    .default("POST"),
  respondTime: z
    .enum(["immediately", "when_last_node_finishes"], {
      message: "Invalid respond time",
    })
    .default("immediately"),
});

export type WebhookTriggerNodeData = z.infer<
  typeof webhookTriggerNodeDataSchema
>;
