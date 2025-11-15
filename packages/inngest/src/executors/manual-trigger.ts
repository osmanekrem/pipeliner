import { manualTriggerChannel } from "@osman-boru/inngest-client";
import type { NodeExecutor } from "../types";

type ManualTriggerData = Record<string, unknown>;

export const manualTriggerExecutor: NodeExecutor<ManualTriggerData> = async ({
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(
    manualTriggerChannel().status({
      nodeId,
      status: "loading",
      executionContext: context,
    })
  );
  const result = await step.run("manual-trigger", async () => context);

  await publish(
    manualTriggerChannel().status({
      nodeId,
      status: "success",
      executionContext: result,
    })
  );

  return result;
};
