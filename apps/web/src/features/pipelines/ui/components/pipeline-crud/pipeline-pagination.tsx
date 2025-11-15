import EntityPagination from "@/components/entity-elements/entity-pagination";
import { usePaginatedPipelinesByUserId } from "../../../hooks/use-paginated-pipelines-by-user-id";
import { usePipelineSearchParams } from "../../../hooks/use-pipeline-params";

export default function PipelinePagination() {
  const [params, setParams] = usePipelineSearchParams();
  const { data, isLoading } = usePaginatedPipelinesByUserId();

  return (
    <EntityPagination
      disabled={isLoading || !data}
      onPageChange={(page) => setParams({ ...params, page })}
      page={data?.data.page ?? 1}
      totalPages={data?.data.totalPages ?? 0}
    />
  );
}
