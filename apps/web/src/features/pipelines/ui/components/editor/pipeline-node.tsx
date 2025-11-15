import { NodeToolbar, Position } from "@xyflow/react";
import { SettingsIcon, TrashIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type PipelineNodeProps = {
  children: ReactNode;
  showToolbar?: boolean;
  onDelete?: () => void;
  onSetting?: () => void;
  name?: string;
  description?: string;
};

export default function PipelineNode({
  children,
  showToolbar = true,
  onDelete,
  onSetting,
  name,
  description,
}: PipelineNodeProps) {
  return (
    <>
      {showToolbar && (
        <NodeToolbar>
          <Button onClick={onSetting} size="sm" variant="ghost">
            <SettingsIcon className="size-4" />
          </Button>
          <Button onClick={onDelete} size="sm" variant="ghost">
            <TrashIcon className="size-4" />
          </Button>
        </NodeToolbar>
      )}
      {children}
      {name && (
        <NodeToolbar
          className="max-w-52 text-center"
          isVisible
          position={Position.Bottom}
        >
          <p className="font-medium">{name}</p>
          {description && (
            <p className="truncate text-muted-foreground text-sm">
              {description}
            </p>
          )}
        </NodeToolbar>
      )}
    </>
  );
}
