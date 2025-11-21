import { createFileRoute } from "@tanstack/react-router";
import ErrorComponent from "@/components/error";
import ExecutionListPage from "@/features/executions/ui/views/execution-list";

export const Route = createFileRoute("/__protected/executions")({
  component: ExecutionListPage,
  errorComponent: ({ error }) => <ErrorComponent message={error.message} />,
  loader: () => ({ crumb: "Executions" }),
});
