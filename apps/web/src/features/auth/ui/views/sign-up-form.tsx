import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { EmailField } from "@/components/form-elements/email-field";
import { FormSubmitButton } from "@/components/form-elements/form-submit-button";
import { PasswordField } from "@/components/form-elements/password-field";
import { TextField } from "@/components/form-elements/text-field";
import Loader from "@/components/loader";
import { FieldSet } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { signUpSchema } from "../../schemas";

export default function SignUpForm() {
  const navigate = useNavigate({
    from: "/",
  });
  const { isPending } = authClient.useSession();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
      name: "",
    },
    onSubmit: async ({ value }) => {
      await authClient.signUp.email(
        {
          email: value.email,
          password: value.password,
          name: value.name,
        },
        {
          onSuccess: () => {
            navigate({
              to: "/pipelines",
            });
            toast.success("Sign up successful");
          },
          onError: (error) => {
            toast.error(error.error.message || error.error.statusText);
          },
        }
      );
    },
    validators: {
      onSubmit: signUpSchema,
    },
  });

  if (isPending) {
    return <Loader />;
  }

  return (
    <div className="mx-auto mt-10 w-full max-w-lg p-6">
      <h1 className="mb-6 text-center font-bold text-3xl">Create Account</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <FieldSet>
          <form.Field name="name">
            {(field) => <TextField field={field} label="Name" />}
          </form.Field>

          <form.Field name="email">
            {(field) => <EmailField field={field} />}
          </form.Field>

          <form.Field name="password">
            {(field) => <PasswordField field={field} />}
          </form.Field>

          <FormSubmitButton className="w-full" form={form} label="Sign Up" />
        </FieldSet>
      </form>

      <Link
        className="mt-4 block text-center text-primary underline-offset-4 hover:underline"
        to="/login"
      >
        Already have an account? Sign In
      </Link>
    </div>
  );
}
