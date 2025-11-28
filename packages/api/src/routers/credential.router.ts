import { db } from "@osman-boru/db";
import {
  credentialCreateSchema,
  credentialDeleteSchema,
  credentialFindByIdSchema,
  credentialFindManyPaginatedSchema,
  credentialTypeSchema,
  credentialUpdateSchema,
} from "@osman-boru/validation";
import { protectedProcedure, router } from "..";
import { credentialService } from "../services/credential.service";
import { successResponse } from "../utils/response";

export const credentialRouter = router({
  findMany: protectedProcedure.query(async () => {
    const result = await credentialService(db).findMany();
    return successResponse(result, "Credentials fetched successfully");
  }),
  findManyByUserId: protectedProcedure.query(async ({ ctx }) => {
    const result = await credentialService(db).findManyByUserId(
      ctx.session.user.id
    );
    return successResponse(result, "Credentials fetched by user successfully");
  }),
  findManyByType: protectedProcedure
    .input(credentialTypeSchema)
    .query(async ({ input }) => {
      const result = await credentialService(db).findManyByType(input);
      return successResponse(
        result,
        "Credentials fetched by type successfully"
      );
    }),
  findById: protectedProcedure
    .input(credentialFindByIdSchema)
    .query(async ({ input }) => {
      const result = await credentialService(db).findById(input);
      return successResponse(result, "Credential fetched successfully");
    }),
  create: protectedProcedure
    .input(credentialCreateSchema)
    .mutation(async ({ input, ctx }) => {
      const result = await credentialService(db).create(
        input,
        ctx.session.user.id
      );
      return successResponse(result, "Credential created successfully");
    }),
  update: protectedProcedure
    .input(credentialUpdateSchema)
    .mutation(async ({ input }) => {
      const result = await credentialService(db).update(input);
      return successResponse(result, "Credential updated successfully");
    }),
  delete: protectedProcedure
    .input(credentialDeleteSchema)
    .mutation(async ({ input }) => {
      const result = await credentialService(db).delete(input);
      return successResponse(result, "Credential deleted successfully");
    }),
  findManyPaginatedByUserId: protectedProcedure
    .input(credentialFindManyPaginatedSchema)
    .query(async ({ input, ctx }) => {
      const result = await credentialService(db).findManyPaginatedByUserId(
        input,
        ctx.session.user.id
      );
      return successResponse(
        result,
        "Credentials fetched by user successfully"
      );
    }),
  findManyPaginated: protectedProcedure
    .input(credentialFindManyPaginatedSchema)
    .query(async ({ input }) => {
      const result = await credentialService(db).findManyPaginated(input);
      return successResponse(result, "Credentials fetched successfully");
    }),
});
