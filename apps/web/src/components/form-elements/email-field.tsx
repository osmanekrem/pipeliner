import { Input } from "@/components/ui/input";
import { FormField } from "./form-field";
import type { FieldApi } from "./types";

type EmailFieldProps = {
  readonly field: FieldApi;
  readonly label?: string;
  readonly placeholder?: string;
  readonly className?: string;
  readonly description?: string;
};

export function EmailField({
  field,
  label = "Email",
  placeholder,
  className,
  description,
}: EmailFieldProps) {
  return (
    <FormField
      className={className}
      description={description}
      field={field}
      label={label}
    >
      <Input
        id={field.name}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        placeholder={placeholder}
        type="email"
        value={field.state.value ?? ""}
      />
    </FormField>
  );
}
