import { createFileRoute } from "@tanstack/react-router";
import ErrorComponent from "@/components/error";
import PipelineNameInput from "@/features/pipelines/ui/components/pipeline-crud/pipeline-name-input";
import PipelineSaveButton from "@/features/pipelines/ui/components/pipeline-save-button";
import PipelineEditor from "@/features/pipelines/ui/views/editor";
import { trpcClient } from "@/utils/trpc";

export const Route = createFileRoute("/__protected/pipelines/$id")({
  component: PipelineEditor,
  loader: async ({ params }) => {
    const { id } = params;
    const { data } = await trpcClient.pipeline.findByIdWithRelations.query({
      id,
    });
    return {
      crumbComponent: <PipelineNameInput pipeline={data} />,
      actionComponent: <PipelineSaveButton pipeline={data} />,
      data,
    };
  },
  errorComponent: ({ error }) => <ErrorComponent message={error.message} />,
});
