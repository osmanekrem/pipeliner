import { useQuery } from "@tanstack/react-query";
import { pipelineQueries } from "../lib/queries";
import { usePipelineSearchParams } from "./use-pipeline-params";

export const usePaginatedPipelinesByUserId = () => {
  const [params] = usePipelineSearchParams();
  return useQuery(pipelineQueries.listPaginatedByUserId(params));
};
