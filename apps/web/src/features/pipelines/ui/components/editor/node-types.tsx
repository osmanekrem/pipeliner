import { nodeTypeSchema } from "@osman-boru/validation";
import type { NodeTypes } from "@xyflow/react";
import { GeminiNode } from "./nodes/execution-nodes/gemini/gemini-node";
import { HttpRequestNode } from "./nodes/execution-nodes/http-request/http-request-node";
import { IfNode } from "./nodes/execution-nodes/if/if-node";
import { JavascriptNode } from "./nodes/execution-nodes/javascript/javascript-node";
import { InitialNode } from "./nodes/initial-node";
import { ManualTriggerNode } from "./nodes/trigger-nodes/manual-trigger/manual-trigger-node";
import { WebhookTriggerNode } from "./nodes/trigger-nodes/webhook-trigger/webhook-trigger-node";

export const nodeComponents = {
  [nodeTypeSchema.enum.INITIAL]: InitialNode,
  [nodeTypeSchema.enum.MANUAL_TRIGGER]: ManualTriggerNode,
  [nodeTypeSchema.enum.HTTP_REQUEST]: HttpRequestNode,
  [nodeTypeSchema.enum.WEBHOOK_TRIGGER]: WebhookTriggerNode,
  [nodeTypeSchema.enum.GEMINI]: GeminiNode,
  [nodeTypeSchema.enum.JAVASCRIPT]: JavascriptNode,
  [nodeTypeSchema.enum.IF]: IfNode,
} as const satisfies NodeTypes;

export type RegisteredNodeType = keyof typeof nodeComponents;
