import { type NodeProps, Position } from "@xyflow/react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { memo } from "react";
import type { NodeStatus } from "@osman-boru/inngest";
import { BaseHandle } from "@/components/react-flow/base-handle";
import { BaseNode, BaseNodeContent } from "@/components/react-flow/base-node";
import { NodeStatusIndicator } from "@/components/react-flow/node-status-indicator";
import { usePipelineNodeManagement } from "@/features/pipelines/hooks/use-pipeline-node-management";
import PipelineNode from "../../pipeline-node";

type BaseExecutionNodeProps = NodeProps & {
  icon: LucideIcon | string;
  name: string;
  description?: string;
  children?: ReactNode;
  status?: NodeStatus;
  onSettings?: () => void;
  onDoubleClick?: () => void;
};

export const BaseExecutionNode = memo(
  ({
    id,
    icon: Icon,
    status = "initial",
    name,
    description,
    children,
    onSettings,
    onDoubleClick,
  }: BaseExecutionNodeProps) => {
    const { deleteNode } = usePipelineNodeManagement();
    const handleDelete = () => deleteNode(id);

    return (
      <PipelineNode
        description={description}
        name={name}
        onDelete={handleDelete}
        onSetting={onSettings}
      >
        <NodeStatusIndicator status={status} variant="border">
          <BaseNode onDoubleClick={onDoubleClick} status={status}>
            <BaseNodeContent>
              {typeof Icon === "string" ? (
                <img alt={name} height={16} src={Icon} width={16} />
              ) : (
                <Icon className="size-4" />
              )}
              {children}
              <BaseHandle
                id="target-1"
                position={Position.Left}
                type="target"
              />
              <BaseHandle
                id="source-1"
                position={Position.Right}
                type="source"
              />
            </BaseNodeContent>
          </BaseNode>
        </NodeStatusIndicator>
      </PipelineNode>
    );
  }
);
