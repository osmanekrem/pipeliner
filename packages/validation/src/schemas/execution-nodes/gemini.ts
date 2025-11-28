import { z } from "zod";
import { GEMINI_MODELS } from "../../constants";

export const geminiModel = z.enum([...GEMINI_MODELS], {
  message: "Invalid model",
});
export type GeminiModel = z.infer<typeof geminiModel>;

export const geminiNodeDataSchema = z.object({
  systemPrompt: z.string(),
  userPrompt: z.string().min(1, "User prompt is required"),
  model: geminiModel,
  credentialId: z.string().min(1, "Credential is required"),
});

export type GeminiNodeData = z.infer<typeof geminiNodeDataSchema>;
