import EntitySearch from "@/components/entity-elements/entity-search";
import { useEntitySearch } from "@/hooks/use-entity-search";
import { useExecutionSearchParams } from "../../../hooks/use-execution-params";

export default function ExecutionSearch() {
  const [params, setParams] = useExecutionSearchParams();
  const { searchValue, setSearchValue } = useEntitySearch({
    params,
    setParams,
  });
  return (
    <EntitySearch
      onChange={setSearchValue}
      placeholder="Search executions"
      value={searchValue}
    />
  );
}
