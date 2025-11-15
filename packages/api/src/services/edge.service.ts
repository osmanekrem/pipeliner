import { db } from "@osman-boru/db";
import { edgeRepository } from "@osman-boru/db/repositories/edge.repository.";
import type {
  EdgeCreateSchema,
  EdgeDeleteSchema,
  EdgeFindByIdSchema,
  EdgeUpdateSchema,
} from "@osman-boru/validation";

export const edgeService = (
  drizzle: typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0] = db
) => {
  const repository = edgeRepository(drizzle);

  return {
    findMany: () => repository.findMany(),
    findById: (data: EdgeFindByIdSchema) => repository.findById(data),
    create: (data: EdgeCreateSchema) => repository.create(data),
    update: (data: EdgeUpdateSchema) => repository.update(data),
    delete: (data: EdgeDeleteSchema) => repository.delete(data),
  };
};
