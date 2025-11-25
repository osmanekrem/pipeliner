import { useState } from "react";
import { cn, jsonStringifyReplacer } from "@/lib/utils";
import { ContextTreeView } from "./context-tree";

type CurrentNodeOutputPanelProps = {
  readonly variableName: string;
  readonly executionContext?: Record<string, unknown>;
};

type ViewMode = "tree" | "json";

export function CurrentNodeOutputPanel({
  variableName,
  executionContext,
}: CurrentNodeOutputPanelProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("tree");

  if (!variableName) {
    return (
      <div className="flex h-full flex-col">
        <div className="mb-2 font-semibold text-muted-foreground text-xs">
          Node Output
        </div>
        <div className="rounded border border-border bg-muted/30 p-4">
          <div className="text-muted-foreground text-xs">
            This node does not produce output.
          </div>
        </div>
      </div>
    );
  }

  const hasOutput = executionContext && variableName in executionContext;
  const outputValue = hasOutput ? executionContext[variableName] : undefined;

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="font-semibold text-muted-foreground text-xs">
          Node Output
        </div>
        {hasOutput && (
          <div className="flex gap-1 rounded-md border border-border bg-muted/50 p-0.5">
            <button
              className={cn(
                "rounded px-2 py-0.5 font-medium text-[10px] transition-colors",
                viewMode === "tree"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setViewMode("tree")}
              type="button"
            >
              Tree
            </button>
            <button
              className={cn(
                "rounded px-2 py-0.5 font-medium text-[10px] transition-colors",
                viewMode === "json"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => setViewMode("json")}
              type="button"
            >
              JSON
            </button>
          </div>
        )}
      </div>
      <div className="flex-1 overflow-auto">
        {hasOutput && executionContext && outputValue !== undefined ? (
          viewMode === "tree" ? (
            <ContextTreeView
              context={executionContext}
              variableName={variableName}
            />
          ) : (
            <div className="rounded border border-border bg-muted/30 p-4">
              <pre className="overflow-auto font-mono text-foreground text-xs">
                {JSON.stringify(outputValue, jsonStringifyReplacer, 2)}
              </pre>
            </div>
          )
        ) : (
          <div className="rounded border border-border bg-muted/30 p-4">
            <div className="text-muted-foreground text-xs">
              <div className="mb-2">
                Output will be available as:{" "}
                <code className="font-mono text-foreground">
                  {`${variableName}`}
                </code>
              </div>
              <div className="text-[10px]">
                Run the pipeline to see the actual output structure
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
