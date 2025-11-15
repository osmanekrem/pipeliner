import { inngestClient } from "@osman-boru/inngest-client";
import { serve } from "inngest/hono";
import { executePipeline } from "./execute";

export const inngestServe = serve({
  client: inngestClient,
  functions: [executePipeline],
});
