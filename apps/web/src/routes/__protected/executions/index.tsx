import { createFileRoute } from "@tanstack/react-router";
import ExecutionListPage from "@/features/executions/ui/views/execution-list";

export const Route = createFileRoute("/__protected/executions/")({
  component: ExecutionListPage,
});
