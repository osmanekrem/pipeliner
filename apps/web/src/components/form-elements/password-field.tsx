import { FormField } from "./form-field";
import { PasswordInput } from "./password-input";
import type { FieldApi } from "./types";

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
    <FormField
      className={className}
      description={description}
      field={field}
      label={label}
    >
      <PasswordInput
        id={field.name}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        placeholder={placeholder}
        value={field.state.value ?? ""}
      />
    </FormField>
  );
}
