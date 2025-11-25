import type { VariableBadgeProps } from "./types";
import { formatValueType } from "./utils";

export function VariableBadge({ name, info }: VariableBadgeProps) {
  const hasExecutionValue =
    info.source === "execution" && info.value !== undefined;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted px-2 py-1 text-xs">
      <code className="font-medium font-mono text-foreground">
        {`{{${name}}}`}
      </code>
      {hasExecutionValue && (
        <span className="text-[10px] text-muted-foreground">
          ({formatValueType(info.value)})
        </span>
      )}
    </div>
  );
}
