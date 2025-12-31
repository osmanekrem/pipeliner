import { type NodeType, nodeTypeSchema } from "@osman-boru/validation";
import type { NodeExecutor } from "../types";
import { geminiExecutor } from "./gemini";
import { httpRequestExecutor } from "./http-request";
import { ifExecutor } from "./if";
import { javascriptExecutor } from "./javascript";
import { manualTriggerExecutor } from "./manual-trigger";
import { webhookTriggerExecutor } from "./webhook-trigger";

export const executorRegistry = {
  [nodeTypeSchema.enum.INITIAL]: manualTriggerExecutor,
  [nodeTypeSchema.enum.MANUAL_TRIGGER]: manualTriggerExecutor,
  [nodeTypeSchema.enum.HTTP_REQUEST]: httpRequestExecutor,
  [nodeTypeSchema.enum.WEBHOOK_TRIGGER]: webhookTriggerExecutor,
  [nodeTypeSchema.enum.GEMINI]: geminiExecutor,
  [nodeTypeSchema.enum.JAVASCRIPT]: javascriptExecutor,
  [nodeTypeSchema.enum.IF]: ifExecutor,
} as Record<NodeType, NodeExecutor>;

export const getExecutor = (nodeType: NodeType): NodeExecutor => {
  const executor = executorRegistry[nodeType];
  if (!executor) {
    throw new Error(`Executor for node type ${nodeType} not found`);
  }
  return executor;
};
