import { useQuery } from "@tanstack/react-query";
import { credentialQueries } from "../lib/queries";
import { useCredentialSearchParams } from "./use-credential-params";

export const usePaginatedCredentialsByUserId = () => {
  const [params] = useCredentialSearchParams();
  return useQuery(credentialQueries.listPaginatedByUserId(params));
};
