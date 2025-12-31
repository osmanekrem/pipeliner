import { type IfNodeData, nodeTypeSchema } from "@osman-boru/validation";
import {
  type Node,
  type NodeProps,
  Position,
  useNodeConnections,
  useReactFlow,
} from "@xyflow/react";
import { GitBranchIcon } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { BaseHandle } from "@/components/react-flow/base-handle";
import { BaseNode, BaseNodeContent } from "@/components/react-flow/base-node";
import { ButtonHandle } from "@/components/react-flow/button-handle";
import { NodeStatusIndicator } from "@/components/react-flow/node-status-indicator";
import { useExecutionContext } from "@/features/pipelines/hooks/use-execution-context";
import { useNodeStatus } from "@/features/pipelines/hooks/use-node-status";
import { usePipelineNodeManagement } from "@/features/pipelines/hooks/use-pipeline-node-management";
import { AddNodeButton } from "@/features/pipelines/ui/components/editor/add-node-button";
import PipelineNode from "@/features/pipelines/ui/components/editor/pipeline-node";
import IfNodeDialog from "./if-node-dialog";

type IfNodeType = Node<IfNodeData>;

export const IfNode = memo((props: NodeProps<IfNodeType>) => {
  const nodeData = props.data;
  const { setNodes } = useReactFlow();
  const [dialogOpen, setDialogOpen] = useState(false);
  const { deleteNode } = usePipelineNodeManagement();

  const nodeStatus = useNodeStatus({
    nodeId: props.id,
    channel: "if-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.IF,
  });

  const executionContext = useExecutionContext({
    nodeId: props.id,
    channel: "if-execution",
    topic: "status",
    nodeType: nodeTypeSchema.enum.IF,
  });

  const handleSubmit = (data: IfNodeData) => {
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

  const handleDelete = () => deleteNode(props.id);

  // Check connections for true and false branches
  const trueConnections = useNodeConnections({
    handleId: "source-true",
    handleType: "source",
  });

  const falseConnections = useNodeConnections({
    handleId: "source-false",
    handleType: "source",
  });

  const showTrueAddButton = trueConnections.length === 0;
  const showFalseAddButton = falseConnections.length === 0;

  const insertContextTrue = useMemo(
    () => ({
      position: {
        x: props.positionAbsoluteX + 100,
        y: props.positionAbsoluteY - 40,
      },
      sourceNodeId: props.id,
      sourceHandleId: "source-true",
    }),
    [props.positionAbsoluteX, props.positionAbsoluteY, props.id]
  );

  const insertContextFalse = useMemo(
    () => ({
      position: {
        x: props.positionAbsoluteX + 100,
        y: props.positionAbsoluteY + 40,
      },
      sourceNodeId: props.id,
      sourceHandleId: "source-false",
    }),
    [props.positionAbsoluteX, props.positionAbsoluteY, props.id]
  );

  const conditionCount = nodeData.conditionGroup?.conditions?.length ?? 0;
  const description =
    conditionCount > 0
      ? `${conditionCount} condition${conditionCount > 1 ? "s" : ""}`
      : "Not configured";

  return (
    <>
      <IfNodeDialog
        defaultOptions={nodeData}
        executionContext={executionContext}
        nodeId={props.id}
        onOpenChange={setDialogOpen}
        onSubmit={handleSubmit}
        open={dialogOpen}
      />
      <PipelineNode
        description={description}
        name="IF"
        onDelete={handleDelete}
        onSetting={() => setDialogOpen(true)}
      >
        <NodeStatusIndicator status={nodeStatus} variant="border">
          <BaseNode
            onDoubleClick={() => setDialogOpen(true)}
            status={nodeStatus}
          >
            <BaseNodeContent className="">
              <div className="flex items-center gap-2">
                <GitBranchIcon className="size-4" />
              </div>

              {/* Target Handle (Left) */}
              <BaseHandle
                id="target-1"
                position={Position.Left}
                type="target"
              />

              {/* True Branch Handle (Right Top) */}
              <div className="-translate-y-1/2 absolute top-1/4 right-0">
                <ButtonHandle
                  id="source-true"
                  label="True"
                  position={Position.Right}
                  showButton={showTrueAddButton}
                  type="source"
                >
                  <AddNodeButton
                    className="size-4 rounded-full"
                    insertContext={insertContextTrue}
                    size="icon"
                    variant="outline"
                  />
                </ButtonHandle>
              </div>

              {/* False Branch Handle (Right Bottom) */}
              <div className="absolute right-0 bottom-1/4 translate-y-1/2">
                <ButtonHandle
                  id="source-false"
                  label="False"
                  position={Position.Right}
                  showButton={showFalseAddButton}
                  type="source"
                >
                  <AddNodeButton
                    className="size-4 rounded-full"
                    insertContext={insertContextFalse}
                    size="icon"
                    variant="outline"
                  />
                </ButtonHandle>
              </div>
            </BaseNodeContent>
          </BaseNode>
        </NodeStatusIndicator>
      </PipelineNode>
    </>
  );
});

IfNode.displayName = "IfNode";
