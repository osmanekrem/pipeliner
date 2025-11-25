type PrimitiveItemProps = {
  readonly name: string;
  readonly keyPath: string;
  readonly indent: number;
  readonly valueType: string;
  readonly onClick: (e: React.MouseEvent) => void;
  readonly onDragStart: (e: React.DragEvent) => void;
};

export function PrimitiveItem({
  name,
  keyPath,
  indent,
  valueType,
  onClick,
  onDragStart,
}: PrimitiveItemProps) {
  return (
    <div
      className="flex items-center gap-1 py-1 text-xs"
      style={{ paddingLeft: `${indent}px` }}
    >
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
      <span className="text-[10px] text-muted-foreground">({valueType})</span>
    </div>
  );
}
