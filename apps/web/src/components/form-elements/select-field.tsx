import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "./form-field";
import type { FieldApi } from "./types";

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
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}
