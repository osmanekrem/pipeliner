import { differenceInSeconds, formatDistanceToNow } from "date-fns";
import EntityItem from "@/components/entity-elements/entity-item";
import type { Execution } from "@/features/executions/types";
import { cn } from "@/lib/utils";
import { useDeleteExecutionMutation } from "../../../lib/mutations";
import { getStatusColor } from "../../../utils/get-status-color";
import StatusIcon from "../status-icon";

type ExecutionItemProps = {
  readonly data: Execution;
};

export default function ExecutionItem({ data }: ExecutionItemProps) {
  const { mutateAsync: deleteExecution, isPending: isDeleting } =
    useDeleteExecutionMutation();

  const handleRemove = async () => {
    await deleteExecution({ id: data.id });
  };

  const timeDisplay = data.completedAt
    ? `Completed ${formatDistanceToNow(new Date(data.completedAt))} ago`
    : `Started ${formatDistanceToNow(new Date(data.startedAt))} ago`;

  const duration = data.completedAt
    ? differenceInSeconds(data.completedAt, data.startedAt)
    : null;

  return (
    <EntityItem
      href={`/executions/${data.id}`}
      image={
        <div
          className={cn(
            "flex size-8 items-center justify-center rounded-md",
            getStatusColor(data.status)
          )}
        >
          <StatusIcon status={data.status} />
        </div>
      }
      isRemoving={isDeleting}
      onRemove={handleRemove}
      subtitle={
        <div className="flex items-center gap-2">
          <span>{timeDisplay}</span>
          <span className="text-muted-foreground">•</span>
          <span>{duration ? `${duration}s` : "Running..."}</span>
        </div>
      }
      title={`Execution for ${data.pipelineName} (${data.id.slice(0, 8)}...)`}
    />
  );
}
