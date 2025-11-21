import type { ExecutionStatusSchema } from "@osman-boru/validation";
import { differenceInSeconds, formatDistanceToNow } from "date-fns";
import { CheckCircleIcon, Loader2Icon, XCircleIcon } from "lucide-react";
import EntityItem from "@/components/entity-elements/entity-item";
import type { Execution } from "@/features/executions/types";
import { cn } from "@/lib/utils";
import { useDeleteExecutionMutation } from "../../../lib/mutations";

type ExecutionItemProps = {
  readonly data: Execution;
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "success":
      return "bg-green-500/10 text-green-500";
    case "failed":
      return "bg-red-500/10 text-red-500";
    case "running":
      return "bg-blue-500/10 text-blue-500";
    default:
      return "bg-gray-500/10 text-gray-500";
  }
};

const getStatusIcon = (status: ExecutionStatusSchema) => {
  switch (status) {
    case "success":
      return <CheckCircleIcon className="size-5" />;
    case "failed":
      return <XCircleIcon className="size-5" />;
    case "running":
      return <Loader2Icon className="size-5 animate-spin" />;
    default:
      return null;
  }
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
          {getStatusIcon(data.status)}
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
