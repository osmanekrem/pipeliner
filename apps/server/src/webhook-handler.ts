import { pipelineService } from "@osman-boru/api/services/pipeline.service";
import { db, nodeRepository } from "@osman-boru/db";
import { inngestClient } from "@osman-boru/inngest-client";
import type { WebhookTriggerNodeData } from "@osman-boru/validation";
import { nodeTypeSchema } from "@osman-boru/validation";
import type { Context } from "hono";

export async function handleWebhook(c: Context) {
  const path = c.req.param("path");
  const httpMethod = c.req.method;

  if (!path) {
    return c.json({ error: "Path is required" }, 400);
  }

  try {
    // Find all webhook trigger nodes
    const nodeRepo = nodeRepository(db);
    const allNodes = await nodeRepo.findMany();

    // Filter for webhook trigger nodes and find by path
    let targetNode = null;
    for (const node of allNodes) {
      if (node.type !== nodeTypeSchema.enum.WEBHOOK_TRIGGER) {
        continue;
      }

      const nodeData = node.data as Partial<WebhookTriggerNodeData>;
      const nodePath = nodeData.path || node.id; // Default to nodeId if path not set

      if (nodePath === path) {
        // Check if HTTP method matches
        const nodeHttpMethod = nodeData.httpMethod || "POST";
        if (httpMethod === nodeHttpMethod) {
          targetNode = node;
          break;
        }
      }
    }

    if (!targetNode) {
      return c.json({ error: "Webhook not found" }, 404);
    }

    // Get the pipeline with relations
    const pipelineServiceInstance = pipelineService(db);
    const pipeline = await pipelineServiceInstance.findByIdWithRelations({
      id: targetNode.pipelineId,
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

    const nodeData = targetNode.data as Partial<WebhookTriggerNodeData>;
    const respondTime = nodeData.respondTime || "immediately";

    // Trigger the pipeline execution
    const executionPromise = inngestClient.send({
      name: "pipelines/execute.pipeline",
      data: {
        pipeline,
        triggerNodeId: targetNode.id,
        initialData: webhookPayload,
      },
    });

    // Handle response based on respondTime
    if (respondTime === "immediately") {
      // Don't await, return immediately
      executionPromise.catch((error) => {
        console.error("Failed to trigger pipeline:", error);
      });

      return c.json(
        {
          success: true,
          message: "Webhook received and pipeline triggered",
        },
        200
      );
    }
    // Wait for pipeline execution to complete
    // Note: This is a simplified implementation. In a real scenario,
    // you might want to wait for the actual pipeline completion
    await executionPromise;

    return c.json(
      {
        success: true,
        message: "Webhook received and pipeline executed",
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
}
