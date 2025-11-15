import { Link } from "@tanstack/react-router";
import { PlusIcon } from "lucide-react";
import { Button } from "../ui/button";

export type EntityHeaderProps = {
  title: string;
  description?: string;
  newButtonLabel?: string;
  disabled?: boolean;
  isCreating?: boolean;
} & (
  | {
      onNew: () => void;
      newButtonHref?: never;
    }
  | {
      onNew?: never;
      newButtonHref: string;
    }
  | {
      onNew?: never;
      newButtonHref?: never;
    }
);

export default function EntityHeader({
  title,
  description,
  newButtonLabel,
  disabled,
  isCreating,
  onNew,
  newButtonHref,
}: EntityHeaderProps) {
  return (
    <div className="flex flex-row items-center justify-between gap-x-4">
      <div className="flex flex-col">
        <h1 className="font-semibold text-lg md:text-xl">{title}</h1>
        {description && (
          <p className="text-muted-foreground text-xs md:text-sm">
            {description}
          </p>
        )}
      </div>
      {onNew && !newButtonHref && (
        <Button
          disabled={disabled || isCreating}
          onClick={onNew}
          size="sm"
          variant="default"
        >
          <PlusIcon className="size-4" />
          {newButtonLabel}
        </Button>
      )}
      {!onNew && newButtonHref && (
        <Button asChild size="sm" variant="default">
          <PlusIcon className="size-4" />
          <Link to={newButtonHref}>{newButtonLabel}</Link>
        </Button>
      )}
    </div>
  );
}
