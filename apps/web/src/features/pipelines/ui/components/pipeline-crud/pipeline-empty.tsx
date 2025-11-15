import EntityEmpty from "@/components/entity-elements/entity-empty";
import { useCreatePipelineMutation } from "../../../lib/mutations";

type PipelineEmptyProps = {
  message?: string;
};

export default function PipelineEmpty({ message }: PipelineEmptyProps) {
  const { mutate: createPipeline, isPending } = useCreatePipelineMutation();

  const onNew = () => {
    createPipeline();
  };
  return (
    <EntityEmpty
      disabled={isPending}
      entity="pipeline"
      message={message ?? "Create your first pipeline to get started"}
      onNew={onNew}
    />
  );
}
