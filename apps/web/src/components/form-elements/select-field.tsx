import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type FieldApi = {
  name: string;
  state: {
    value: any;
    meta: {
      errors: Array<{ message?: string } | undefined>;
    };
  };
  handleBlur: () => void;
  handleChange: (value: any) => void;
};

type SelectOption = {
  readonly value: string;
  readonly label: string;
};

type SelectFieldProps = {
  readonly field: FieldApi;
  readonly label: string;
  readonly options: readonly SelectOption[];
  readonly placeholder?: string;
  readonly className?: string;
  readonly description?: string;
};

export function SelectField({
  field,
  label,
  options,
  placeholder = "Select an option",
  className,
  description,
}: SelectFieldProps) {
  return (
    <Field className={className}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Select
        name={field.name}
        onValueChange={(value) => field.handleChange(value)}
        value={field.state.value}
      >
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description && (
        <p className="mt-1 text-muted-foreground text-xs">{description}</p>
      )}
      <FieldError errors={field.state.meta.errors} />
    </Field>
  );
}
