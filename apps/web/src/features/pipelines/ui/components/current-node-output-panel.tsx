import { useState } from "react";
import { cn } from "@/lib/utils";
import { ContextTreeView } from "./context-tree";

type CurrentNodeOutputPanelProps = {
  variableName: string;
  executionContext?: Record<string, unknown>;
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
        <div className="text-muted-foreground mb-2 text-xs font-semibold">
          Node Output
        </div>
        <div className="text-muted-foreground text-xs">
          Configure a variable name to see output structure
        </div>
      </div>
    );
  }

  const hasOutput = executionContext && variableName in executionContext;
  const outputValue = hasOutput ? executionContext[variableName] : undefined;

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-muted-foreground text-xs font-semibold">
          Node Output
        </div>
        {hasOutput && (
          <div className="flex gap-1 rounded-md border border-border bg-muted/50 p-0.5">
            <button
              className={cn(
                "rounded px-2 py-0.5 text-[10px] font-medium transition-colors",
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
                "rounded px-2 py-0.5 text-[10px] font-medium transition-colors",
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
            <div className="bg-muted/30 border-border rounded border p-4">
              <pre className="text-foreground overflow-auto text-xs font-mono">
                {JSON.stringify(outputValue, null, 2)}
              </pre>
            </div>
          )
        ) : (
          <div className="bg-muted/30 border-border rounded border p-4">
            <div className="text-muted-foreground text-xs">
              <div className="mb-2">
                Output will be available as:{" "}
                <code className="text-foreground font-mono">
                  {`{{${variableName}}}`}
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

