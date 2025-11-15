import { nodeTypeSchema } from "@osman-boru/validation";
import type { NodeProps } from "@xyflow/react";
import { MousePointerIcon } from "lucide-react";
import { memo, useState } from "react";
import { useNodeStatus } from "@/features/pipelines/hooks/use-node-status";
import { BaseTriggerNode } from "../../base-trigger-node";
import ManualTriggerNodeDialog from "./manual-trigger-node-dialog";

export const ManualTriggerNode = memo((props: NodeProps) => {
  const [open, setOpen] = useState(false);
  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "manual-trigger-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.MANUAL_TRIGGER,
  });
  return (
    <>
      <ManualTriggerNodeDialog onOpenChange={setOpen} open={open} />
      <BaseTriggerNode
        {...props}
        icon={MousePointerIcon}
        name="Manual Trigger"
        onDoubleClick={() => setOpen(true)}
        onSettings={() => setOpen(true)}
        status={nodeStatus}
      />
    </>
  );
});

ManualTriggerNode.displayName = "ManualTriggerNode";
