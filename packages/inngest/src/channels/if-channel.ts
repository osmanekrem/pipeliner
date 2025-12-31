import { channel, topic } from "@inngest/realtime";
import type { ChannelStatusMessage } from "../types";

export const ifChannel = channel("if-execution").addTopic(
  topic("status").type<ChannelStatusMessage>()
);
