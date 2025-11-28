import { z } from "zod";

export const javascriptNodeDataSchema = z.object({
  code: z.string().min(1, "Code is required"),
});

export type JavascriptNodeData = z.infer<typeof javascriptNodeDataSchema>;
