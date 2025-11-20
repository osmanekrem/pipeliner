import { channel, topic } from "@inngest/realtime";

export const webhookTriggerChannel = channel(
  "webhook-trigger-execution"
).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
    executionContext?: Record<string, unknown>;
    message?: string;
  }>()
);
