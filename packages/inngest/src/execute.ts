import type { Node } from "@osman-boru/db";
import { db, executionsRepository } from "@osman-boru/db";
import { NonRetriableError } from "inngest";
import {
  httpRequestChannel,
  manualTriggerChannel,
  webhookTriggerChannel,
} from "./channels";
import { inngestClient } from "./client";
import { getExecutor } from "./executor-registry";
import { topologicalSort } from "./topological-sort";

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
    channels: [httpRequestChannel, manualTriggerChannel, webhookTriggerChannel],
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

    const sortedNodes = await step.run("get-nodes", async () =>
      topologicalSort(pipeline.nodes, pipeline.edges, triggerNode)
    );

    let context = event.data.initialData || {};

    for (const node of sortedNodes) {
      console.log("node", node);
      const executor = getExecutor(node.type);
      context = await executor({
        data: node.data as Record<string, unknown>,
        nodeId: node.id,
        context,
        step,
        publish,
      });
      console.log("context", context);
    }

    console.log("finalcontext", context);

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
