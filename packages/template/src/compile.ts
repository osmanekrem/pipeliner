import type { PipelineContext } from "./types";

/**
 * Navigate through object path and return the final value
 */
function navigatePath(obj: unknown, path: string): unknown {
  if (!path) {
    return obj;
  }

  const parts = path.split(".");
  let current: unknown = obj;

  for (const part of parts) {
    if (current === null || current === undefined) {
      return null;
    }

    let value: unknown;
    if (typeof current === "object" || typeof current === "function") {
      value = (current as Record<string, unknown>)[part];
    } else {
      const primitiveObj = new Object(current);
      value = (primitiveObj as Record<string, unknown>)[part];
    }

    if (typeof value === "function") {
      current = value.call(current);
    } else {
      current = value;
    }
  }

  return current;
}

/**
 * Get the previous node's variable name from context using execution order
 * Falls back to last key if execution order metadata is not available
 */
function getLastContextKey(context: PipelineContext): string | null {
  // Try to use execution order metadata if available
  const executionOrder = context.__executionOrder;
  const currentVariableName = context.__currentNodeVariableName;

  if (Array.isArray(executionOrder) && executionOrder.length > 0) {
    // If we have current node variable name, find the previous one in execution order
    if (typeof currentVariableName === "string") {
      const currentIndex = executionOrder.indexOf(currentVariableName);
      if (currentIndex > 0) {
        // Return the variable name that comes before current in execution order
        return executionOrder[currentIndex - 1] ?? null;
      }
      // If current is first or not found, return the last item in execution order
      return executionOrder.at(-1) ?? null;
    }
    // If no current node, return the last item in execution order
    return executionOrder.at(-1) ?? null;
  }

  // Fallback to old behavior: get the last key (excluding metadata and $json)
  const keys = Object.keys(context).filter(
    (key) => key !== "$json" && !key.startsWith("__")
  );
  if (keys.length === 0) {
    return null;
  }
  return keys.at(-1) ?? null;
}

/**
 * JavaScript context builder - mevcut özel tanımlamaları JavaScript context'ine inject eder
 */
function buildJavaScriptContext(
  context: PipelineContext
): Record<string, unknown> {
  const lastKey = getLastContextKey(context);
  const jsonValue = lastKey && lastKey in context ? context[lastKey] : null;

  // Helper fonksiyonlarını JavaScript context'ine ekle
  const jsContext: Record<string, unknown> = {
    ...context,
    $json: jsonValue,
  };

  // $('nodeName') helper'ını ekle
  jsContext.$ = (nodeName: string, path?: string) => {
    if (!(nodeName in context)) {
      return null;
    }
    const value = context[nodeName];
    if (path && typeof path === "string") {
      return navigatePath(value, path);
    }
    return value;
  };

  // $now helper'ını ekle - direkt Date objesi döndürür
  jsContext.$now = new Date();

  // $if helper'ını ekle
  jsContext.$if = (
    condition: unknown,
    trueValue: unknown,
    falseValue: unknown
  ) => (condition ? trueValue : falseValue);

  // $ifEmpty helper'ını ekle
  jsContext.$ifEmpty = (value: unknown, defaultValue: unknown) =>
    value ?? defaultValue;

  // $jsonstr helper'ını ekle
  jsContext.$jsonstr = (value: unknown) => JSON.stringify(value, null, 2);

  return jsContext;
}

/**
 * JavaScript expression'ını güvenli bir şekilde derle ve çalıştır
 */
function evaluateJavaScriptExpression(
  expression: string,
  context: PipelineContext
): unknown {
  try {
    const jsContext = buildJavaScriptContext(context);

    // Context key'lerini destructure edip, expression'ı bu key'ler üzerinden değerlendir
    // $now, $json gibi özel karakterli key'ler JavaScript'te geçerli identifier'lar
    const contextKeys = Object.keys(jsContext);

    // Destructure syntax ile context key'lerini parametre olarak geç
    // Bu sayede $now, $json gibi değerlere direkt erişim sağlanır
    const destructureParams = `{ ${contextKeys.join(", ")} }`;
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const func = new Function(
      "context",
      `const ${destructureParams} = context; return (${expression});`
    );

    return func(jsContext);
  } catch (error) {
    throw new Error(
      `JavaScript evaluation failed: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Convert result to string safely
 */
function resultToString(result: unknown): string {
  if (result === null || result === undefined) {
    return "";
  }
  // String değerler zaten string, olduğu gibi döndür (tırnak işaretleri ekleme)
  if (typeof result === "string") {
    return result;
  }
  // Number ve boolean değerleri string'e çevir
  if (typeof result === "number" || typeof result === "boolean") {
    return String(result);
  }
  // Object'ler için JSON.stringify kullan
  if (typeof result === "object") {
    try {
      return JSON.stringify(result);
    } catch {
      // Fallback to default string representation if JSON.stringify fails
      // biome-ignore lint/suspicious/noExplicitAny: Need to handle any object type
      return String(result as any);
    }
  }
  // Diğer tipler için String() kullan
  return String(result);
}

/**
 * Template içindeki {{}} bloklarını JavaScript olarak derle
 */
function compileJavaScriptTemplate(
  template: string,
  context: PipelineContext
): string {
  // Tüm {{...}} bloklarını bul ve JavaScript olarak derle
  const expressionRegex = /\{\{([\s\S]*?)\}\}/g;
  // biome-ignore lint/style/useReplaceAll: Need regex with global flag for replacement
  return template.replace(expressionRegex, (_match, expression: string) => {
    const trimmedExpression = expression.trim();
    if (!trimmedExpression) {
      return "";
    }

    try {
      const result = evaluateJavaScriptExpression(trimmedExpression, context);
      return resultToString(result);
    } catch (error) {
      throw new Error(
        `Error in expression "${trimmedExpression}": ${error instanceof Error ? error.message : String(error)}`
      );
    }
  });
}

/**
 * Compile and execute a template with pipeline context
 * Uses JavaScript evaluation for {{}} blocks instead of Handlebars
 */
export function compileTemplate(
  template: string,
  context: PipelineContext
): string {
  try {
    // JavaScript derleme kullan (mevcut özel tanımlamalar JavaScript context'ine inject edildi)
    return compileJavaScriptTemplate(template, context);
  } catch (error) {
    throw new Error(
      `Template compilation failed: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Create a compiled template function (for reuse)
 * Uses JavaScript evaluation for {{}} blocks instead of Handlebars
 */
export function createTemplateCompiler(
  template: string
): (context: PipelineContext) => string {
  // JavaScript derleme kullan (mevcut özel tanımlamalar JavaScript context'ine inject edildi)
  return (context: PipelineContext) =>
    compileJavaScriptTemplate(template, context);
}
