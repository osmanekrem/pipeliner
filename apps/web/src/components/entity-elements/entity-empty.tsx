import { PackageOpenIcon, PlusIcon } from "lucide-react";
import { Button } from "../ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../ui/empty";

export type EntityEmptyProps = {
  message?: string;
  onNew?: () => void;
  disabled?: boolean;
  entity?: string;
};

export default function EntityEmpty({
  message,
  entity,
  onNew,
  disabled,
}: EntityEmptyProps) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <PackageOpenIcon />
        </EmptyMedia>
      </EmptyHeader>
      <EmptyTitle>{entity ? `No ${entity}s` : "No data"}</EmptyTitle>
      {!!message && <EmptyDescription>{message}</EmptyDescription>}
      {!!onNew && (
        <EmptyContent>
          <Button disabled={disabled} onClick={onNew}>
            <PlusIcon className="size-4" />
            Add {entity ?? "item"}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
