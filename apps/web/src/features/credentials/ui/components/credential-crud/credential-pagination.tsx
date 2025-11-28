import EntityPagination from "@/components/entity-elements/entity-pagination";
import { useCredentialSearchParams } from "../../../hooks/use-credential-params";
import { usePaginatedCredentialsByUserId } from "../../../hooks/use-paginated-crendentials-by-user-id";

export default function CredentialPagination() {
  const [params, setParams] = useCredentialSearchParams();
  const { data, isLoading } = usePaginatedCredentialsByUserId();

  return (
    <EntityPagination
      disabled={isLoading || !data}
      onPageChange={(page) => setParams({ ...params, page })}
      page={data?.data.page ?? 1}
      totalPages={data?.data.totalPages ?? 0}
    />
  );
}
