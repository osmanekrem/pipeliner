import { initTRPC, TRPCError } from "@trpc/server";
import { ZodError, z } from "zod";
import type { Context } from "./context";
import { errorResponse } from "./utils/response";
export const t = initTRPC.context<Context>().create({
  errorFormatter({ error }) {
    return {
      ...errorResponse(
        error.message,
        error.code,
        error.cause instanceof ZodError
          ? z.treeifyError(error.cause)
          : (error.cause ?? undefined)
      ),
    };
  },
});

export const router = t.router;

export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "Authentication required",
      cause: "No session",
    });
  }
  return next({
    ctx: {
      ...ctx,
      session: ctx.session,
    },
  });
});
