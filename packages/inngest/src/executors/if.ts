import { compileTemplate } from "@osman-boru/template";
import {
  type Condition,
  type ConditionGroup,
  type ConditionOperator,
  type IfNodeData,
  operatorNeedsRightValue,
} from "@osman-boru/validation";
import { NonRetriableError } from "inngest";
import { ifChannel } from "../channels";
import type { NodeExecutor, PipelineContext } from "../types";

type IfData = IfNodeData & {
  variableName: string;
};

type IfResultPayload = {
  result: boolean;
  branch: "true" | "false";
  evaluatedConditions: Array<{
    id: string;
    result: boolean;
  }>;
};

/**
 * Evaluate a computed value (template expression like "{{$json.status}}")
 * Returns the actual value from context
 */
function evaluateComputedValue(
  value: string,
  context: PipelineContext
): unknown {
  if (!value) {
    return null;
  }

  // If value contains template expression {{...}}, compile it
  if (value.includes("{{") && value.includes("}}")) {
    const compiled = compileTemplate(value, context);
    // Try to parse as JSON to get the actual type
    try {
      return JSON.parse(compiled);
    } catch {
      return compiled;
    }
  }

  // Return the raw value
  return value;
}

/**
 * Check if a value is empty
 */
function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }
  if (typeof value === "string") {
    return value.trim() === "";
  }
  if (Array.isArray(value)) {
    return value.length === 0;
  }
  if (typeof value === "object") {
    return Object.keys(value).length === 0;
  }
  return false;
}

/**
 * Evaluate string-based operators
 */
function evaluateStringOperator(
  operator: string,
  leftValue: unknown,
  rightValue: unknown
): boolean | null {
  if (typeof leftValue !== "string" || typeof rightValue !== "string") {
    // Types do not match the expected string type; indicate inability to
    // evaluate so callers can fall back or fail accordingly.
    return null;
  }

  switch (operator) {
    case "contains":
      return leftValue.includes(rightValue);
    case "not_contains":
      return !leftValue.includes(rightValue);
    case "starts_with":
      return leftValue.startsWith(rightValue);
    case "ends_with":
      return leftValue.endsWith(rightValue);
    case "matches_regex":
      try {
        const regex = new RegExp(rightValue);
        return regex.test(leftValue);
      } catch {
        return false;
      }
    default:
      return null;
  }
}

/**
 * Evaluate number-based operators
 */
function evaluateNumberOperator(
  operator: string,
  leftValue: unknown,
  rightValue: unknown
): boolean | null {
  switch (operator) {
    case "greater_than":
      return Number(leftValue) > Number(rightValue);
    case "greater_than_or_equals":
      return Number(leftValue) >= Number(rightValue);
    case "less_than":
      return Number(leftValue) < Number(rightValue);
    case "less_than_or_equals":
      return Number(leftValue) <= Number(rightValue);
    case "is_between": {
      if (typeof rightValue !== "string") {
        return false;
      }
      const parts = rightValue.split(",").map(Number);
      const min = parts[0] ?? 0;
      const max = parts[1] ?? 0;
      const numValue = Number(leftValue);
      return numValue >= min && numValue <= max;
    }
    default:
      return null;
  }
}

/**
 * Evaluate boolean, null, existence, and empty operators
 */
function evaluateMiscOperator(
  operator: string,
  leftValue: unknown
): boolean | null {
  switch (operator) {
    case "is_true":
      return leftValue === true || leftValue === "true";
    case "is_false":
      return leftValue === false || leftValue === "false";
    case "is_null":
      return leftValue === null;
    case "is_not_null":
      return leftValue !== null;
    case "exists":
      return leftValue !== undefined && leftValue !== null;
    case "not_exists":
      return leftValue === undefined || leftValue === null;
    case "is_empty":
      return isEmpty(leftValue);
    case "is_not_empty":
      return !isEmpty(leftValue);
    default:
      return null;
  }
}

/**
 * Deep equality for array contains checks
 */
