import type { NodeStatus } from "@osman-boru/inngest";
import { type NodeProps, Position, useNodeConnections } from "@xyflow/react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { memo, useEffect, useMemo } from "react";
import { BaseNode, BaseNodeContent } from "@/components/react-flow/base-node";
import { ButtonHandle } from "@/components/react-flow/button-handle";
import { NodeStatusIndicator } from "@/components/react-flow/node-status-indicator";
import { usePipelineNodeManagement } from "@/features/pipelines/hooks/use-pipeline-node-management";
import { AddNodeButton } from "../../add-node-button";
import PipelineNode from "../../pipeline-node";

type BaseTriggerNodeProps = NodeProps & {
  icon: LucideIcon | string;
  name: string;
  description?: string;
  children?: ReactNode;
  status?: NodeStatus;
  onSettings?: () => void;
  onDoubleClick?: () => void;
};

export const BaseTriggerNode = memo(
  ({
    id,
    icon: Icon,
    status = "initial",
    name,
    description,
    children,
    onSettings,
    onDoubleClick,
    positionAbsoluteX,
    positionAbsoluteY,
  }: BaseTriggerNodeProps) => {
    const { deleteNode } = usePipelineNodeManagement();
    const handleDelete = () => deleteNode(id);

    const sourceConnections = useNodeConnections({
      handleId: "source-1",
      handleType: "source",
    });

    useEffect(() => {
      console.log(sourceConnections);
    }, [sourceConnections]);

    const insertContext = useMemo(
      () => ({
        position: { x: positionAbsoluteX + 80, y: positionAbsoluteY },
        sourceNodeId: id,
        sourceHandleId: "source-1",
      }),
      [positionAbsoluteX, positionAbsoluteY, id]
    );

    const showAddButton = sourceConnections.length === 0;

    return (
      <PipelineNode
        description={description}
        name={name}
        onDelete={handleDelete}
        onSetting={onSettings}
      >
        <NodeStatusIndicator
          className="rounded-l-2xl"
          status={status}
          variant="border"
        >
          <BaseNode
            className="group relative rounded-l-2xl"
            onDoubleClick={onDoubleClick}
            status={status}
          >
            <BaseNodeContent>
              {typeof Icon === "string" ? (
                <img alt={name} height={16} src={Icon} width={16} />
              ) : (
                <Icon className="size-4" />
              )}
              {children}
              <ButtonHandle
                id="source-1"
                position={Position.Right}
                showButton={showAddButton}
                type="source"
              >
                <AddNodeButton
                  className="size-4 rounded-full"
                  insertContext={insertContext}
                  size="icon"
                  variant="outline"
                />
              </ButtonHandle>
            </BaseNodeContent>
          </BaseNode>
        </NodeStatusIndicator>
      </PipelineNode>
    );
  }
);

BaseTriggerNode.displayName = "BaseTriggerNode";
