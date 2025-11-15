import EntitySearch from "@/components/entity-elements/entity-search";
import { useEntitySearch } from "@/hooks/use-entity-search";
import { usePipelineSearchParams } from "../../../hooks/use-pipeline-params";

export default function PipelineSearch() {
  const [params, setParams] = usePipelineSearchParams();
  const { searchValue, setSearchValue } = useEntitySearch({
    params,
    setParams,
  });
  return (
    <EntitySearch
      onChange={setSearchValue}
      placeholder="Search pipelines"
      value={searchValue}
    />
  );
}
