import EntityList from "@/components/entity-elements/entity-list";
import Loader from "@/components/loader";
import { usePaginatedExecutionsByUserId } from "../../../hooks/use-paginated-executions-by-user-id";
import ExecutionEmpty from "./execution-empty";
import ExecutionItem from "./execution-item";

export default function ExecutionList() {
  const { data, isLoading } = usePaginatedExecutionsByUserId();

  return (
    <EntityList
      empty={<ExecutionEmpty />}
      getKey={(execution) => execution.id}
      items={data?.data.data ?? []}
      loading={isLoading}
      loadingItem={<Loader message="Loading executions" />}
      renderItem={(execution) => (
        <ExecutionItem data={execution} key={execution.id} />
      )}
    />
  );
}
