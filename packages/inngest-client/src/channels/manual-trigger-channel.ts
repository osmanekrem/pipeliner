import { channel, topic } from "@inngest/realtime";

export const manualTriggerChannel = channel(
  "manual-trigger-execution"
).addTopic(
  topic("status").type<{
    nodeId: string;
    status: "loading" | "success" | "error";
    executionContext?: Record<string, unknown>;
    message?: string;
  }>()
);
