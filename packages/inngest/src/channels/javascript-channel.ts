import { channel, topic } from "@inngest/realtime";
import type { ChannelStatusMessage } from "../types";

export const javascriptChannel = channel("javascript-execution").addTopic(
  topic("status").type<ChannelStatusMessage>()
);
