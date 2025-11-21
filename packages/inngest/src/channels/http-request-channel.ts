import { channel, topic } from "@inngest/realtime";
import type { ChannelStatusMessage } from "../types";

export const httpRequestChannel = channel("http-request-execution").addTopic(
  topic("status").type<ChannelStatusMessage>()
);

