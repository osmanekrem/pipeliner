import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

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
}: TextareaFieldProps<T>) {
  return (
    <Field className={className}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Textarea
        id={field.name}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        value={field.state.value ?? ""}
      />
      {description && (
        <p className="mt-1 text-muted-foreground text-xs">{description}</p>
      )}
      <FieldError errors={field.state.meta.errors} />
    </Field>
  );
}

