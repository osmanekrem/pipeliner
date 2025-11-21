import EntitySort from "@/components/entity-elements/entity-sort";
import { useExecutionSearchParams } from "../../../hooks/use-execution-params";

const SORT_FIELDS = [
  { value: "startedAt", label: "Started At" },
  { value: "completedAt", label: "Completed At" },
] as const;

type SortField = (typeof SORT_FIELDS)[number];

type SortDirection = "asc" | "desc" | null;
export default function ExecutionSort() {
  const [params, setParams] = useExecutionSearchParams();

  const handleSortByChange = (value: string) => {
    const sortBy = value as SortField["value"] | null;
    let sort: SortDirection = params.sort ?? "desc";
    if (sortBy === null) {
      sort = null;
    }
    setParams({
      ...params,
      sortBy,
      sort,
      page: 1,
    });
  };

  const handleSortChange = (value: SortDirection) => {
    const sort = value;
    let sortBy: SortField["value"] | null = params.sortBy ?? "startedAt";
    if (sort === null) {
      sortBy = null;
    }
    setParams({
      ...params,
      sort,
      sortBy,
      page: 1,
    });
  };

  const handleClear = () => {
    setParams({
      ...params,
      sort: null,
      sortBy: null,
      page: 1,
    });
  };

  return (
    <EntitySort
      fields={SORT_FIELDS}
      onClear={handleClear}
      onSortByChange={handleSortByChange}
      onSortChange={handleSortChange}
      sort={params.sort ?? null}
      sortBy={params.sortBy ?? null}
    />
  );
}
