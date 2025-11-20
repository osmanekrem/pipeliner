import {
  httpRequestChannel,
  inngestClient,
  manualTriggerChannel,
  webhookTriggerChannel,
} from "@osman-boru/inngest-client";
import { NonRetriableError } from "inngest";
import { getExecutor } from "./executor-registry";
import { topologicalSort } from "./topological-sort";

export const executePipeline = inngestClient.createFunction(
  { id: "execute-pipeline", retries: 0 },
  {
    event: "pipelines/execute.pipeline",
    channels: [httpRequestChannel, manualTriggerChannel, webhookTriggerChannel],
  },

  async ({ event, step, publish }) => {
    const pipeline = event.data.pipeline;
    const triggerNodeId = event.data.triggerNodeId;

    if (!pipeline) {
      throw new NonRetriableError("Pipeline not found");
    }

    const triggerNode = pipeline.nodes.find(
      (node) => node.id === triggerNodeId
    );

    if (!triggerNode) {
      throw new NonRetriableError("Trigger node not found");
    }

    const sortedNodes = await step.run("get-nodes", async () =>
      topologicalSort(pipeline.nodes, pipeline.edges, triggerNode)
    );

    let context = event.data.initialData || {};

    try {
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

      return {
        pipeline,
        result: context,
      };
    } catch (error) {
      // Error messages are already published by individual executors
      // Re-throw to let Inngest handle the error
      throw error;
    }
  }
);
