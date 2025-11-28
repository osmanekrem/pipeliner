import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { credentialRepository, db } from "@osman-boru/db";
import { compileTemplate } from "@osman-boru/template";
import type { GeminiNodeData } from "@osman-boru/validation";
import { generateText } from "ai";
import { NonRetriableError } from "inngest";
import { geminiChannel } from "../channels";
import type { NodeExecutor } from "../types";

type GeminiData = GeminiNodeData & {
  variableName?: string;
};

export const geminiExecutor: NodeExecutor<GeminiData> = async ({
  data,
  nodeId,
  context,
  step,
  publish,
}) => {
  await publish(
    geminiChannel().status({
      nodeId,
      status: "loading",
      executionContext: context,
    })
  );

  if (!data.variableName) {
    const errorMessage = "Gemini: Variable name is not configured";
    await publish(
      geminiChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  if (!data.userPrompt) {
    const errorMessage = "Gemini: User prompt is not configured";
    await publish(
      geminiChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  if (!data.credentialId) {
    const errorMessage = "Gemini: Credential is not configured";
    await publish(
      geminiChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  const credential = await step.run("get-credential", async () => {
    const credentialRepo = credentialRepository(db);
    const result = await credentialRepo.findById({ id: data.credentialId });
    return result?.value;
  });

  if (!credential) {
    const errorMessage = "Gemini: Credential is not found";
    await publish(
      geminiChannel().status({
        nodeId,
        status: "error",
        executionContext: context,
        message: errorMessage,
      })
    );
    throw new NonRetriableError(errorMessage);
  }

  const systemPrompt = compileTemplate(data.systemPrompt, context);
  const userPrompt = compileTemplate(data.userPrompt, context);

  const google = createGoogleGenerativeAI({
    apiKey: credential,
  });

  try {
    const { steps } = await step.ai.wrap("gemini-generate-text", generateText, {
      model: google(data.model),
      system: systemPrompt,
      prompt: userPrompt,
      experimental_telemetry: {
        isEnabled: true,
        recordInputs: true,
        recordOutputs: true,
      },
    });

    const text =
      steps[0]?.content[0]?.type === "text" ? steps[0].content[0].text : "";

    const result = {
      ...context,
      [data.variableName]: {
        aiResponse: text,
      },
    };

    await publish(
      geminiChannel().status({
        nodeId,
        status: "success",
        executionContext: result,
        message: text,
      })
    );

    return result;
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? `Gemini: ${error.message}`
        : "Gemini: Failed to execute";
    await publish(
      geminiChannel().status({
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
