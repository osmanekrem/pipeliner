import { channel, topic } from "@inngest/realtime";
import type { ChannelStatusMessage } from "../types";

export const webhookTriggerChannel = channel(
  "webhook-trigger-execution"
).addTopic(topic("status").type<ChannelStatusMessage>());

