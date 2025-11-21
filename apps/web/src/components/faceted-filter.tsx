import { ChevronDownIcon } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type FacetedFilterOption = {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
};

export type FacetedFilterProps = {
  readonly title: string;
  readonly options: FacetedFilterOption[];
  readonly selectedValues?: string[];
  readonly onSelectionChange: (values: string[]) => void;
  readonly className?: string;
};

export function FacetedFilter({
  title,
  options,
  selectedValues = [],
  onSelectionChange,
  className,
}: FacetedFilterProps) {
  const [open, setOpen] = React.useState(false);

  const handleToggle = (value: string) => {
    const newValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onSelectionChange(newValues);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSelectionChange([]);
  };

  const selectedCount = selectedValues.length;
  const hasSelection = selectedCount > 0;

  return (
    <div className={cn("relative", className)}>
      <DropdownMenu onOpenChange={setOpen} open={open}>
        <DropdownMenuTrigger asChild>
          <Button
            className={cn(
              "h-9 w-full justify-between sm:w-[200px]",
              hasSelection && "border-primary"
            )}
            variant="outline"
          >
            <span>{hasSelection ? `${title} (${selectedCount})` : title}</span>
            <ChevronDownIcon className="size-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[200px] p-0">
          <div className="flex items-center justify-between border-b px-3 py-2">
            <span className="font-medium text-sm">{title}</span>
            {hasSelection && (
              <Button
                className="h-6 px-2 text-xs"
                onClick={handleClear}
                size="sm"
                variant="ghost"
              >
                Clear
              </Button>
            )}
          </div>
          <div className="max-h-[300px] overflow-y-auto p-1">
            {options.length === 0 ? (
              <div className="px-2 py-1.5 text-muted-foreground text-sm">
                No options available
              </div>
            ) : (
              options.map((option) => {
                const isSelected = selectedValues.includes(option.value);
                const Icon = option.icon;

                return (
                  <button
                    className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                    key={option.value}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleToggle(option.value);
                    }}
                    type="button"
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={() => handleToggle(option.value)}
                    />
                    {Icon && <Icon className="size-4 text-muted-foreground" />}
                    <span className="flex-1">{option.label}</span>
                  </button>
                );
              })
            )}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
