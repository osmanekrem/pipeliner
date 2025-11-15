import { z } from "zod";

export const idSchema = z.string().min(1, "ID is required");

export type IdSchema = z.infer<typeof idSchema>;
