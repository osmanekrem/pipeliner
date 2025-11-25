import { cn, isInternalKey } from "@/lib/utils";
import { ContextTreeView } from "./context-tree";

type AvailableVariable = {
  name: string;
  nodeId: string;
  nodeType: string;
  nodeLabel: string;
};

type AvailableVariablesProps = {
  variables: AvailableVariable[];
  executionContext?: Record<string, unknown>;
  className?: string;
};

export function AvailableVariables({
  variables,
  executionContext,
  className,
}: AvailableVariablesProps) {
  // Merge variables from pipeline structure with execution context
  const allVariables = new Map<
    string,
    { source: "pipeline" | "execution"; value?: unknown }
  >();

  // Add variables from pipeline structure
  for (const variable of variables) {
    allVariables.set(variable.name, { source: "pipeline" });
  }

  // Add variables from execution context (if available)
  // Filter out internal keys (starting with __)
  if (executionContext) {
    for (const [key, value] of Object.entries(executionContext)) {
      // Skip internal keys
      if (isInternalKey(key)) {
        continue;
      }
      if (allVariables.has(key)) {
        // Update existing variable with execution context value
        const existing = allVariables.get(key);
        if (existing) {
          existing.value = value;
        }
      } else {
        allVariables.set(key, { source: "execution", value });
      }
    }
  }

  if (allVariables.size === 0) {
    return null;
  }

  // Separate variables with execution context values for tree display
  const variablesWithContext = Array.from(allVariables.entries()).filter(
    ([, info]) => info.source === "execution" && info.value !== undefined
  );

  return (
    <div className={cn("space-y-3", className)}>
      <div className="font-medium text-muted-foreground text-xs">
        Available Variables
      </div>

      {/* Show variable badges */}
      <div className="flex flex-wrap gap-2">
        {Array.from(allVariables.entries()).map(([name, info]) => (
          <div
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted px-2 py-1 text-xs"
            key={name}
          >
            <code className="font-medium font-mono text-foreground">
              {`{{${name}}}`}
            </code>
            {info.source === "execution" && info.value !== undefined && (
              <span className="text-[10px] text-muted-foreground">
                (
                {typeof info.value === "object" && info.value !== null
                  ? Array.isArray(info.value)
                    ? `Array(${info.value.length})`
                    : `Object(${Object.keys(info.value).length})`
                  : typeof info.value}
                )
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Show tree structure for variables with execution context */}
      {executionContext && variablesWithContext.length > 0 && (
        <div className="space-y-2">
          <div className="font-medium text-muted-foreground text-xs">
            Variable Structures
          </div>
          {variablesWithContext.map(([name]) => (
            <ContextTreeView
              context={executionContext}
              key={name}
              variableName={name}
            />
          ))}
        </div>
      )}

      <div className="text-[10px] text-muted-foreground">
        Use {"{{variableName}}"} for simple values or {"{{json variableName}}"}{" "}
        to stringify objects
      </div>
    </div>
  );
}
