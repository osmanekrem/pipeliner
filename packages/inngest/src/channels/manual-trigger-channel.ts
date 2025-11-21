import { channel, topic } from "@inngest/realtime";
import type { ChannelStatusMessage } from "../types";

export const manualTriggerChannel = channel(
  "manual-trigger-execution"
).addTopic(topic("status").type<ChannelStatusMessage>());

