import Handlebars from "handlebars";
import type { PipelineContext } from "./types";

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
 * Helper function to navigate through object path
 * Supports nested method calls (e.g., "getTime.toString")
 * Handles both objects and primitives (number, string, boolean)
 */
function navigatePath(obj: unknown, path: string): unknown {
  if (!path) {
    return obj;
  }

  const parts = path.split(".");
  let current: unknown = obj;

  for (const part of parts) {
    if (current === null || current === undefined) {
      return;
    }

    // Get the property/method
    // For primitives, we need to access the prototype methods
    let value: unknown;
    if (typeof current === "object" || typeof current === "function") {
      value = (current as Record<string, unknown>)[part];
    } else {
      // For primitives, access via Object constructor
      // JavaScript auto-boxes primitives when accessing methods
      const primitiveObj = new Object(current);
      value = (primitiveObj as Record<string, unknown>)[part];
    }

    // If it's a function, call it
    if (typeof value === "function") {
      current = value.call(current);
    } else {
      current = value;
    }
  }

  return current;
}

/**
 * Helper configuration type
 */
export type HelperConfig = {
  name: string;
  handler: (this: PipelineContext, ...args: unknown[]) => unknown;
  autocomplete?: {
    label: string;
    type: "variable" | "function" | "class";
    section: "metadata" | "earlier-nodes" | "fields" | "functions";
    info: string;
    doc?: string; // JSDoc formatında detaylı açıklama
  };
};

/**
 * Template helpers configuration
 * This config is used both for Handlebars registration and autocomplete suggestions
 */
export const templateHelpersConfig: HelperConfig[] = [
  {
    name: "$jsonstr",
    handler: (value: unknown) => {
      const stringified = JSON.stringify(value, null, 2);
      return new Handlebars.SafeString(stringified);
    },
    autocomplete: {
      label: "$jsonstr",
      type: "function",
      section: "functions",
      info: "JSON stringify with formatting",
      doc: "Converts a JavaScript value to a JSON string with pretty formatting (2-space indentation).\n\n**Parameters:**\n- `value` - `any`: The value to stringify\n\n**Returns:**\n- `string`: Formatted JSON string\n\n**Examples:**\n```\n{{ $jsonstr $json }}\n{{ $jsonstr $json.data }}\n```",
    },
  } as HelperConfig,
  {
    name: "$json",
    handler(this: PipelineContext, ...args: unknown[]) {
      const lastKey = getLastContextKey(this);
      if (!(lastKey && lastKey in this)) {
        return;
      }
      const value = this[lastKey];
      // If property is provided (e.g., $json.httpResponse), access it
      const property = args[0];
      if (property && typeof property === "string") {
        return navigatePath(value, property);
      }
      return value;
    },
    autocomplete: {
      label: "$json",
      type: "variable",
      section: "metadata",
      info: "Previous node's execution response object",
      doc: "Accesses the execution response from the previous node in the pipeline.\n\nThis is a special variable that automatically references the output of the last executed node. You can access nested properties and methods using `dot notation`.\n\n**Returns:**\n- `any`: The previous node's response object\n\n**Examples:**\n```\n{{ $json }}\n{{ $json.httpResponse }}\n{{ $json.data.user.name }}\n{{ $json.items.length }}\n```",
    },
  },
  {
    name: "$",
    handler(this: PipelineContext, ...args: unknown[]) {
      const nodeName = args[0];
      const path = args[1];

      if (!nodeName || typeof nodeName !== "string" || !(nodeName in this)) {
        return;
      }

      const value = this[nodeName];

      // If path is provided, navigate through it
      if (path && typeof path === "string") {
        return navigatePath(value, path);
      }

      return value;
    },
    // Autocomplete for $ is handled dynamically based on context
  },
  {
    name: "$now",
    handler(this: PipelineContext, ...args: unknown[]) {
      const date = new Date();
      // If property is provided (e.g., $now.toISOString or $now.getTime.toString), navigate through it
      const property = args[0];
      if (property && typeof property === "string") {
        return navigatePath(date, property);
      }
      return date;
    },
    autocomplete: {
      label: "$now",
      type: "function",
      section: "metadata",
      info: "Returns current timestamp",
      doc: "Returns the current date and time as a JavaScript `Date` object.\n\nYou can access Date methods and properties using `dot notation`. Methods are automatically called when accessed.\n\n**Returns:**\n- `Date`: Current date and time object\n\n**Examples:**\n```\n{{ $now }}\n{{ $now.toISOString }}\n{{ $now.getTime }}\n{{ $now.getFullYear }}\n```",
    },
  } as HelperConfig,
  {
    name: "$if",
    handler: (...args: unknown[]) => {
      const [condition, trueValue, falseValue] = args;
      return condition ? trueValue : falseValue;
    },
    autocomplete: {
      label: "$if",
      type: "function",
      section: "functions",
      info: "Ternary operator: $if(condition, trueValue, falseValue)",
      doc: "Conditional expression (ternary operator). Returns one value if the condition is truthy, otherwise returns another value.\n\n**Parameters:**\n- `condition` - `any`: The condition to evaluate (`truthy`/`falsy`)\n- `trueValue` - `any`: Value to return if condition is truthy\n- `falseValue` - `any`: Value to return if condition is falsy\n\n**Returns:**\n- `any`: Either `trueValue` or `falseValue` based on condition\n\n**Examples:**\n```\n{{ $if $json.status 'active' 'inactive' }}\n{{ $if $json.count 'has items' 'no items' }}\n{{ $if $json.isActive true false }}\n```",
    },
  } as HelperConfig,
  {
    name: "$ifEmpty",
    handler: (...args: unknown[]) => {
      const [value, defaultValue] = args;
      return value ?? defaultValue;
    },
    autocomplete: {
      label: "$ifEmpty",
      type: "function",
      section: "functions",
      info: "Returns default value if empty: $ifEmpty(value, defaultValue)",
      doc: "Returns a default value if the input value is `null` or `undefined`. Useful for providing fallback values.\n\n**Parameters:**\n- `value` - `any`: The value to check\n- `defaultValue` - `any`: The default value to return if value is `null` or `undefined`\n\n**Returns:**\n- `any`: The original value if not `null`/`undefined`, otherwise the default value\n\n**Examples:**\n```\n{{ $ifEmpty $json.name 'Unknown' }}\n{{ $ifEmpty $json.description '' }}\n{{ $ifEmpty $json.count 0 }}\n```",
    },
  } as HelperConfig,
];

/**
 * Register all helpers from config to Handlebars
 */
export function registerHandlebarsHelpersFromConfig(): void {
  for (const helper of templateHelpersConfig) {
    Handlebars.registerHelper(helper.name, helper.handler);
  }
}

/**
 * Get autocomplete suggestions for functions from config
 */
export function getFunctionCompletions(): Array<{
  label: string;
  type: "variable" | "function" | "class";
  section: "metadata" | "earlier-nodes" | "fields" | "functions";
  info: string;
  doc?: string;
}> {
  return templateHelpersConfig
    .filter((helper) => helper.autocomplete)
    .map((helper) => {
      if (!helper.autocomplete) {
        throw new Error(`Helper ${helper.name} has no autocomplete config`);
      }
      return helper.autocomplete;
    });
}
