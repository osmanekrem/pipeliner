import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { PasswordInput } from "./password-input";

type FieldApi = {
  name: string;
  state: {
    value: string;
    meta: {
      errors: Array<{ message?: string } | undefined>;
    };
  };
  handleBlur: () => void;
  handleChange: (value: string) => void;
};

type PasswordFieldProps = {
  readonly field: FieldApi;
  readonly label?: string;
  readonly placeholder?: string;
  readonly className?: string;
  readonly description?: string;
};

export function PasswordField({
  field,
  label = "Password",
  placeholder,
  className,
  description,
}: PasswordFieldProps) {
  return (
    <Field className={className}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <PasswordInput
        id={field.name}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        placeholder={placeholder}
        type="password"
        value={field.state.value ?? ""}
      />
      {description && (
        <p className="mt-1 text-muted-foreground text-xs">{description}</p>
      )}
      <FieldError errors={field.state.meta.errors} />
    </Field>
  );
}
