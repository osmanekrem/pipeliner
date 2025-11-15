import EntityHeader from "@/components/entity-elements/entity-header";
import { useCreatePipelineMutation } from "../../../lib/mutations";

type PipelineHeaderProps = {
  disabled?: boolean;
};

export default function PipelineHeader({ disabled }: PipelineHeaderProps) {
  const { mutate: createPipeline, isPending } = useCreatePipelineMutation();

  const onNew = () => {
    createPipeline();
  };

  return (
    <EntityHeader
      description="Create and manage your pipelines"
      disabled={disabled}
      isCreating={isPending}
      newButtonLabel="Create Pipeline"
      onNew={onNew}
      title="Pipelines"
    />
  );
}
