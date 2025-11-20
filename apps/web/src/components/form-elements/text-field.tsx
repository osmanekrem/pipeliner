import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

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
    <Field className={className}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Input
        id={field.name}
        name={field.name}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        placeholder={placeholder}
        type={type}
        value={field.state.value ?? ""}
      />
      {description && (
        <p className="mt-1 text-muted-foreground text-xs">{description}</p>
      )}
      <FieldError errors={field.state.meta.errors} />
    </Field>
  );
}
