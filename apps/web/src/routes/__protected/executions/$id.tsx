import { createFileRoute } from "@tanstack/react-router";
import ExecutionDetail from "@/features/executions/ui/views/execution-detail";
import { trpcClient } from "@/utils/trpc";

export const Route = createFileRoute("/__protected/executions/$id")({
  component: ExecutionDetail,
  loader: async ({ params }) => {
    const { id } = params;
    const { data } = await trpcClient.execution.findById.query({ id });
    return {
      data,
      crumb: "Detail",
    };
  },
});
