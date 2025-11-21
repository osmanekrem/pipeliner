import { publicProcedure, router } from "../index";
import { executionRouter } from "./execution.router";
import { pipelineRouter } from "./pipeline.router";
import { realtimeRouter } from "./realtime.router";

export const appRouter = router({
  healthCheck: publicProcedure.query(() => "OK"),
  execution: executionRouter,
  pipeline: pipelineRouter,
  realtime: realtimeRouter,
});
export type AppRouter = typeof appRouter;
