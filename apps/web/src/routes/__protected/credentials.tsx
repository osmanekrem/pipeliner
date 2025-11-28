import { createFileRoute, Outlet } from "@tanstack/react-router";
import ErrorComponent from "@/components/error";

export const Route = createFileRoute("/__protected/credentials")({
  component: Outlet,
  loader: () => ({ crumb: "Credentials" }),
  errorComponent: ({ error }) => <ErrorComponent message={error.message} />,
});
