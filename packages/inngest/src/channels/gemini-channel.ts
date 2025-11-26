import { channel, topic } from "@inngest/realtime";
import type { ChannelStatusMessage } from "../types";

export const geminiChannel = channel("gemini-execution").addTopic(
  topic("status").type<ChannelStatusMessage>()
);
