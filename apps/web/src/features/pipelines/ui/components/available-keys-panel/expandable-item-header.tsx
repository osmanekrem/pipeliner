import { ChevronRight } from "lucide-react";
import { DataTypeIcon } from "@/components/datatype-icon";
import { cn } from "@/lib/utils";

type ExpandableItemHeaderProps = {
  readonly name: string;
  readonly keyPath: string;
  readonly indent: number;
  readonly isExpanded: boolean;
  readonly onToggle: () => void;
  readonly onClick: (e: React.MouseEvent) => void;
  readonly onDragStart: (e: React.DragEvent) => void;
  readonly suffix?: string;
  readonly valueType: string;
};

export function ExpandableItemHeader({
  name,
  keyPath,
  indent,
  isExpanded,
  onToggle,
  onClick,
  onDragStart,
  suffix,
  valueType,
}: ExpandableItemHeaderProps) {
  const Icon = DataTypeIcon({ dataType: valueType });
  return (
    <div
      className="flex items-center gap-1 rounded py-1 text-xs hover:bg-muted/50"
      style={{ paddingLeft: `${indent}px` }}
    >
      <button
        className="cursor-pointer rounded p-0.5 hover:bg-muted/70"
        onClick={onToggle}
        type="button"
      >
        <ChevronRight
          className={cn(
            "size-3 transition-transform",
            isExpanded && "rotate-90"
          )}
        />
      </button>
      <span
        className="flex items-center gap-0.5 text-muted-foreground"
        title={valueType}
      >
        <Icon className="inline-block size-2.5" />
      </span>
      <button
        className="cursor-grab font-medium font-mono text-foreground hover:text-primary active:cursor-grabbing"
        draggable
        onClick={onClick}
        onDragStart={onDragStart}
        title={`Click or drag to insert: ${keyPath}`}
        type="button"
      >
        {name}
      </button>
      {suffix && (
        <span className="text-[10px] text-muted-foreground">{suffix}</span>
      )}
    </div>
  );
}
