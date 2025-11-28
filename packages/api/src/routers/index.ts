import { publicProcedure, router } from "../index";
import { credentialRouter } from "./credential.router";
import { executionRouter } from "./execution.router";
import { pipelineRouter } from "./pipeline.router";
import { realtimeRouter } from "./realtime.router";

export const appRouter = router({
  healthCheck: publicProcedure.query(() => "OK"),
  execution: executionRouter,
  pipeline: pipelineRouter,
  realtime: realtimeRouter,
  credential: credentialRouter,
});
export type AppRouter = typeof appRouter;
