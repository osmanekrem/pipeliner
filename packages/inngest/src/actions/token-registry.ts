import type { Realtime } from "@inngest/realtime";
import { type NodeType, nodeTypeSchema } from "@osman-boru/validation";
import { fetchGeminiToken } from "./fetch-gemini-token";
import { fetchHttpRequestToken } from "./fetch-http-request-token";
import { fetchIfToken } from "./fetch-if-token";
import { fetchJavascriptToken } from "./fetch-javascript-token";
import { fetchManualTriggerToken } from "./fetch-manual-trigger-token";
import { fetchWebhookTriggerToken } from "./fetch-webhook-trigger-token";

export const tokenRegistry: Record<
  NodeType,
  () => Promise<Realtime.Subscribe.Token>
> = {
  [nodeTypeSchema.enum.INITIAL]: fetchManualTriggerToken,
  [nodeTypeSchema.enum.MANUAL_TRIGGER]: fetchManualTriggerToken,
  [nodeTypeSchema.enum.HTTP_REQUEST]: fetchHttpRequestToken,
  [nodeTypeSchema.enum.WEBHOOK_TRIGGER]: fetchWebhookTriggerToken,
  [nodeTypeSchema.enum.GEMINI]: fetchGeminiToken,
  [nodeTypeSchema.enum.JAVASCRIPT]: fetchJavascriptToken,
  [nodeTypeSchema.enum.IF]: fetchIfToken,
} as const;
