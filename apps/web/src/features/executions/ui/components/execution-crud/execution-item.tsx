import { formatDistanceToNow } from "date-fns";
import { PlayCircleIcon } from "lucide-react";
import EntityItem from "@/components/entity-elements/entity-item";
import type { Execution } from "@/features/executions/types";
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

const getStatusClasses = (status: string) =>
  `rounded px-2 py-0.5 text-xs font-medium ${getStatusColor(status)}`;

export default function ExecutionItem({ data }: ExecutionItemProps) {
  const { mutateAsync: deleteExecution, isPending: isDeleting } =
    useDeleteExecutionMutation();

  const handleRemove = async () => {
    await deleteExecution({ id: data.id });
  };

  const statusDisplay =
    data.status.charAt(0).toUpperCase() + data.status.slice(1);
  const timeDisplay = data.completedAt
    ? `Completed ${formatDistanceToNow(new Date(data.completedAt))} ago`
    : `Started ${formatDistanceToNow(new Date(data.startedAt))} ago`;

  return (
    <EntityItem
      href={`/executions/${data.id}`}
      image={
        <div className="flex size-8 items-center justify-center rounded-md bg-primary/10">
          <PlayCircleIcon className="size-5" />
        </div>
      }
      isRemoving={isDeleting}
      onRemove={handleRemove}
      subtitle={
        <div className="flex items-center gap-2">
          <span>{timeDisplay}</span>
          <span className="text-muted-foreground">•</span>
          <span className={getStatusClasses(data.status)}>{statusDisplay}</span>
        </div>
      }
      title={`Execution ${data.id.slice(0, 8)}`}
    />
  );
}
