import type { Node } from "@xyflow/react";
import { Loader2Icon, PlayIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useExecutePipelineMutation } from "../../../lib/mutations";
import type { PipelineWithRelations } from "../../../types";

type ExecutePipelineButtonProps = {
  manualTrigger: Node;
  pipeline: PipelineWithRelations;
};

export default function ExecutePipelineButton({
  manualTrigger,
  pipeline,
}: ExecutePipelineButtonProps) {
  const { mutate: executePipeline, isPending } = useExecutePipelineMutation();
  return (
    <Button
      disabled={isPending}
      onClick={() => {
        executePipeline({
          pipeline,
          triggerNodeId: manualTrigger.id,
        });
      }}
    >
      {isPending ? (
        <Loader2Icon className="size-4 animate-spin" />
      ) : (
        <PlayIcon className="size-4" />
      )}
      Execute Pipeline
    </Button>
  );
}
