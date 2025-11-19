import { httpRequestChannel } from "@osman-boru/inngest-client";
import { compileTemplate } from "@osman-boru/template";
import { NonRetriableError } from "inngest";
import type { Options as KyOptions } from "ky";
import ky from "ky";
import type { NodeExecutor } from "../types";

type HttpRequestData = {
  endpoint: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: string;
  variableName: string;
};

export const httpRequestExecutor: NodeExecutor<HttpRequestData> = async ({
  data,
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(
    httpRequestChannel().status({
      nodeId,
      status: "loading",
      executionContext: context,
    })
  );

  if (!data.endpoint) {
    const errorMessage = "HTTP Request: Endpoint is required";
    await publish(
      httpRequestChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  if (!data.variableName) {
    const errorMessage = "HTTP Request: Variable name is not configured";
    await publish(
      httpRequestChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  if (!data.method) {
    const errorMessage = "HTTP Request: Method is not configured";
    await publish(
      httpRequestChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  const result = await step.run("http-request", async () => {
    try {
      const endpoint = compileTemplate(data.endpoint, context);
      const method = data.method;

      const options: KyOptions = {
        method,
      };

      if (["POST", "PUT", "PATCH"].includes(method)) {
        const body = compileTemplate(data.body ?? "{}", context);
        options.body = body;
        options.headers = {
          "Content-Type": "application/json",
        };
      }

      const response = await ky(endpoint, options);
      const contentType = response.headers.get("content-type");
      let responseData: unknown;
      if (contentType?.includes("application/json")) {
        responseData = await response.json();
      } else {
        responseData = await response.text();
      }

      const repsonsePayload = {
        httpResponse: {
          status: response.status,
          statusText: response.statusText,
          data: responseData,
        },
      };

      const compiledVariableName = compileTemplate(data.variableName, context);

      return {
        ...context,
        [compiledVariableName]: repsonsePayload,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? `HTTP Request: ${error.message}`
          : "HTTP Request: Failed to execute";
      await publish(
        httpRequestChannel().status({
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
  });

  await publish(
    httpRequestChannel().status({
      nodeId,
      status: "success",
      executionContext: result,
    })
  );

  return result;
};
