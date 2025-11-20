import "dotenv/config";
import { trpcServer } from "@hono/trpc-server";
import { createContext } from "@osman-boru/api/context";
import { appRouter } from "@osman-boru/api/routers/index";
import { pipelineService } from "@osman-boru/api/services/pipeline.service";
import { auth } from "@osman-boru/auth";
import { db, nodeRepository } from "@osman-boru/db";
import { inngestServe } from "@osman-boru/inngest";
import { inngestClient } from "@osman-boru/inngest-client";
import { nodeTypeSchema } from "@osman-boru/validation";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

const app = new Hono();

app.use(logger());
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN || "",
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.on(["POST", "GET"], "/api/auth/*", (c) => auth.handler(c.req.raw));

app.use(
  "/trpc/*",
  trpcServer({
    router: appRouter,
    createContext: (_opts, context) => createContext({ context }),
  })
);

app.on(["GET", "PUT", "POST"], "api/inngest", (c) => inngestServe(c));

// Webhook endpoint for triggering pipelines
app.post("/api/webhooks/:nodeId", async (c) => {
  const nodeId = c.req.param("nodeId");

  if (!nodeId) {
    return c.json({ error: "Node ID is required" }, 400);
  }

  try {
    // Find the node
    const nodeRepo = nodeRepository(db);
    const nodes = await nodeRepo.findById({ id: nodeId });
    const node = nodes[0];

    if (!node) {
      return c.json({ error: "Node not found" }, 404);
    }

    // Verify it's a webhook trigger node
    if (node.type !== nodeTypeSchema.enum.WEBHOOK_TRIGGER) {
      return c.json({ error: "Node is not a webhook trigger" }, 400);
    }

    // Get the pipeline with relations
    const pipelineServiceInstance = pipelineService(db);
    const pipeline = await pipelineServiceInstance.findByIdWithRelations({
      id: node.pipelineId,
    });

    if (!pipeline) {
      return c.json({ error: "Pipeline not found" }, 404);
    }

    // Get the webhook payload
    let webhookPayload: Record<string, unknown> = {};
    try {
      const contentType = c.req.header("content-type") || "";
      if (contentType.includes("application/json")) {
        webhookPayload = await c.req.json();
      } else {
        // For non-JSON payloads, include raw body and headers
        const body = await c.req.text();
        webhookPayload = {
          body,
          headers: Object.fromEntries(c.req.raw.headers.entries()),
        };
      }
    } catch (error) {
      // If parsing fails, use empty object
      console.error("Failed to parse webhook payload:", error);
    }

    // Trigger the pipeline execution
    await inngestClient.send({
      name: "pipelines/execute.pipeline",
      data: {
        pipeline,
        triggerNodeId: nodeId,
        initialData: webhookPayload,
      },
    });

    return c.json(
      {
        success: true,
        message: "Webhook received and pipeline triggered",
      },
      200
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return c.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      500
    );
  }
});

app.get("/", (c) => c.text("OK"));

export default app;
