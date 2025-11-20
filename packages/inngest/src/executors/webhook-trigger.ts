import { webhookTriggerChannel } from "@osman-boru/inngest-client";
import type { NodeExecutor } from "../types";

type WebhookTriggerData = {
  webhookId?: string;
  [key: string]: unknown;
};

export const webhookTriggerExecutor: NodeExecutor<WebhookTriggerData> = async ({
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(
    webhookTriggerChannel().status({
      nodeId,
      status: "loading",
      executionContext: context,
    })
  );

  const result = await step.run("webhook-trigger", async () => context);

  await publish(
    webhookTriggerChannel().status({
      nodeId,
      status: "success",
      executionContext: result,
    })
  );

  return result;
};
