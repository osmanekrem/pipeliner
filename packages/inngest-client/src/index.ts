import { realtimeMiddleware } from "@inngest/realtime/middleware";
import { Inngest } from "inngest";

// Server-side client with middleware
export const inngestClient = new Inngest({
  id: "osman-boru",
  middleware: [realtimeMiddleware()],
});

export * from "./channels";
export * from "./actions";
