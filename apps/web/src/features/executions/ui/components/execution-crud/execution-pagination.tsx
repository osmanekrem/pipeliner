import EntityPagination from "@/components/entity-elements/entity-pagination";
import { useExecutionSearchParams } from "../../../hooks/use-execution-params";
import { usePaginatedExecutionsByUserId } from "../../../hooks/use-paginated-executions-by-user-id";

export default function ExecutionPagination() {
  const [params, setParams] = useExecutionSearchParams();
  const { data, isLoading } = usePaginatedExecutionsByUserId();

  return (
    <EntityPagination
      disabled={isLoading || !data}
      onPageChange={(page) => setParams({ ...params, page })}
      page={data?.data.page ?? 1}
      totalPages={data?.data.totalPages ?? 0}
    />
  );
}
