import EntityContainer from "@/components/entity-elements/entity-container";
import ExecutionFilter from "./execution-filter";
import ExecutionHeader from "./execution-header";
import ExecutionPagination from "./execution-pagination";

export default function ExecutionContainer({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  return (
    <EntityContainer
      header={<ExecutionHeader />}
      pagination={<ExecutionPagination />}
      search={<ExecutionFilter />}
    >
      {children}
    </EntityContainer>
  );
}
