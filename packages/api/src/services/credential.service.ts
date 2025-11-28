import { credentialRepository, db } from "@osman-boru/db";
import type {
  CredentialCreateSchema,
  CredentialDeleteSchema,
  CredentialFindByIdSchema,
  CredentialFindManyPaginatedSchema,
  CredentialTypeSchema,
  CredentialUpdateSchema,
  UserIdSchema,
} from "@osman-boru/validation";

export const credentialService = (
  drizzle: typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0] = db
) => {
  const repository = credentialRepository(drizzle);
  return {
    findMany: () => repository.findMany(),
    findManyByUserId: (userId: UserIdSchema) =>
      repository.findManyByUserId(userId),
    findManyByType: (type: CredentialTypeSchema) =>
      repository.findManyByType(type),
    findById: (data: CredentialFindByIdSchema) => repository.findById(data),
    create: (data: CredentialCreateSchema, userId: UserIdSchema) =>
      repository.create(data, userId),
    update: (data: CredentialUpdateSchema) => repository.update(data),
    delete: (data: CredentialDeleteSchema) => repository.delete(data),
    findManyPaginated: (data: CredentialFindManyPaginatedSchema) =>
      repository.findManyPaginated(data),
    findManyPaginatedByUserId: (
      data: CredentialFindManyPaginatedSchema,
      userId: UserIdSchema
    ) => repository.findManyPaginatedByUserId(data, userId),
  };
};
