import { createFileRoute, Outlet } from "@tanstack/react-router";
import ErrorComponent from "@/components/error";

export const Route = createFileRoute("/__protected/executions")({
  component: Outlet,
  errorComponent: ({ error }) => <ErrorComponent message={error.message} />,
  loader: () => ({ crumb: "Executions" }),
});
