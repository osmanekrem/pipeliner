import type {
  PipelineFindManyByUserIdPaginateSchema,
  PipelineFindManyPaginateSchema,
} from "@osman-boru/validation";
import { queryOptions } from "@tanstack/react-query";
import { trpcClient } from "@/utils/trpc";

export const pipelineQueries = {
  all: ["pipelines"],
  list: () =>
    queryOptions({
      queryKey: [...pipelineQueries.all, "list"],
      queryFn: () => trpcClient.pipeline.findMany.query(),
    }),
  listPaginated: (params: PipelineFindManyPaginateSchema) =>
    queryOptions({
      queryKey: [...pipelineQueries.all, "listPaginated"],
      queryFn: () => trpcClient.pipeline.findManyPaginated.query(params),
    }),
  listByUserId: () =>
    queryOptions({
      queryKey: [...pipelineQueries.all, "listByUserId"],
      queryFn: () => trpcClient.pipeline.findManyByUserId.query(),
    }),
  listByUserIdPaginated: (params: PipelineFindManyByUserIdPaginateSchema) =>
    queryOptions({
      queryKey: [...pipelineQueries.all, "listByUserIdPaginated", params],
      queryFn: () =>
        trpcClient.pipeline.findManyByUserIdPaginated.query(params),
    }),
  listPaginatedByUserId: (params: PipelineFindManyByUserIdPaginateSchema) =>
    queryOptions({
      queryKey: [...pipelineQueries.all, "listPaginatedByUserId", params],
      queryFn: () => trpcClient.pipeline.findManyPaginated.query(params),
    }),
  findByIdWithRelations: (id: string) =>
    queryOptions({
      queryKey: [...pipelineQueries.all, "findByIdWithRelations", id],
      queryFn: () => trpcClient.pipeline.findByIdWithRelations.query({ id }),
    }),
};
