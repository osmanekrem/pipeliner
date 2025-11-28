import type {
  CredentialFindManyPaginatedSchema,
  CredentialTypeSchema,
} from "@osman-boru/validation";
import { queryOptions } from "@tanstack/react-query";
import { trpcClient } from "@/utils/trpc";

export const credentialQueries = {
  all: ["credentials"],
  findById: (id: string) =>
    queryOptions({
      queryKey: [...credentialQueries.all, "findById", id],
      queryFn: () => trpcClient.credential.findById.query({ id }),
    }),
  list: () =>
    queryOptions({
      queryKey: [...credentialQueries.all, "list"],
      queryFn: () => trpcClient.credential.findMany.query(),
    }),
  listPaginated: (params: CredentialFindManyPaginatedSchema) =>
    queryOptions({
      queryKey: [...credentialQueries.all, "listPaginated"],
      queryFn: () => trpcClient.credential.findManyPaginated.query(params),
    }),
  listByUserId: () =>
    queryOptions({
      queryKey: [...credentialQueries.all, "listByUserId"],
      queryFn: () => trpcClient.credential.findManyByUserId.query(),
    }),
  listPaginatedByUserId: (params: CredentialFindManyPaginatedSchema) =>
    queryOptions({
      queryKey: [...credentialQueries.all, "listPaginatedByUserId", params],
      queryFn: () =>
        trpcClient.credential.findManyPaginatedByUserId.query(params),
    }),
  listByType: (type: CredentialTypeSchema) =>
    queryOptions({
      queryKey: [...credentialQueries.all, "listByType", type],
      queryFn: () => trpcClient.credential.findManyByType.query(type),
    }),
};
