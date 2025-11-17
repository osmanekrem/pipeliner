import { type NodeProps, Position, useReactFlow } from "@xyflow/react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { memo } from "react";
import { BaseHandle } from "@/components/react-flow/base-handle";
import { BaseNode, BaseNodeContent } from "@/components/react-flow/base-node";
import {
  type NodeStatus,
  NodeStatusIndicator,
} from "@/components/react-flow/node-status-indicator";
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
  }: BaseTriggerNodeProps) => {
    const { setNodes, setEdges } = useReactFlow();
    const handleDelete = () => {
      setNodes((nodes) => nodes.filter((node) => node.id !== id));
      setEdges((edges) =>
        edges.filter((edge) => edge.source !== id && edge.target !== id)
      );
    };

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

BaseTriggerNode.displayName = "BaseTriggerNode";
