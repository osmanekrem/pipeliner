import { createFileRoute } from "@tanstack/react-router";
import ErrorComponent from "@/components/error";
import PipelineListPage from "@/features/pipelines/ui/views/pipeline-list";

export const Route = createFileRoute("/__protected/pipelines/")({
  component: PipelineListPage,
  errorComponent: ({ error }) => <ErrorComponent message={error.message} />,
});
