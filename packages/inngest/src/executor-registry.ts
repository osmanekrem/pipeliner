import { type NodeType, nodeTypeSchema } from "@osman-boru/validation";
import { httpRequestExecutor } from "./executors/http-request";
import { manualTriggerExecutor } from "./executors/manual-trigger";
import { webhookTriggerExecutor } from "./executors/webhook-trigger";
import type { NodeExecutor } from "./types";

export const executorRegistry = {
  [nodeTypeSchema.enum.INITIAL]: manualTriggerExecutor,
  [nodeTypeSchema.enum.MANUAL_TRIGGER]: manualTriggerExecutor,
  [nodeTypeSchema.enum.HTTP_REQUEST]: httpRequestExecutor,
  [nodeTypeSchema.enum.WEBHOOK_TRIGGER]: webhookTriggerExecutor,
} as Record<NodeType, NodeExecutor>;

export const getExecutor = (nodeType: NodeType): NodeExecutor => {
  const executor = executorRegistry[nodeType];
  if (!executor) {
    throw new Error(`Executor for node type ${nodeType} not found`);
  }
  return executor;
};
