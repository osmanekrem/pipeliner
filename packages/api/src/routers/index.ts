import { publicProcedure, router } from "../index";
import { pipelineRouter } from "./pipeline.router";
import { realtimeRouter } from "./realtime.router";

export const appRouter = router({
  healthCheck: publicProcedure.query(() => "OK"),
  pipeline: pipelineRouter,
  realtime: realtimeRouter,
});
export type AppRouter = typeof appRouter;
