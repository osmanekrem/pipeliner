import type { Realtime } from "@inngest/realtime";
import type { Node } from "@osman-boru/db";
import { db, executionsRepository } from "@osman-boru/db";
import type { PipelineContext } from "@osman-boru/template";
import type { NodeType } from "@osman-boru/validation";
import { NonRetriableError } from "inngest";
import {
  httpRequestChannel,
  javascriptChannel,
  manualTriggerChannel,
  webhookTriggerChannel,
} from "./channels";
import { inngestClient } from "./client";
import { getExecutor } from "./executors/executor-registry";
import { topologicalSort } from "./topological-sort";

/**
 * Get the appropriate channel for a node type
 */
function getChannelForNodeType(nodeType: NodeType) {
  switch (nodeType) {
    case "MANUAL_TRIGGER":
    case "INITIAL":
      return manualTriggerChannel;
    case "HTTP_REQUEST":
      return httpRequestChannel;
    case "WEBHOOK_TRIGGER":
      return webhookTriggerChannel;
    case "GEMINI":
      return manualTriggerChannel; // gemini uses its own channel but handled in executor
    case "JAVASCRIPT":
      return javascriptChannel;
    default:
      return manualTriggerChannel;
  }
}

/**
 * Reset all node statuses to "initial" at the start of execution
 */
async function resetNodeStatuses(nodes: Node[], publish: Realtime.PublishFn) {
  const resetPromises = nodes.map((node) => {
    const channel = getChannelForNodeType(node.type);
    return publish(
      channel().status({
        nodeId: node.id,
        status: "initial",
      })
    );
  });
  await Promise.all(resetPromises);
}

/**
 * Prepare context with execution order metadata
 */
function prepareContextWithMetadata(
  context: PipelineContext,
  executionOrder: string[],
  variableName?: string
): PipelineContext {
  return {
    ...context,
    __executionOrder: executionOrder,
    ...(variableName ? { __currentNodeVariableName: variableName } : {}),
  };
}

/**
 * Process executor result and update execution order
 */
function processExecutorResult(
  executorResult: PipelineContext,
  previousContextKeys: Set<string>,
  executionOrder: string[],
  variableName?: string
): { context: PipelineContext; executionOrder: string[] } {
  const metadataKeys = new Set([
    "__executionOrder",
    "__currentNodeVariableName",
    "$json",
  ]);
  const isNewKey = (key: string): boolean => {
    if (previousContextKeys.has(key)) {
      return false;
    }
    if (key.startsWith("__")) {
      return false;
    }
    if (metadataKeys.has(key)) {
      return false;
    }
    return true;
  };
  const newKeys = Object.keys(executorResult).filter(isNewKey);

  const updatedExecutionOrder = [...executionOrder];

  if (variableName && newKeys.includes(variableName)) {
    updatedExecutionOrder.push(variableName);
  } else if (newKeys.length > 0) {
    const firstNewKey = newKeys[0];
    if (firstNewKey) {
      updatedExecutionOrder.push(firstNewKey);
    }
  }

  const context = {
    ...executorResult,
    __executionOrder: updatedExecutionOrder,
    ...(variableName ? { __currentNodeVariableName: variableName } : {}),
  };

  return { context, executionOrder: updatedExecutionOrder };
}

export const executePipeline = inngestClient.createFunction(
  {
    id: "execute-pipeline",
    retries: 0,
    onFailure: async ({ event, step }) => {
      await step.run("update-execution-failure", async () => {
        const executionRepo = executionsRepository(db);
        const inngestEventId = event.data?.event?.id;
        if (!inngestEventId) {
          return;
        }
        await executionRepo.updateByInngestEventId({
          inngestEventId,
          status: "failed",
          completedAt: new Date(),
          error: event.data.error?.message ?? null,
          errorStack: event.data.error?.stack ?? null,
        });
      });
    },
  },
  {
    event: "pipelines/execute.pipeline",
    channels: [
      httpRequestChannel,
      javascriptChannel,
      manualTriggerChannel,
      webhookTriggerChannel,
    ],
  },

  async ({ event, step, publish }) => {
    const pipeline = event.data.pipeline;
    const triggerNodeId = event.data.triggerNodeId;
    const inngestEventId = event.id;

    if (!pipeline) {
      throw new NonRetriableError("Pipeline not found");
    }

    if (!pipeline.id) {
      throw new NonRetriableError("Pipeline ID not found");
    }

    if (!inngestEventId) {
      throw new NonRetriableError("Inngest event ID not found");
    }

    const pipelineId = pipeline.id;

    const triggerNode = pipeline.nodes.find(
      (node: Node) => node.id === triggerNodeId
    );

    if (!triggerNode) {
      throw new NonRetriableError("Trigger node not found");
    }

    const executionRepo = executionsRepository(db);
    const execution = await step.run("create-execution", async () =>
      executionRepo.create({
        pipelineId,
        inngestEventId,
      })
    );

    if (!execution) {
      throw new NonRetriableError("Failed to create execution record");
    }

    // Reset all node statuses to "initial" at the start of execution
    // Reset all nodes in the pipeline, not just the ones in the current execution path
    // This ensures that nodes shared between different triggers are also reset
    await step.run("reset-node-statuses", async () => {
      await resetNodeStatuses(pipeline.nodes, publish);
    });

    const sortedNodes = await step.run("get-nodes", async () =>
      topologicalSort(pipeline.nodes, pipeline.edges, triggerNode)
    );

    let context = event.data.initialData || {};
    // Initialize execution order tracking
    const initialExecutionOrder = context.__executionOrder;
    let executionOrder: string[] = Array.isArray(initialExecutionOrder)
      ? (initialExecutionOrder as string[])
      : [];

    for (const node of sortedNodes) {
      const nodeData = node.data as Record<string, unknown>;
      const variableName = nodeData.variableName as string | undefined;
      const contextWithMetadata = prepareContextWithMetadata(
        context,
        executionOrder,
        variableName
      );

      const executor = getExecutor(node.type);
      const previousContextKeys = new Set(Object.keys(context));

      const executorResult = await executor({
        data: nodeData,
        nodeId: node.id,
        context: contextWithMetadata,
        step,
        publish,
      });

      const result = processExecutorResult(
        executorResult,
        previousContextKeys,
        executionOrder,
        variableName
      );
      context = result.context;
      executionOrder = result.executionOrder;
    }

    await step.run("update-execution-success", async () => {
      await executionRepo.update({
        id: execution.id,
        status: "success",
        completedAt: new Date(),
        result: context,
      });
    });

    return {
      pipeline,
      result: context,
    };
  }
);
