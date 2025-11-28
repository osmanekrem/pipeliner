import { z } from "zod";
import { CREDENTIAL_TYPES } from "../constants";
import { idSchema } from "./general";

export const credentialTypeSchema = z.enum(CREDENTIAL_TYPES);
export type CredentialTypeSchema = z.infer<typeof credentialTypeSchema>;

export const credentialCreateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  value: z.string().min(1, "Value is required"),
  type: credentialTypeSchema,
});

export type CredentialCreateSchema = z.infer<typeof credentialCreateSchema>;

export const credentialUpdateSchema = z.object({
  id: idSchema,
  name: z.string().min(1, "Name is required"),
  value: z.string().min(1, "Value is required"),
  type: credentialTypeSchema,
});

export type CredentialUpdateSchema = z.infer<typeof credentialUpdateSchema>;

export const credentialFindByIdSchema = z.object({
  id: idSchema,
});
export type CredentialFindByIdSchema = z.infer<typeof credentialFindByIdSchema>;

export const credentialDeleteSchema = z.object({
  id: idSchema,
});
export type CredentialDeleteSchema = z.infer<typeof credentialDeleteSchema>;

export const credentialFindManyPaginatedSchema = z.object({
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(100).default(10),
  search: z.string().optional(),
  type: credentialTypeSchema.nullable(),
});
export type CredentialFindManyPaginatedSchema = z.infer<
  typeof credentialFindManyPaginatedSchema
>;
