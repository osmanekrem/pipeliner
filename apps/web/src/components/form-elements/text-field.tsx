import { Input } from "@/components/ui/input";
import { FormField } from "./form-field";
import type { FieldApi } from "./types";

type TextFieldProps = {
  readonly field: FieldApi;
  readonly label: string;
  readonly placeholder?: string;
  readonly className?: string;
  readonly type?: "text" | "email" | "password" | "tel" | "url";
  readonly description?: string;
};

export function TextField({
  field,
  label,
  placeholder,
  className,
  type = "text",
  description,
}: TextFieldProps) {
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
        type={type}
        value={field.state.value ?? ""}
      />
    </FormField>
  );
}
