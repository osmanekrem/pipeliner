import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/__protected/pipelines")({
  component: Outlet,
  loader: () => ({ crumb: "Pipelines" }),
});
