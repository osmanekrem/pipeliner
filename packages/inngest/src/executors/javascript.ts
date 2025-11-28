import type { JavascriptNodeData } from "@osman-boru/validation";
import { NonRetriableError } from "inngest";
import { javascriptChannel } from "../channels";
import type { NodeExecutor } from "../types";

type JavascriptData = JavascriptNodeData & {
  variableName: string;
};

/**
 * Get the last context key (previous node's variable name)
 */
function getLastContextKey(context: Record<string, unknown>): string | null {
  const executionOrder = context.__executionOrder;
  if (Array.isArray(executionOrder) && executionOrder.length > 0) {
    return executionOrder.at(-1) ?? null;
  }
  const keys = Object.keys(context).filter(
    (key) => key !== "$json" && !key.startsWith("__")
  );
  if (keys.length === 0) {
    return null;
  }
  return keys.at(-1) ?? null;
}

/**
 * Build input object from context
 * - input.json: previous node's output
 * - input.<variableName>: access any variable from context
 */
function buildInputObject(
  context: Record<string, unknown>
): Record<string, unknown> {
  const input: Record<string, unknown> = {};

  // Get previous node's output for input.json
  const lastKey = getLastContextKey(context);
  if (lastKey && lastKey in context) {
    input.json = context[lastKey];
  }

  // Add all context variables to input (except metadata)
  for (const [key, value] of Object.entries(context)) {
    if (!key.startsWith("__") && key !== "$json") {
      input[key] = value;
    }
  }

  return input;
}

export const javascriptExecutor: NodeExecutor<JavascriptData> = async ({
  data,
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(
    javascriptChannel().status({
      nodeId,
      status: "loading",
      executionContext: context,
    })
  );

  if (!data.code) {
    const errorMessage = "JavaScript: Code is required";
    await publish(
      javascriptChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  if (!data.variableName) {
    const errorMessage = "JavaScript: Variable name is not configured";
    await publish(
      javascriptChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  try {
    const result = await step.run("javascript-execute", async () => {
      const input = buildInputObject(context);

      const userCode = data.code.trim();

      const wrappedCode = userCode.includes("return")
        ? userCode
        : `return ${userCode}`;

      const func = new Function("input", wrappedCode);

      const executionResult = func(input);

      const finalResult =
        executionResult instanceof Promise
          ? await executionResult
          : executionResult;

      const responsePayload = {
        result: finalResult,
      };

      return {
        ...context,
        [data.variableName]: responsePayload,
      };
    });

    await publish(
      javascriptChannel().status({
        nodeId,
        status: "success",
        executionContext: result,
        message: "JavaScript executed successfully",
      })
    );

    return result;
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? `JavaScript: ${error.message}`
        : "JavaScript: Failed to execute";
    await publish(
      javascriptChannel().status({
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
