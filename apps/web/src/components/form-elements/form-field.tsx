import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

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

type FormFieldProps = {
  readonly field: FieldApi;
  readonly label?: string;
  readonly className?: string;
  readonly description?: string;
  readonly children?: React.ReactNode;
};

export function FormField({
  field,
  label = "Email",
  className,
  description,
  children,
}: FormFieldProps) {
  return (
    <Field className={className}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      {children}
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={field.state.meta.errors} />
    </Field>
  );
}
