import { isInternalKey } from "@/lib/utils";
import type { AvailableVariable, VariableInfo } from "./types";

export function formatValueType(value: unknown): string {
  if (typeof value !== "object" || value === null) {
    return typeof value;
  }
  if (Array.isArray(value)) {
    return `Array(${value.length})`;
  }
  return `Object(${Object.keys(value).length})`;
}

export function mergeVariables(
  variables: AvailableVariable[],
  executionContext?: Record<string, unknown>
): Map<string, VariableInfo> {
  const allVariables = new Map<string, VariableInfo>();

  for (const variable of variables) {
    allVariables.set(variable.name, { source: "pipeline" });
  }

  if (!executionContext) {
    return allVariables;
  }

  for (const [key, value] of Object.entries(executionContext)) {
    if (isInternalKey(key)) {
      continue;
    }
    if (allVariables.has(key)) {
      const existing = allVariables.get(key);
      if (existing) {
        existing.value = value;
      }
    } else {
      allVariables.set(key, { source: "execution", value });
    }
  }

  return allVariables;
}
