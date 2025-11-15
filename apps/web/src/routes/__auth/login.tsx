import { createFileRoute } from "@tanstack/react-router";
import SignInForm from "@/features/auth/ui/views/sign-in-form";

export const Route = createFileRoute("/__auth/login")({
  component: SignInForm,
});
