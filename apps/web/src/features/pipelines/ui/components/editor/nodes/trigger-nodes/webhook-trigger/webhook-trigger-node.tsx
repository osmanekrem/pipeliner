import type { WebhookTriggerNodeData } from "@osman-boru/validation";
import { nodeTypeSchema } from "@osman-boru/validation";
import type { Node, NodeProps } from "@xyflow/react";
import { useReactFlow } from "@xyflow/react";
import { WebhookIcon } from "lucide-react";
import { memo, useState } from "react";
import { useExecutionContext } from "@/features/pipelines/hooks/use-execution-context";
import { useNodeStatus } from "@/features/pipelines/hooks/use-node-status";
import { BaseTriggerNode } from "../base-trigger-node";
import WebhookTriggerNodeDialog from "./webhook-trigger-node-dialog";

type WebhookTriggerNodeType = Node<WebhookTriggerNodeData>;

export const WebhookTriggerNode = memo(
  (props: NodeProps<WebhookTriggerNodeType>) => {
    const nodeData = props.data;
    const { setNodes } = useReactFlow();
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

    const handleSubmit = (data: WebhookTriggerNodeData) => {
      setNodes((prev) =>
        prev.map((node) => {
          if (node.id === props.id) {
            return {
              ...node,
              data: {
                ...node.data,
                ...data,
              },
            };
          }
          return node;
        })
      );
    };

    let description = "Not configured";
    if (nodeData?.path) {
      description = `${nodeData.httpMethod || "POST"}: /${nodeData.path}`;
    } else if (nodeData?.httpMethod) {
      description = `${nodeData.httpMethod}: /${props.id}`;
    }

    return (
      <>
        <WebhookTriggerNodeDialog
          defaultOptions={nodeData || {}}
          executionContext={executionContext}
          nodeId={props.id}
          onOpenChange={setOpen}
          onSubmit={handleSubmit}
          open={open}
        />
        <BaseTriggerNode
          {...props}
          description={description}
          icon={WebhookIcon}
          name="Webhook Trigger"
          onDoubleClick={() => setOpen(true)}
          onSettings={() => setOpen(true)}
          status={nodeStatus}
        />
      </>
    );
  }
);

WebhookTriggerNode.displayName = "WebhookTriggerNode";
