import type { Edge, Node } from "@xyflow/react";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { getAvailableVariables } from "@/features/pipelines/lib/utils/get-available-variables";
import { cn, filterInternalKeys } from "@/lib/utils";
import { useCodeMirrorContext } from "./editor/codemirror-context";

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
  variableName,
}: {
  name: string;
  value: unknown;
  level?: number;
  path?: string;
  variableName: string;
}) {
  const [isExpanded, setIsExpanded] = useState(level < 2); // Auto-expand first 2 levels
  const { getActiveCodeMirror } = useCodeMirrorContext();
  const currentPath = path ? (name ? `${path}.${name}` : path) : name;
  const indent = level * 16;

  // Build the full key path for insertion
  const getKeyPath = (): string => {
    if (!currentPath) {
      return `$('${variableName}')`;
    }
    // Handle array indices - they should be part of the path directly
    if (currentPath.startsWith("[")) {
      return `$('${variableName}')${currentPath}`;
    }
    // Handle nested paths - need to properly handle array indices
    // Replace ".[" with "[" to fix array index syntax
    const normalizedPath = currentPath.replace(/\.\[/g, "[");
    return `$('${variableName}').${normalizedPath}`;
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const keyPath = getKeyPath();
    const codeMirror = getActiveCodeMirror();
    if (codeMirror) {
      codeMirror.insertText(keyPath);
      codeMirror.focus();
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    const keyPath = getKeyPath();
    e.dataTransfer.setData("text/plain", keyPath);
    e.dataTransfer.effectAllowed = "copy";
  };

  if (value === null || value === undefined) {
    return null;
  }

  if (Array.isArray(value)) {
    if (name) {
      const keyPath = getKeyPath();
      return (
        <div>
          <div
            className="flex items-center gap-1 rounded py-1 text-xs hover:bg-muted/50"
            style={{ paddingLeft: `${indent}px` }}
          >
            <button
              className="cursor-pointer rounded p-0.5 hover:bg-muted/70"
              onClick={() => setIsExpanded(!isExpanded)}
              type="button"
            >
              <ChevronRight
                className={cn(
                  "size-3 transition-transform",
                  isExpanded && "rotate-90"
                )}
              />
            </button>
            <button
              className="cursor-grab font-medium font-mono text-foreground hover:text-primary active:cursor-grabbing"
              draggable
              onClick={handleClick}
              onDragStart={handleDragStart}
              title={`Click or drag to insert: ${keyPath}`}
              type="button"
            >
              {name}
            </button>
            <span className="text-[10px] text-muted-foreground">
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
                variableName={variableName}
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
            variableName={variableName}
          />
        </div>
      );
    }
    return null;
  }

  if (typeof value === "object") {
    const entries = filterInternalKeys(value as Record<string, unknown>);
    if (name) {
      const keyPath = getKeyPath();
      return (
        <div>
          <div
            className="flex items-center gap-1 rounded py-1 text-xs hover:bg-muted/50"
            style={{ paddingLeft: `${indent}px` }}
          >
            <button
              className="cursor-pointer rounded p-0.5 hover:bg-muted/70"
              onClick={() => setIsExpanded(!isExpanded)}
              type="button"
            >
              <ChevronRight
                className={cn(
                  "size-3 transition-transform",
                  isExpanded && "rotate-90"
                )}
              />
            </button>
            <button
              className="cursor-grab font-medium font-mono text-foreground hover:text-primary active:cursor-grabbing"
              draggable
              onClick={handleClick}
              onDragStart={handleDragStart}
              title={`Click or drag to insert: ${keyPath}`}
              type="button"
            >
              {name}
            </button>
            {entries.length > 0 && (
              <span className="text-[10px] text-muted-foreground">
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
                  variableName={variableName}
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
            variableName={variableName}
          />
        ))}
      </div>
    );
  }

  // Primitive values - show the key with type hint, make it draggable and clickable
  if (name) {
    const keyPath = getKeyPath();
    return (
      <div
        className="flex items-center gap-1 py-1 text-xs"
        style={{ paddingLeft: `${indent}px` }}
      >
        <button
          className="cursor-grab font-medium font-mono text-foreground hover:text-primary active:cursor-grabbing"
          draggable
          onClick={handleClick}
          onDragStart={handleDragStart}
          title={`Click or drag to insert: ${keyPath}`}
          type="button"
        >
          {name}
        </button>
        <span className="text-[10px] text-muted-foreground">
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
  const { getActiveCodeMirror } = useCodeMirrorContext();
  const availableVariables = getAvailableVariables(currentNodeId, nodes, edges);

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
        <div className="mb-2 font-semibold text-muted-foreground text-xs">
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
      <div className="mb-3 font-semibold text-muted-foreground text-xs">
        Available Keys
      </div>
      <div className="flex-1 space-y-3 overflow-auto">
        {availableVariables.map((variable) => {
          const value = contextKeys.get(variable.name);
          return (
            <div className="space-y-1" key={variable.name}>
              <div className="flex items-center gap-2">
                <button
                  className="cursor-grab font-mono font-semibold text-foreground text-xs hover:text-primary active:cursor-grabbing"
                  draggable
                  onClick={(e) => {
                    e.stopPropagation();
                    const codeMirror = getActiveCodeMirror();
                    if (codeMirror) {
                      codeMirror.insertText(`$('${variable.name}')`);
                      codeMirror.focus();
                    }
                  }}
                  onDragStart={(e) => {
                    e.dataTransfer.setData(
                      "text/plain",
                      `$('${variable.name}')`
                    );
                    e.dataTransfer.effectAllowed = "copy";
                  }}
                  title={`Click or drag to insert: $('${variable.name}')`}
                  type="button"
                >
                  {`$('${variable.name}')`}
                </button>
                <span className="text-[10px] text-muted-foreground">
                  from {variable.nodeLabel}
                </span>
              </div>
              {value !== undefined ? (
                <div className="rounded border border-border bg-muted/30 p-2">
                  <KeysTreeItem
                    name=""
                    value={value}
                    variableName={variable.name}
                  />
                </div>
              ) : (
                <div className="text-[10px] text-muted-foreground italic">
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
