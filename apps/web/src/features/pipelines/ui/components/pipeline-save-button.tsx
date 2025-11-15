import { useAtomValue } from "jotai";
import { Loader2, SaveIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { editorAtom } from "../../lib/atoms";
import { useUpdatePipelineRelationsMutation } from "../../lib/mutations";
import type { PipelineWithRelations } from "../../types";

type PipelineSaveButtonProps = {
  pipeline: PipelineWithRelations;
};

export default function PipelineSaveButton({
  pipeline,
}: PipelineSaveButtonProps) {
  const editor = useAtomValue(editorAtom);
  const { mutate: updatePipelineRelations, isPending } =
    useUpdatePipelineRelationsMutation();

  const onSave = () => {
    if (!editor) {
      return;
    }
    const nodes = editor.getNodes();
    const edges = editor.getEdges();
    updatePipelineRelations({
      id: pipeline.id,
      nodes,
      edges,
    });
  };

  return (
    <Button disabled={false} onClick={onSave}>
      {isPending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <SaveIcon className="size-4" />
      )}
      Save
    </Button>
  );
}
