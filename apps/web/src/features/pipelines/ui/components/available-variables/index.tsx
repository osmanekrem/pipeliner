import { cn } from "@/lib/utils";
import { ContextTreeView } from "../context-tree";
import type { AvailableVariablesProps } from "./types";
import { mergeVariables } from "./utils";
import { VariableBadge } from "./variable-badge";

export function AvailableVariables({
  variables,
  executionContext,
  className,
}: AvailableVariablesProps) {
  const allVariables = mergeVariables(variables, executionContext);

  if (allVariables.size === 0) {
    return null;
  }

  const variablesWithContext = Array.from(allVariables.entries()).filter(
    ([, info]) => info.source === "execution" && info.value !== undefined
  );

  return (
    <div className={cn("space-y-3", className)}>
      <div className="font-medium text-muted-foreground text-xs">
        Available Variables
      </div>

      <div className="flex flex-wrap gap-2">
        {Array.from(allVariables.entries()).map(([name, info]) => (
          <VariableBadge info={info} key={name} name={name} />
        ))}
      </div>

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
