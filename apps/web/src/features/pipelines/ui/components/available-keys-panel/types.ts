import type { Edge, Node } from "@xyflow/react";

export type AvailableKeysPanelProps = {
  readonly currentNodeId: string;
  readonly nodes: Node[];
  readonly edges: Edge[];
  readonly executionContext?: Record<string, unknown>;
};

export type KeysTreeItemProps = {
  readonly name: string;
  readonly value: unknown;
  readonly level?: number;
  readonly path?: string;
  readonly variableName: string;
};

export type RenderValueParams = {
  readonly name: string;
  readonly level: number;
  readonly currentPath: string;
  readonly variableName: string;
  readonly keyPath: string;
  readonly indent: number;
  readonly isExpanded: boolean;
  readonly onToggle: () => void;
  readonly onClick: (e: React.MouseEvent) => void;
  readonly onDragStart: (e: React.DragEvent) => void;
};
