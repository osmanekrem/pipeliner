import { z } from "zod";

export const httpRequestNodeDataSchema = z.object({
  endpoint: z.url("Endpoint must be a valid URL"),
  method: z.enum(["GET", "POST", "PUT", "DELETE", "PATCH"], {
    message: "Invalid method",
  }),
  body: z.string(),
});

export type HttpRequestNodeData = z.infer<typeof httpRequestNodeDataSchema>;
