import { CalendarIcon, ChevronDownIcon, XIcon } from "lucide-react";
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
export type DateRangeFilterProps = {
  readonly title: string;
  readonly startDate?: string | null;
  readonly endDate?: string | null;
  readonly onStartDateChange: (date: string | null) => void;
  readonly onEndDateChange: (date: string | null) => void;
  readonly onClear: () => void;
  readonly className?: string;
};

export function DateRangeFilter({
  title,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClear,
  className,
}: DateRangeFilterProps) {
  const [open, setOpen] = React.useState(false);
  const hasSelection = startDate || endDate;

  const handleStartDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    onStartDateChange(value || null);
  };

  const handleEndDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    onEndDateChange(value || null);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClear();
  };

  const getDisplayText = () => {
    if (startDate && endDate) {
      return `${title} (${startDate} - ${endDate})`;
    }
    if (startDate) {
      return `${title} (from ${startDate})`;
    }
    if (endDate) {
      return `${title} (until ${endDate})`;
    }
    return title;
  };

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
            <span className="truncate">{getDisplayText()}</span>
            <ChevronDownIcon className="size-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[350px] p-0">
          <div className="flex items-center justify-between border-b px-3 py-2">
            <div className="flex items-center gap-2">
              <CalendarIcon className="size-4 text-muted-foreground" />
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
                <FieldLabel>Start Date & Time</FieldLabel>
                <Input
                  className="w-full"
                  max="9999-12-31T23:59"
                  min="1900-01-01T00:00"
                  onChange={handleStartDateChange}
                  type="datetime-local"
                  value={startDate || ""}
                />
              </Field>
              <Field>
                <FieldLabel>End Date & Time</FieldLabel>
                <Input
                  className="w-full"
                  max="9999-12-31T23:59"
                  min={startDate || "1900-01-01T00:00"}
                  onChange={handleEndDateChange}
                  type="datetime-local"
                  value={endDate || ""}
                />
              </Field>
            </div>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
