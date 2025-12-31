import { DataTypeIcon } from "@/components/datatype-icon";

type PrimitiveItemProps = {
  readonly name: string;
  readonly keyPath: string;
  readonly indent: number;
  readonly valueType: string;
  readonly onClick: (e: React.MouseEvent) => void;
  readonly onDragStart: (e: React.DragEvent) => void;
  value?: unknown;
};

export function PrimitiveItem({
  name,
  keyPath,
  indent,
  valueType,
  onClick,
  onDragStart,
  value,
}: PrimitiveItemProps) {
  const Icon = DataTypeIcon({ dataType: valueType });
  return (
    <div
      className="flex items-center gap-1 py-1 text-xs"
      style={{ paddingLeft: `${indent}px` }}
    >
      <button
        className="flex cursor-grab gap-1 font-medium font-mono text-foreground hover:text-primary active:cursor-grabbing"
        draggable
        onClick={onClick}
        onDragStart={onDragStart}
        title={`Click or drag to insert: ${keyPath}`}
        type="button"
      >
        <span
          className="flex items-center gap-0.5 text-muted-foreground"
          title={valueType}
        >
          <Icon className="inline-block size-2.5" />
        </span>
        {name}
        <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
          {value !== undefined ? String(value) : ""}
        </code>
      </button>
    </div>
  );
}
