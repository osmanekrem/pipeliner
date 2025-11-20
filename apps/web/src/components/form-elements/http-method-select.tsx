import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

type FieldApi = {
  name: string;
  state: {
    value: HttpMethod;
    meta: {
      errors: Array<{ message?: string } | undefined>;
    };
  };
  handleBlur: () => void;
  handleChange: (value: HttpMethod) => void;
};

type HttpMethodSelectProps = {
  readonly field: FieldApi;
  readonly label?: string;
  readonly placeholder?: string;
  readonly className?: string;
  readonly description?: string;
};

const HTTP_METHODS: Array<{ value: HttpMethod; label: string }> = [
  { value: "GET", label: "GET" },
  { value: "POST", label: "POST" },
  { value: "PUT", label: "PUT" },
  { value: "DELETE", label: "DELETE" },
  { value: "PATCH", label: "PATCH" },
];

export function HttpMethodSelect({
  field,
  label = "HTTP Method",
  placeholder = "Select a method",
  className,
  description,
}: HttpMethodSelectProps) {
  return (
    <Field className={className}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
      <Select
        name={field.name}
        onValueChange={(value) => field.handleChange(value as HttpMethod)}
        value={field.state.value}
      >
        <SelectTrigger>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {HTTP_METHODS.map((method) => (
            <SelectItem key={method.value} value={method.value}>
              {method.label}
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