function deepEqual(a: unknown, b: unknown): boolean {
  try {
    if (a === b) {
      return true;
    }

    if (
      typeof a === "object" &&
      typeof b === "object" &&
      a !== null &&
      b !== null
    ) {
      // Fallback to JSON stringification for a simple deep-equality check
      return JSON.stringify(a) === JSON.stringify(b);
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Evaluate array-specific operators (contains, length checks)
 */
function evaluateArrayOperator(
  operator: string,
  leftValue: unknown,
  rightValue: unknown
): boolean | null {
  // contains / not_contains
  function evaluateArrayContains(): boolean | null {
    if (!Array.isArray(leftValue)) {
      // Left value is not an array; cannot evaluate array contains
      return null as unknown as boolean;
    }

    const found = (leftValue as unknown[]).some((el) =>
      deepEqual(el, rightValue)
    );

    // Array contains evaluation

    if (operator === "contains") {
      return found;
    }

    return !found;
  }

  // length operations
  function evaluateArrayLength(): boolean | null {
    if (!Array.isArray(leftValue)) {
      // Cannot evaluate length operations on non-array
      return null as unknown as boolean;
    }

    const len = (leftValue as unknown[]).length;

    switch (operator) {
      case "length_equals":
        return len === Number(rightValue);
      case "length_not_equals":
        return len !== Number(rightValue);
      case "length_greater_than":
        return len > Number(rightValue);
      case "length_greater_than_or_equals":
        return len >= Number(rightValue);
      case "length_less_than":
        return len < Number(rightValue);
      case "length_less_than_or_equals":
        return len <= Number(rightValue);
      case "length_is_between": {
        if (typeof rightValue !== "string") {
          return false;
        }

        const parts = rightValue.split(",").map(Number);
        const min = parts[0] ?? 0;
        const max = parts[1] ?? 0;

        return len >= min && len <= max;
      }
      default:
        return false;
    }
  }

  if (operator === "contains" || operator === "not_contains") {
    return evaluateArrayContains();
  }

  if (operator.startsWith("length_")) {
    return evaluateArrayLength();
  }

  return null;
}

/**
 * Evaluate a single condition
 */
function evaluateCondition(
  condition: Condition,
  context: PipelineContext
): boolean {
  const leftValue = evaluateComputedValue(condition.leftValue, context);
  const rightValue = operatorNeedsRightValue(condition.operator)
    ? evaluateComputedValue(condition.rightValue ?? "", context)
    : null;

  const operator = condition.operator as ConditionOperator;

  // Use the declared data type on the condition to decide which
  // evaluator to run. This avoids collisions when different data types
  // share operator names (e.g., "contains" for strings and arrays).
  const dataType = condition.dataType;

  // Equality operators. Handle some types specially (numbers, arrays/objects)
  if (operator === "equals") {
    if (dataType === "number") {
      return Number(leftValue) === Number(rightValue);
    }
    if (dataType === "array" || dataType === "object") {
      return deepEqual(leftValue, rightValue);
    }
    return leftValue === rightValue;
  }

  if (operator === "not_equals") {
    if (dataType === "number") {
      return Number(leftValue) !== Number(rightValue);
    }
    if (dataType === "array" || dataType === "object") {
      return !deepEqual(leftValue, rightValue);
    }
    return leftValue !== rightValue;
  }

  // Route to evaluator based on declared data type
  if (dataType === "string") {
    const stringResult = evaluateStringOperator(
      operator,
      leftValue,
      rightValue
    );
    return stringResult ?? false;
  }

  if (dataType === "number") {
    const numberResult = evaluateNumberOperator(
      operator,
      leftValue,
      rightValue
    );
    return numberResult ?? false;
  }

  if (dataType === "array") {
    const arrayResult = evaluateArrayOperator(operator, leftValue, rightValue);
    return arrayResult ?? false;
  }

  // boolean, null, object fall through to misc/boolean checks
  const miscResult = evaluateMiscOperator(operator, leftValue);
  return miscResult ?? false;
}

/**
 * Evaluate a condition group with logical operator
 */
function evaluateConditionGroup(
  group: ConditionGroup,
  context: PipelineContext
): boolean {
  const { conditions, logicalOperator } = group;

  if (conditions.length === 0) {
    return true;
  }

  if (logicalOperator === "and") {
    return conditions.every((condition) =>
      evaluateCondition(condition, context)
    );
  }
  // "or"
  return conditions.some((condition) => evaluateCondition(condition, context));
}

export const ifExecutor: NodeExecutor<IfData> = async ({
  data,
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(
    ifChannel().status({
      nodeId,
      status: "loading",
      executionContext: context,
    })
  );

  if (!data.conditionGroup?.conditions?.length) {
    const errorMessage = "IF: At least one condition is required";
    await publish(
      ifChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  if (!data.variableName) {
    const errorMessage = "IF: Variable name is not configured";
    await publish(
      ifChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  try {
    const result = await step.run("if-evaluate", () => {
      const conditionResult = evaluateConditionGroup(
        data.conditionGroup,
        context
      );

      const responsePayload: IfResultPayload = {
        result: conditionResult,
        branch: conditionResult ? "true" : "false",
        evaluatedConditions: data.conditionGroup.conditions.map(
          (condition) => ({
            id: condition.id,
            result: evaluateCondition(condition, context),
          })
        ),
      };

      return {
        ...context,
        [data.variableName]: responsePayload,
        // Store the branch result for topological sort to use
        __ifBranch: {
          nodeId,
          branch: conditionResult ? "true" : "false",
        },
      };
    });

    const resultPayload = result[data.variableName] as
      | IfResultPayload
      | undefined;
    const branchResult = resultPayload?.branch ?? "unknown";

    await publish(
      ifChannel().status({
        nodeId,
        status: "success",
        executionContext: result,
        message: `IF condition evaluated to: ${branchResult}`,
      })
    );

    return result;
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? `IF: ${error.message}`
        : "IF: Failed to evaluate condition";
    await publish(
      ifChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage, {
      cause: error,
    });
  }
};
