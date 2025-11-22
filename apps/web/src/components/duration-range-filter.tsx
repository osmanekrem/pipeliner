import { ChevronDownIcon, ClockIcon, XIcon } from "lucide-react";
import React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type DurationRangeFilterProps = {
  readonly title: string;
  readonly minDuration?: number | null;
  readonly maxDuration?: number | null;
  readonly onMinDurationChange: (duration: number | null) => void;
  readonly onMaxDurationChange: (duration: number | null) => void;
  readonly onClear: () => void;
  readonly className?: string;
};

export function DurationRangeFilter({
  title,
  minDuration,
  maxDuration,
  onMinDurationChange,
  onMaxDurationChange,
  onClear,
  className,
}: DurationRangeFilterProps) {
  const [open, setOpen] = React.useState(false);
  const hasSelection =
    (minDuration !== null && minDuration !== undefined) ||
    (maxDuration !== null && maxDuration !== undefined);

  const handleMinDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = value ? Number.parseInt(value, 10) : null;
    onMinDurationChange(numValue && !isNaN(numValue) ? numValue : null);
  };

  const handleMaxDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numValue = value ? Number.parseInt(value, 10) : null;
    onMaxDurationChange(numValue && !isNaN(numValue) ? numValue : null);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClear();
  };

  const getDisplayText = () => {
    if (
      minDuration !== null &&
      minDuration !== undefined &&
      maxDuration !== null &&
      maxDuration !== undefined
    ) {
      return `${title} (${minDuration}s - ${maxDuration}s)`;
    }
    if (minDuration !== null && minDuration !== undefined) {
      return `${title} (≥ ${minDuration}s)`;
    }
    if (maxDuration !== null && maxDuration !== undefined) {
      return `${title} (≤ ${maxDuration}s)`;
    }
    return title;
  };

  return (
    <div className={cn("relative", className)}>
      <DropdownMenu onOpenChange={setOpen} open={open}>
        <DropdownMenuTrigger asChild>
          <Button
            className={cn(
              "h-9 w-full justify-between",
              hasSelection && "border-primary"
            )}
            variant="outline"
          >
            <span className="truncate">{getDisplayText()}</span>
            <ChevronDownIcon className="size-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[350px] p-0">
          <div className="flex items-center justify-between border-b px-3 py-2">
            <div className="flex items-center gap-2">
              <ClockIcon className="size-4 text-muted-foreground" />
              <span className="font-medium text-sm">{title}</span>
            </div>
            {hasSelection && (
              <Button
                className="h-6 px-2 text-xs"
                onClick={handleClear}
                size="sm"
                variant="ghost"
              >
                <XIcon className="size-3" />
                Clear
              </Button>
            )}
          </div>
          <div className="p-4">
            <div className="flex flex-col gap-4">
              <Field>
                <FieldLabel>Min Duration (seconds)</FieldLabel>
                <Input
                  className="w-full"
                  min="0"
                  onChange={handleMinDurationChange}
                  placeholder="0"
                  type="number"
                  value={minDuration ?? ""}
                />
              </Field>
              <Field>
                <FieldLabel>Max Duration (seconds)</FieldLabel>
                <Input
                  className="w-full"
                  min={
                    minDuration !== null && minDuration !== undefined
                      ? minDuration
                      : "0"
                  }
                  onChange={handleMaxDurationChange}
                  placeholder="No limit"
                  type="number"
                  value={maxDuration ?? ""}
                />
              </Field>
            </div>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
