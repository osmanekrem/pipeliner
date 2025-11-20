import { nodeTypeSchema } from "@osman-boru/validation";
import type { NodeTypes } from "@xyflow/react";
import { HttpRequestNode } from "./nodes/execution-nodes/http-request/http-request-node";
import { InitialNode } from "./nodes/initial-node";
import { ManualTriggerNode } from "./nodes/trigger-nodes/manual-trigger/manual-trigger-node";
import { WebhookTriggerNode } from "./nodes/trigger-nodes/webhook-trigger/webhook-trigger-node";

export const nodeComponents = {
  [nodeTypeSchema.enum.INITIAL]: InitialNode,
  [nodeTypeSchema.enum.MANUAL_TRIGGER]: ManualTriggerNode,
  [nodeTypeSchema.enum.HTTP_REQUEST]: HttpRequestNode,
  [nodeTypeSchema.enum.WEBHOOK_TRIGGER]: WebhookTriggerNode,
} as const satisfies NodeTypes;

export type RegisteredNodeType = keyof typeof nodeComponents;
