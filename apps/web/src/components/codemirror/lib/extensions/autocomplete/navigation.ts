import { templateHelpersConfig } from "@osman-boru/template";
import { getPublicKeys } from "@/lib/utils";
import type { EvaluationContext } from "../../../types";
import {
  parseDollarFunctionCall,
  parseDollarFunctionFormat,
  parseDollarVariableFormat,
} from "./parsing";

export function navigateObjectPath(
  rootObj: unknown,
  pathAfterRoot: string
): unknown | null {
  if (!pathAfterRoot) {
    return rootObj;
  }

  let current: unknown = rootObj;
  const pathParts = pathAfterRoot.split(".");

  for (const key of pathParts) {
    if (
      current === null ||
      current === undefined ||
      typeof current !== "object"
    ) {
      return null;
    }
    current = (current as Record<string, unknown>)[key];
  }

  return current;
}

export function getHelperReturnValue(helperName: string): unknown | null {
  const helper = templateHelpersConfig.find((h) => h.name === helperName);
  if (!helper) {
    return null;
  }

  try {
    const mockContext: Record<string, unknown> = {};
    const result = helper.handler.call(mockContext);
    return result;
  } catch {
    return null;
  }
}

export function getLastContextKey(context: EvaluationContext): string | null {
  const executionOrder = (context as Record<string, unknown>).__executionOrder;
  const currentVariableName = (context as Record<string, unknown>)
    .__currentNodeVariableName;

  if (Array.isArray(executionOrder) && executionOrder.length > 0) {
    if (typeof currentVariableName === "string") {
      const currentIndex = executionOrder.indexOf(currentVariableName);
      if (currentIndex > 0) {
        return executionOrder[currentIndex - 1] ?? null;
      }
      return executionOrder.at(-1) ?? null;
    }
    return executionOrder.at(-1) ?? null;
  }

  const keys = getPublicKeys(context).filter((key) => key !== "$json");
  if (keys.length === 0) {
    return null;
  }
  return keys.at(-1) ?? null;
}

export function handleJsonFormat(
  word: string,
  context: EvaluationContext
): { obj: unknown; remainingPath: string } | null {
  const lastKey = getLastContextKey(context);
  if (!lastKey) {
    return null;
  }
  if (!(lastKey in context)) {
    return null;
  }
  const rootObj = context[lastKey];
  const pathAfterRoot = word.startsWith("$json.")
    ? word.slice("$json.".length)
    : "";
  const obj = navigateObjectPath(rootObj, pathAfterRoot);
  if (obj === null) {
    return null;
  }
  return { obj, remainingPath: "" };
}

export function getCurrentObject(
  word: string,
  context: EvaluationContext
): { obj: unknown; remainingPath: string } | null {
  if (!word) {
    return null;
  }
  if (!word.startsWith("$")) {
    return null;
  }

  const dollarFuncCallResult = parseDollarFunctionCall(word);
  if (dollarFuncCallResult) {
    const { helperName, pathAfterCall } = dollarFuncCallResult;
    const returnValue = getHelperReturnValue(helperName);
    if (returnValue === null) {
      return null;
    }
    const obj = navigateObjectPath(returnValue, pathAfterCall);
    if (obj === null) {
      return null;
    }
    return { obj, remainingPath: "" };
  }

  const dollarFunctionResult = parseDollarFunctionFormat(word);
  if (dollarFunctionResult) {
    const { contextKey: funcContextKey, pathAfterRoot: funcPath } =
      dollarFunctionResult;
    if (!(funcContextKey in context)) {
      return null;
    }
    const rootObj = context[funcContextKey];
    const obj = navigateObjectPath(rootObj, funcPath);
    if (obj === null) {
      return null;
    }
    return { obj, remainingPath: "" };
  }

  if (word === "$json" || word.startsWith("$json.")) {
    return handleJsonFormat(word, context);
  }

  const dollarVariableResult = parseDollarVariableFormat(word, context);
  if (!dollarVariableResult) {
    return null;
  }

  const { contextKey: varContextKey, pathAfterRoot: varPath } =
    dollarVariableResult;
  if (!(varContextKey in context)) {
    return null;
  }

  const rootObj = context[varContextKey];
  const obj = navigateObjectPath(rootObj, varPath);
  if (obj === null) {
    return null;
  }
  return { obj, remainingPath: "" };
}
