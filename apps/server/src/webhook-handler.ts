import { pipelineService } from "@osman-boru/api/services/pipeline.service";
import { db, executionsRepository, nodeRepository } from "@osman-boru/db";
import { inngestClient } from "@osman-boru/inngest";
import type { WebhookTriggerNodeData } from "@osman-boru/validation";
import { nodeTypeSchema } from "@osman-boru/validation";
import type { Context } from "hono";

/**
 * Check if a key is an internal property (starts with __)
 */
function isInternalKey(key: string): boolean {
  return key.startsWith("__");
}

/**
 * Recursively filter out properties that start with __
 */
function filterInternalProperties(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(filterInternalProperties);
  }

  if (typeof value === "object") {
    const filtered: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (!isInternalKey(key)) {
        filtered[key] = filterInternalProperties(val);
      }
    }
    return filtered;
  }

  return value;
}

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
    const sendResult = await inngestClient.send({
      name: "pipelines/execute.pipeline",
      data: {
        pipeline,
        triggerNodeId: targetNode.id,
        initialData: webhookPayload,
      },
    });

    // Handle response based on respondTime
    if (respondTime === "immediately") {
      return c.json(
        {
          success: true,
          message: "Webhook received and pipeline triggered",
        },
        200
      );
    }

    // Wait for pipeline execution to complete
    // Get the event ID from the send result
    const eventIds = sendResult.ids;
    if (!eventIds || eventIds.length === 0) {
      return c.json(
        {
          error: "Failed to trigger pipeline execution",
          message: "No event ID returned from Inngest",
        },
        500
      );
    }

    const inngestEventId = eventIds[0];

    if (!inngestEventId) {
      return c.json(
        {
          error: "Failed to trigger pipeline execution",
          message: "No event ID returned from Inngest",
        },
        500
      );
    }

    const executionRepo = executionsRepository(db);

    // Poll for execution completion
    const maxWaitTime = 5 * 60 * 1000; // 5 minutes max wait time
    const pollInterval = 500; // Poll every 500ms
    const startTime = Date.now();

    while (Date.now() - startTime < maxWaitTime) {
      const execution = await executionRepo.findByInngestEventId({
        inngestEventId,
      });

      if (!execution) {
        // Execution not created yet, wait a bit and retry
        await new Promise((resolve) => setTimeout(resolve, pollInterval));
        continue;
      }

      if (execution.status === "success") {
        return c.json(
          {
            success: true,
            message: "Webhook received and pipeline executed",
            result: filterInternalProperties(execution.result),
          },
          200
        );
      }

      if (execution.status === "failed") {
        return c.json(
          {
            success: false,
            message: "Pipeline execution failed",
            error: execution.error,
            errorStack: execution.errorStack,
          },
          500
        );
      }

      // Still running, wait and poll again
      await new Promise((resolve) => setTimeout(resolve, pollInterval));
    }

    // Timeout reached
    return c.json(
      {
        error: "Pipeline execution timeout",
        message:
          "Pipeline execution did not complete within the timeout period",
      },
      504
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
