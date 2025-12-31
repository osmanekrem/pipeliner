export function EdgeLabel({
  transform,
  label,
}: {
  transform: string;
  label: string;
}) {
  return (
    <div
      className="nodrag nopan pointer-events-auto flex rounded-md bg-white/90 px-2 py-1 font-medium text-muted-foreground text-xs shadow-md backdrop-blur-sm"
      style={{
        position: "absolute",
        transform,
      }}
    >
      {label}
    </div>
  );
}
