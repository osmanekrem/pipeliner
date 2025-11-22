import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Field, FieldLabel } from "../ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

type SortField = {
  readonly value: string;
  readonly label: string;
};

type SortDirection = "asc" | "desc" | null;

type EntitySortProps = {
  readonly sortBy: SortField["value"] | null;
  readonly sort: SortDirection;
  readonly onSortByChange: (value: SortField["value"]) => void;
  readonly onSortChange: (value: SortDirection) => void;
  readonly onClear: () => void;
  readonly fields: readonly SortField[];
  readonly className?: string;
};

export default function EntitySort({
  sortBy,
  sort,
  onSortByChange,
  onSortChange,
  onClear,
  fields,
  className,
}: EntitySortProps) {
  const hasActiveSort = sortBy != null && sort != null;

  console.log(sortBy, sort);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className={cn(
            "h-9 w-full justify-start gap-2",
            hasActiveSort && "bg-accent",
            className
          )}
          size="default"
          variant="outline"
        >
          <ArrowUpDownIcon className="size-4" />
          {hasActiveSort && (
            <span className="text-xs">
              {fields.find((f) => f.value === sortBy)?.label} (
              {sort === "asc" ? "Asc" : "Desc"})
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[400px] p-4">
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel>Sort by</FieldLabel>
              <Select
                onValueChange={(value) => onSortByChange(value)}
                value={sortBy || ""}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select field" />
                </SelectTrigger>
                <SelectContent>
                  {fields.map((field) => (
                    <SelectItem key={field.value} value={field.value}>
                      {field.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Direction</FieldLabel>
              <Select
                onValueChange={(value) => onSortChange(value as "asc" | "desc")}
                value={sort || ""}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select direction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">
                    <div className="flex items-center gap-2">
                      <ArrowUpIcon className="size-4" />
                      <span>Asc</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="desc">
                    <div className="flex items-center gap-2">
                      <ArrowDownIcon className="size-4" />
                      <span>Desc</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          {hasActiveSort && (
            <Button
              className="w-full"
              onClick={onClear}
              size="sm"
              variant="outline"
            >
              Clear sort
            </Button>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
