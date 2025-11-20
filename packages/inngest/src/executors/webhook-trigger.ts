import { webhookTriggerChannel } from "@osman-boru/inngest-client";
import type { WebhookTriggerNodeData } from "@osman-boru/validation";
import { NonRetriableError } from "inngest";
import type { NodeExecutor } from "../types";

export const webhookTriggerExecutor: NodeExecutor<
  WebhookTriggerNodeData & { variableName: string }
> = async ({ data, nodeId, context, step, publish }) => {
  await publish(
    webhookTriggerChannel().status({
      nodeId,
      status: "loading",
      executionContext: context,
    })
  );

  if (!data.variableName) {
    const errorMessage = "Webhook Trigger: Variable name is not configured";
    await publish(
      webhookTriggerChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  const result = await step.run("webhook-trigger", async () => ({
    [data.variableName]: context,
  }));

  await publish(
    webhookTriggerChannel().status({
      nodeId,
      status: "success",
      executionContext: result,
    })
  );

  return result;
};
