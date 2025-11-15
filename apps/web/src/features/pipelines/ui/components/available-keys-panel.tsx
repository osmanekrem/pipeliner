import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Edge, Node } from "@xyflow/react";
import { getAvailableVariables } from "@/features/pipelines/lib/utils/get-available-variables";

type AvailableKeysPanelProps = {
  currentNodeId: string;
  nodes: Node[];
  edges: Edge[];
  executionContext?: Record<string, unknown>;
};

function KeysTreeItem({
  name,
  value,
  level = 0,
  path = "",
}: {
  name: string;
  value: unknown;
  level?: number;
  path?: string;
}) {
  const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first 2 levels
  const currentPath = path ? (name ? `${path}.${name}` : path) : name;
  const indent = level * 16;

  if (value === null || value === undefined) {
    return null;
  }

  if (Array.isArray(value)) {
    if (name) {
      return (
        <div>
          <div
            className="flex cursor-pointer items-center gap-1 py-1 text-xs hover:bg-muted/50 rounded"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{ paddingLeft: `${indent}px` }}
          >
            <ChevronRight
              className={cn(
                "size-3 transition-transform",
                isExpanded && "rotate-90"
              )}
            />
            <code className="text-foreground font-mono font-medium">
              {name}
            </code>
            <span className="text-muted-foreground text-[10px]">
              [Array({value.length})]
            </span>
          </div>
          {isExpanded && value.length > 0 && (
            <div>
              <KeysTreeItem
                level={level + 1}
                name="[0]"
                path={currentPath}
                value={value[0]}
              />
            </div>
          )}
        </div>
      );
    }
    // If no name, show array items directly
    if (value.length > 0) {
      return (
        <div>
          <KeysTreeItem
            level={level}
            name="[0]"
            path={currentPath}
            value={value[0]}
          />
        </div>
      );
    }
    return null;
  }

  if (typeof value === "object") {
    const entries = Object.entries(value);
    if (name) {
      return (
        <div>
          <div
            className="flex cursor-pointer items-center gap-1 py-1 text-xs hover:bg-muted/50 rounded"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{ paddingLeft: `${indent}px` }}
          >
            <ChevronRight
              className={cn(
                "size-3 transition-transform",
                isExpanded && "rotate-90"
              )}
            />
            <code className="text-foreground font-mono font-medium">
              {name}
            </code>
            {entries.length > 0 && (
              <span className="text-muted-foreground text-[10px]">
                ({entries.length} keys)
              </span>
            )}
          </div>
          {isExpanded && (
            <div>
              {entries.map(([key, val]) => (
                <KeysTreeItem
                  key={key}
                  level={level + 1}
                  name={key}
                  path={currentPath}
                  value={val}
                />
              ))}
            </div>
          )}
        </div>
      );
    }
    // If no name, show object keys directly
    return (
      <div>
        {entries.map(([key, val]) => (
          <KeysTreeItem
            key={key}
            level={level}
            name={key}
            path={currentPath}
            value={val}
          />
        ))}
      </div>
    );
  }

  // Primitive values - show the key with type hint
  if (name) {
    return (
      <div
        className="flex items-center gap-1 py-1 text-xs"
        style={{ paddingLeft: `${indent}px` }}
      >
        <code className="text-foreground font-mono font-medium">{name}</code>
        <span className="text-muted-foreground text-[10px]">
          ({typeof value})
        </span>
      </div>
    );
  }
  return null;
}

export function AvailableKeysPanel({
  currentNodeId,
  nodes,
  edges,
  executionContext,
}: AvailableKeysPanelProps) {
  const availableVariables = getAvailableVariables(
    currentNodeId,
    nodes,
    edges
  );

  // Get all keys from execution context for available variables
  const contextKeys = new Map<string, unknown>();

  if (executionContext) {
    for (const variable of availableVariables) {
      const value = executionContext[variable.name];
      if (value !== undefined) {
        contextKeys.set(variable.name, value);
      }
    }
  }

  if (contextKeys.size === 0 && availableVariables.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <div className="text-muted-foreground mb-2 text-xs font-semibold">
          Available Keys
        </div>
        <div className="text-muted-foreground text-xs">
          No variables available from previous nodes
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="text-muted-foreground mb-3 text-xs font-semibold">
        Available Keys
      </div>
      <div className="flex-1 space-y-3 overflow-auto">
        {availableVariables.map((variable) => {
          const value = contextKeys.get(variable.name);
          return (
            <div key={variable.name} className="space-y-1">
              <div className="flex items-center gap-2">
                <code className="text-foreground font-mono text-xs font-semibold">
                  {`{{${variable.name}}}`}
                </code>
                <span className="text-muted-foreground text-[10px]">
                  from {variable.nodeLabel}
                </span>
              </div>
              {value !== undefined ? (
                <div className="bg-muted/30 border-border rounded border p-2">
                  <KeysTreeItem name="" value={value} />
                </div>
              ) : (
                <div className="text-muted-foreground text-[10px] italic">
                  (no execution data yet)
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

