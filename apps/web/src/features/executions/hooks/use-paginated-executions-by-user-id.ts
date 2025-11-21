import type { ExecutionFindManyByUserIdPaginatedSchema } from "@osman-boru/validation";
import { useQuery } from "@tanstack/react-query";
import { executionQueries } from "../lib/queries";
import { useExecutionSearchParams } from "./use-execution-params";

export const usePaginatedExecutionsByUserId = () => {
  const [params] = useExecutionSearchParams();
  // Filter out search since it's not part of the execution schema
  // Also filter out null sort/sortBy/status/pipelineId values - don't send them if they're null
  const {
    search: _search,
    sort,
    sortBy,
    status,
    pipelineId,
    ...restParams
  } = params;
  const executionParams: Partial<ExecutionFindManyByUserIdPaginatedSchema> = {
    ...restParams,
  };

  // Only include sort and sortBy if they have values
  if (sort !== null && sortBy !== null) {
    executionParams.sort = sort;
    executionParams.sortBy = sortBy;
  } else {
    executionParams.sort = undefined;
    executionParams.sortBy = undefined;
  }

  // Only include status if it has a value
  executionParams.status =
    status && status.length > 0
      ? (status as Array<"running" | "success" | "failed">)
      : undefined;

  // Only include pipelineId if it has a value
  executionParams.pipelineId =
    pipelineId && pipelineId.length > 0 ? pipelineId : undefined;

  return useQuery(
    executionQueries.listPaginatedByUserId(
      executionParams as ExecutionFindManyByUserIdPaginatedSchema
    )
  );
};
