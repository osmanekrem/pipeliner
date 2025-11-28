import { createFileRoute } from "@tanstack/react-router";
import CredentialListPage from "@/features/credentials/ui/views/credential-list";

export const Route = createFileRoute("/__protected/credentials/")({
  component: CredentialListPage,
});
