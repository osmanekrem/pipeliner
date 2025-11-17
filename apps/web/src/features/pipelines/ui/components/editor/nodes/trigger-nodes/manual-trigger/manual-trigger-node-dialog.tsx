import type { Edge, Node } from "@xyflow/react";
import { BaseNodeDialogLayout } from "@/features/pipelines/ui/components/editor/base-node-dialog-layout";

type ManualTriggerNodeDialogProps = {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly nodeId: string;
  readonly getNodes: () => Node[];
  readonly getEdges: () => Edge[];
  readonly executionContext?: Record<string, unknown>;
};

export default function ManualTriggerNodeDialog({
  open,
  onOpenChange,
  nodeId,
  getNodes,
  getEdges,
  executionContext,
}: ManualTriggerNodeDialogProps) {
  return (
    <BaseNodeDialogLayout
      description="Configure settings for the manual trigger node."
      executionContext={executionContext}
      getEdges={getEdges}
      getNodes={getNodes}
      nodeId={nodeId}
      onOpenChange={onOpenChange}
      open={open}
      title="Manual Trigger"
    >
      <div className="flex h-full flex-col">
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <p className="text-muted-foreground text-sm">
            Used to trigger the pipeline manually. No configuration is needed.
          </p>
        </div>
      </div>
    </BaseNodeDialogLayout>
  );
}
