import { useQuery } from "@tanstack/react-query";
import { executionQueries } from "../lib/queries";
import { useExecutionSearchParams } from "./use-execution-params";

export const usePaginatedExecutionsByUserId = () => {
  const [params] = useExecutionSearchParams();
  // Filter out search since it's not part of the execution schema
  const { search, ...executionParams } = params;
  return useQuery(executionQueries.listPaginatedByUserId(executionParams));
};

