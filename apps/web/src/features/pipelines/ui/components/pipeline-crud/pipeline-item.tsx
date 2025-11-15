import { formatDistanceToNow } from "date-fns";
import { WorkflowIcon } from "lucide-react";
import EntityItem from "@/components/entity-elements/entity-item";
import type { Pipeline } from "@/features/pipelines/types";
import { useDeletePipelineMutation } from "../../../lib/mutations";

type PipelineItemProps = {
  data: Pipeline;
};

export default function PipelineItem({ data }: PipelineItemProps) {
  const { mutateAsync: deletePipeline, isPending: isDeleting } =
    useDeletePipelineMutation();

  const handleRemove = async () => {
    await deletePipeline({ id: data.id });
  };
  return (
    <EntityItem
      href={`/pipelines/${data.id}`}
      image={
        <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
          <WorkflowIcon className="size-5" />
        </div>
      }
      isRemoving={isDeleting}
      onRemove={handleRemove}
      subtitle={
        <>Updated {formatDistanceToNow(new Date(data.updatedAt))} ago</>
      }
      title={data.name}
    />
  );
}
