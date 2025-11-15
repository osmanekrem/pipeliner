import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/__protected/executions")({
  component: RouteComponent,
});

function RouteComponent() {
  return <div>Hello "/__protected/executions"!</div>;
}
