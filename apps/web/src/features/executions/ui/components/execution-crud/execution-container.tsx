import EntityContainer from "@/components/entity-elements/entity-container";
import ExecutionHeader from "./execution-header";
import ExecutionPagination from "./execution-pagination";
import ExecutionSearch from "./execution-search";
import ExecutionSort from "./execution-sort";

export default function ExecutionContainer({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <EntityContainer
      header={<ExecutionHeader />}
      pagination={<ExecutionPagination />}
      search={<ExecutionSearch />}
      sort={<ExecutionSort />}
    >
      {children}
    </EntityContainer>
  );
}
