import { Textarea } from "@/components/ui/textarea";
import { FormField } from "./form-field";
import type { FieldApi } from "./types";

type TextareaFieldProps = {
  readonly field: FieldApi;
  readonly label: string;
  readonly placeholder?: string;
  readonly className?: string;
  readonly rows?: number;
  readonly description?: string;
};

export function TextareaField({
  field,
  label,
  placeholder,
  className,
  rows,
  description,
}: TextareaFieldProps) {
  return (
    <FormField
      className={className}
      description={description}
      field={field}
      label={label}
    >
      <Textarea
        id={field.name}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        value={field.state.value ?? ""}
      />
    </FormField>
  );
}
