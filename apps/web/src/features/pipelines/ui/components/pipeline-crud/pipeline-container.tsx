import EntityContainer from "@/components/entity-elements/entity-container";
import PipelineHeader from "./pipeline-header";
import PipelinePagination from "./pipeline-pagination";
import PipelineSearch from "./pipeline-search";

export default function PipelineContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <EntityContainer
      header={<PipelineHeader />}
      pagination={<PipelinePagination />}
      search={<PipelineSearch />}
    >
      {children}
    </EntityContainer>
  );
}
