import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "./form-field";
import type { FieldApi } from "./types";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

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
    <FormField
      className={className}
      description={description}
      field={field}
      label={label}
    >
      <Select
        name={field.name}
        onValueChange={(value) => field.handleChange(value)}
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
    </FormField>
  );
}
