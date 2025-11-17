"use client";

import { Handle, type NodeProps, Position } from "@xyflow/react";
import type { ReactNode } from "react";

import { BaseNode } from "@/components/react-flow/base-node";

export type PlaceholderNodeProps = Partial<NodeProps> & {
  children?: ReactNode;
  onClick?: () => void;
};

export function PlaceholderNode({ children, onClick }: PlaceholderNodeProps) {
  return (
    <BaseNode
      className="h-auto w-auto border-gray-400 border-dashed bg-card p-3 text-center text-gray-400 shadow-none hover:bg-accent"
      onClick={onClick}
    >
      {children}
      <Handle
        isConnectable={false}
        position={Position.Top}
        style={{ visibility: "hidden" }}
        type="target"
      />
      <Handle
        isConnectable={false}
        position={Position.Bottom}
        style={{ visibility: "hidden" }}
        type="source"
      />
    </BaseNode>
  );
}
