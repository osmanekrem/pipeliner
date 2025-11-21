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
    startedAtStartDate,
    startedAtEndDate,
    completedAtStartDate,
    completedAtEndDate,
    durationMin,
    durationMax,
    page,
    limit,
  } = params;
  const executionParams: Partial<ExecutionFindManyByUserIdPaginatedSchema> = {
    page,
    limit,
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

  // Include date strings - validation schema will transform them to Date objects
  if (startedAtStartDate) {
    executionParams.startedAtStartDate = startedAtStartDate as unknown as Date;
  }
  if (startedAtEndDate) {
    executionParams.startedAtEndDate = startedAtEndDate as unknown as Date;
  }
  if (completedAtStartDate) {
    executionParams.completedAtStartDate =
      completedAtStartDate as unknown as Date;
  }
  if (completedAtEndDate) {
    executionParams.completedAtEndDate = completedAtEndDate as unknown as Date;
  }

  // Include duration filters
  if (durationMin !== null && durationMin !== undefined) {
    executionParams.durationMin = durationMin;
  }
  if (durationMax !== null && durationMax !== undefined) {
    executionParams.durationMax = durationMax;
  }

  return useQuery(
    executionQueries.listPaginatedByUserId(
      executionParams as ExecutionFindManyByUserIdPaginatedSchema
    )
  );
};
