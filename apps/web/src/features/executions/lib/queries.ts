import type {
  ExecutionFindManyByUserIdPaginatedSchema,
  ExecutionFindManyPaginateSchema,
} from "@osman-boru/validation";
import { queryOptions } from "@tanstack/react-query";
import { trpcClient } from "@/utils/trpc";

export const executionQueries = {
  all: ["executions"],
  list: () =>
    queryOptions({
      queryKey: [...executionQueries.all, "list"],
      queryFn: () => trpcClient.execution.findMany.query(),
    }),
  listPaginated: (params: ExecutionFindManyPaginateSchema) =>
    queryOptions({
      queryKey: [...executionQueries.all, "listPaginated", params],
      queryFn: () => trpcClient.execution.findManyPaginated.query(params),
    }),
  listByUserId: () =>
    queryOptions({
      queryKey: [...executionQueries.all, "listByUserId"],
      queryFn: () => trpcClient.execution.findManyByUserId.query(),
    }),
  listByUserIdPaginated: (params: ExecutionFindManyByUserIdPaginatedSchema) =>
    queryOptions({
      queryKey: [...executionQueries.all, "listByUserIdPaginated", params],
      queryFn: () =>
        trpcClient.execution.findManyByUserIdPaginated.query(params),
    }),
  listPaginatedByUserId: (params: ExecutionFindManyByUserIdPaginatedSchema) =>
    queryOptions({
      queryKey: [...executionQueries.all, "listPaginatedByUserId", params],
      queryFn: () =>
        trpcClient.execution.findManyByUserIdPaginated.query(params),
    }),
  findById: (id: string) =>
    queryOptions({
      queryKey: [...executionQueries.all, "findById", id],
      queryFn: () => trpcClient.execution.findById.query({ id }),
    }),
};
