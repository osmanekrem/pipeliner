import { useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { EmailField } from "@/components/form-elements/email-field";
import { FormSubmitButton } from "@/components/form-elements/form-submit-button";
import { PasswordField } from "@/components/form-elements/password-field";
import Loader from "@/components/loader";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { FieldSet } from "@/components/ui/field";
import { signInMutationOptions } from "../../lib/mutations";
import { signInSchema } from "../../schemas";

export default function SignInForm() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { mutateAsync: signInAsync, isPending } = useMutation(
    signInMutationOptions
  );
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      setError(null);
      await signInAsync(value, {
        onSuccess: () => {
          navigate({ to: "/" });
        },
        onError: (err) => {
          setError(err.message);
        },
      });
    },
    validators: {
      onSubmit: signInSchema,
    },
  });

  if (isPending) {
    return <Loader />;
  }

  return (
    <div className="mx-auto mt-10 w-full max-w-lg p-6">
      <h1 className="mb-6 text-center font-bold text-3xl">Welcome Back</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <FieldSet>
          <form.Field name="email">
            {(field) => <EmailField field={field} />}
          </form.Field>
          <form.Field name="password">
            {(field) => <PasswordField field={field} />}
          </form.Field>

          {error && (
            <Alert variant="destructive">
              <AlertTitle>{error}</AlertTitle>
            </Alert>
          )}

          <FormSubmitButton className="w-full" form={form} label="Sign In" />
        </FieldSet>
      </form>

      <Link
        className="mt-4 block text-center text-primary underline-offset-4 hover:underline"
        to="/register"
      >
        Need an account? Sign Up
      </Link>
    </div>
  );
}
