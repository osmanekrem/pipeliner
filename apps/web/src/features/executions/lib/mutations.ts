import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient, trpc } from "@/utils/trpc";

export const useDeleteExecutionMutation = () =>
  useMutation(
    trpc.execution.delete.mutationOptions({
      onSuccess: (data) => {
        toast.success("Execution deleted");
        queryClient.invalidateQueries({ queryKey: ["executions"] });
        queryClient.invalidateQueries({
          queryKey: ["executions", data.data.id],
        });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );

