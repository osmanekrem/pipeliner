import { nodeTypeSchema } from "@osman-boru/validation";
import type { NodeProps } from "@xyflow/react";
import { WebhookIcon } from "lucide-react";
import { memo, useState } from "react";
import { useExecutionContext } from "@/features/pipelines/hooks/use-execution-context";
import { useNodeStatus } from "@/features/pipelines/hooks/use-node-status";
import { BaseTriggerNode } from "../base-trigger-node";
import WebhookTriggerNodeDialog from "./webhook-trigger-node-dialog";

export const WebhookTriggerNode = memo((props: NodeProps) => {
  const [open, setOpen] = useState(false);
  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "webhook-trigger-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.WEBHOOK_TRIGGER,
  });

  const executionContext = useExecutionContext({
    nodeId: props.id,
    channel: "webhook-trigger-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.WEBHOOK_TRIGGER,
  });

  return (
    <>
      <WebhookTriggerNodeDialog
        executionContext={executionContext}
        nodeId={props.id}
        onOpenChange={setOpen}
        open={open}
      />
      <BaseTriggerNode
        {...props}
        icon={WebhookIcon}
        name="Webhook Trigger"
        onDoubleClick={() => setOpen(true)}
        onSettings={() => setOpen(true)}
        status={nodeStatus}
      />
    </>
  );
});

WebhookTriggerNode.displayName = "WebhookTriggerNode";
