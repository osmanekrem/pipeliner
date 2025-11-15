import { ContextTreeView } from "./context-tree";

type CurrentNodeOutputPanelProps = {
  variableName: string;
  executionContext?: Record<string, unknown>;
};

export function CurrentNodeOutputPanel({
  variableName,
  executionContext,
}: CurrentNodeOutputPanelProps) {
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

  return (
    <div className="flex h-full flex-col">
      <div className="text-muted-foreground mb-3 text-xs font-semibold">
        Node Output
      </div>
      <div className="flex-1 overflow-auto">
        {hasOutput && executionContext ? (
          <ContextTreeView
            context={executionContext}
            variableName={variableName}
          />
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

