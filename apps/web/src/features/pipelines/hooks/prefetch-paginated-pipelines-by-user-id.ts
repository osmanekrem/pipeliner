import { queryClient } from "@/utils/trpc";
import { pipelineQueries } from "../lib/queries";
import { usePipelineSearchParams } from "./use-pipeline-params";

export const usePrefetchPaginatedPipelinesByUserId = () => {
  const [params] = usePipelineSearchParams();
  return queryClient.ensureQueryData(
    pipelineQueries.listPaginatedByUserId(params)
  );
};
