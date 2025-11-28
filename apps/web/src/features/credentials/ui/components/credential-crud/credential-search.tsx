import EntitySearch from "@/components/entity-elements/entity-search";
import { useEntitySearch } from "@/hooks/use-entity-search";
import { useCredentialSearchParams } from "../../../hooks/use-credential-params";

export default function CredentialSearch() {
  const [params, setParams] = useCredentialSearchParams();
  const { searchValue, setSearchValue } = useEntitySearch({
    params,
    setParams,
  });
  return (
    <EntitySearch
      onChange={setSearchValue}
      placeholder="Search credentials"
      value={searchValue}
    />
  );
}
