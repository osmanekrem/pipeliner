import { useEffect, useState } from "react";
import { executionContextStore } from "@/features/pipelines/lib/execution-context-store";
import { getAvailableVariables } from "@/features/pipelines/lib/utils/get-available-variables";
import { useCodeMirrorContext } from "../editor/codemirror-context";
import { KeysTreeItem } from "./keys-tree-item";
import type { AvailableKeysPanelProps } from "./types";

function mapsEqual(a: Map<string, unknown>, b: Map<string, unknown>) {
  if (a === b) {
    return true;
  }
  if (a.size !== b.size) {
    return false;
  }
  for (const [k, v] of a) {
    if (b.get(k) !== v) {
      return false;
    }
  }
  return true;
}

export function AvailableKeysPanel({
  currentNodeId,
  nodes,
  edges,
  executionContext,
}: AvailableKeysPanelProps) {
  const { getActiveCodeMirror } = useCodeMirrorContext();
  const availableVariables = getAvailableVariables(currentNodeId, nodes, edges);

  // Subscribe to the shared execution context store so values appear as soon
  // as upstream node subscriptions receive data. Use local state and a
  // guarded updater to avoid repeated setState calls that can cause render
  // loops in edge cases.
  const [contexts, setContexts] = useState(() =>
    executionContextStore.getAll()
  );

  useEffect(() => {
    let mounted = true;
    const update = () => {
      if (!mounted) {
        return;
      }
      const next = executionContextStore.getAll();
      setContexts((prev) => (mapsEqual(prev, next) ? prev : next));
    };
    const unsub = executionContextStore.subscribe(update);
    // Also do an initial guarded update in case store changed between render and effect
    update();
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const contextKeys = new Map<string, unknown>();

  for (const variable of availableVariables) {
    // Prefer the value from the shared store for the variable's nodeId.
    const nodeCtx = contexts.get(variable.nodeId) ?? executionContext;
    const value = nodeCtx
      ? (nodeCtx as Record<string, unknown>)[variable.name]
      : undefined;
    if (value !== undefined) {
      contextKeys.set(variable.name, value);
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
              {value === undefined ? (
                <div className="text-[10px] text-muted-foreground italic">
                  (no execution data yet)
                </div>
              ) : (
                <div className="rounded border border-border bg-muted/30 p-2">
                  <KeysTreeItem
                    name=""
                    value={value}
                    variableName={variable.name}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
