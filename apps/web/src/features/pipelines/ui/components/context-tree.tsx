import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn, filterInternalKeys } from "@/lib/utils";

type ContextTreeProps = {
  value: unknown;
  name: string;
  level?: number;
  path?: string;
};

function ContextTreeItem({
  value,
  name,
  level = 0,
  path = "",
}: ContextTreeProps) {
  const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first 2 levels
  const currentPath = path ? `${path}.${name}` : name;
  const indent = level * 16;

  const handleToggle = () => {
    if (isExpandable(value)) {
      setIsExpanded(!isExpanded);
    }
  };

  if (value === null) {
    return (
      <div
        className="flex items-center gap-1 py-0.5 text-xs"
        style={{ paddingLeft: `${indent}px` }}
      >
        <span className="font-medium text-muted-foreground">{name}:</span>
        <span className="text-muted-foreground italic">null</span>
      </div>
    );
  }

  if (value === undefined) {
    return (
      <div
        className="flex items-center gap-1 py-0.5 text-xs"
        style={{ paddingLeft: `${indent}px` }}
      >
        <span className="font-medium text-muted-foreground">{name}:</span>
        <span className="text-muted-foreground italic">undefined</span>
      </div>
    );
  }

  if (Array.isArray(value)) {
    return (
      <div>
        <button
          className="flex cursor-pointer items-center gap-1 rounded py-0.5 text-xs hover:bg-muted/50"
          onClick={handleToggle}
          style={{ paddingLeft: `${indent}px` }}
          type="button"
        >
          <ChevronRight
            className={cn(
              "size-3 transition-transform",
              isExpanded && "rotate-90"
            )}
          />
          <span className="font-medium text-muted-foreground">{name}:</span>
          <span className="text-[10px] text-muted-foreground">
            Array({value.length})
          </span>
        </button>
        {isExpanded && (
          <div>
            {value.length === 0 ? (
              <div
                className="py-0.5 text-muted-foreground text-xs italic"
                style={{ paddingLeft: `${indent + 20}px` }}
              >
                (empty)
              </div>
            ) : (
              value.map((item, index) => (
                <ContextTreeItem
                  key={index}
                  level={level + 1}
                  name={`[${index}]`}
                  path={currentPath}
                  value={item}
                />
              ))
            )}
          </div>
        )}
      </div>
    );
  }

  if (typeof value === "object") {
    const entries = filterInternalKeys(value as Record<string, unknown>);
    return (
      <div>
        <button
          className="flex cursor-pointer items-center gap-1 rounded py-0.5 text-xs hover:bg-muted/50"
          onClick={handleToggle}
          style={{ paddingLeft: `${indent}px` }}
          type="button"
        >
          <ChevronRight
            className={cn(
              "size-3 transition-transform",
              isExpanded && "rotate-90"
            )}
          />
          <span className="font-medium text-muted-foreground">{name}:</span>
          <span className="text-[10px] text-muted-foreground">
            Object{entries.length > 0 ? ` (${entries.length})` : ""}
          </span>
        </button>
        {isExpanded && (
          <div>
            {entries.length === 0 ? (
              <div
                className="py-0.5 text-muted-foreground text-xs italic"
                style={{ paddingLeft: `${indent + 20}px` }}
              >
                (empty)
              </div>
            ) : (
              entries.map(([key, val]) => (
                <ContextTreeItem
                  key={key}
                  level={level + 1}
                  name={key}
                  path={currentPath}
                  value={val}
                />
              ))
            )}
          </div>
        )}
      </div>
    );
  }

  // Primitive values
  const displayValue =
    typeof value === "string"
      ? `"${value.length > 50 ? value.slice(0, 50) + "..." : value}"`
      : String(value);

  return (
    <div
      className="flex items-center gap-1 py-0.5 text-xs"
      style={{ paddingLeft: `${indent}px` }}
    >
      <span className="font-medium text-muted-foreground">{name}:</span>
      <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
        {displayValue}
      </code>
      <span className="text-[10px] text-muted-foreground">
        ({typeof value})
      </span>
    </div>
  );
}

function isExpandable(value: unknown): boolean {
  return (
    value !== null &&
    value !== undefined &&
    (typeof value === "object" || Array.isArray(value))
  );
}

type ContextTreeViewProps = {
  context: Record<string, unknown>;
  variableName: string;
};

export function ContextTreeView({
  context,
  variableName,
}: ContextTreeViewProps) {
  const value = context[variableName];

  if (value === undefined) {
    return null;
  }

  return (
    <div className="max-h-64 overflow-auto rounded-md border border-border bg-muted/30 p-2">
      <div className="mb-2 flex items-center gap-2">
        <code className="font-mono font-semibold text-foreground text-xs">
          {`$('${variableName}')`}
        </code>
        <span className="text-[10px] text-muted-foreground">structure:</span>
      </div>
      <ContextTreeItem level={0} name={variableName} value={value} />
    </div>
  );
}
