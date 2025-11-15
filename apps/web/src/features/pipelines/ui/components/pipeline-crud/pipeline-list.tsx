import EntityList from "@/components/entity-elements/entity-list";
import Loader from "@/components/loader";
import { usePaginatedPipelinesByUserId } from "../../../hooks/use-paginated-pipelines-by-user-id";
import PipelineEmpty from "./pipeline-empty";
import PipelineItem from "./pipeline-item";

export default function PipelineList() {
  const { data, isLoading } = usePaginatedPipelinesByUserId();

  return (
    <EntityList
      empty={<PipelineEmpty />}
      getKey={(pipeline) => pipeline.id}
      items={data?.data.data ?? []}
      loading={isLoading}
      loadingItem={<Loader message="Loading pipelines" />}
      renderItem={(pipeline) => (
        <PipelineItem data={pipeline} key={pipeline.id} />
      )}
    />
  );
}
