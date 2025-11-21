import { serve } from "inngest/hono";
import { inngestClient } from "./client";
import { executePipeline } from "./execute";

export const inngestServe = serve({
  client: inngestClient,
  functions: [executePipeline],
});
