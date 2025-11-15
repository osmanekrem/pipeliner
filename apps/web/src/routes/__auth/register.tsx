import { createFileRoute } from "@tanstack/react-router";
import SignUpForm from "@/features/auth/ui/views/sign-up-form";

export const Route = createFileRoute("/__auth/register")({
  component: SignUpForm,
});
