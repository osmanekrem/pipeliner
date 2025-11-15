import { z } from "zod";

export const httpRequestNodeDataSchema = z.object({
  variableName: z
    .string()
    .min(1, "Variable name is required")
    .regex(
      /^[a-zA-Z_$][a-zA-Z0-9_$]*$/,
      "Variable name must start with a letter and contain only letters, numbers and underscores"
    ),
  endpoint: z.url("Endpoint must be a valid URL"),
  method: z.enum(["GET", "POST", "PUT", "DELETE", "PATCH"], {
    message: "Invalid method",
  }),
  body: z.string(),
});

export type HttpRequestNodeData = z.infer<typeof httpRequestNodeDataSchema>;
