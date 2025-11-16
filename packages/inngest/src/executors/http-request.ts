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
    await publish(
      httpRequestChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
      })
    );
    throw new NonRetriableError("HTTP Request: Endpoint is required");
  }

  if (!data.variableName) {
    await publish(
      httpRequestChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
      })
    );
    throw new NonRetriableError(
      "HTTP Request: Variable name is not configured"
    );
  }

  if (!data.method) {
    await publish(
      httpRequestChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
      })
    );
    throw new NonRetriableError("HTTP Request: Method is not configured");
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
      await publish(
        httpRequestChannel().status({
          nodeId,
          status: "error",
          executionContext: context,
        })
      );
      throw new NonRetriableError("HTTP Request: Failed to execute", {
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
