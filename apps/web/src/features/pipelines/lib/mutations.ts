import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { queryClient, trpc } from "@/utils/trpc";

export const useCreatePipelineMutation = () => {
  const navigate = useNavigate();
  return useMutation(
    trpc.pipeline.create.mutationOptions({
      onSuccess: (data) => {
        toast.success(data.message);
        navigate({ to: "/pipelines/$id", params: { id: data.data.id } });
        queryClient.invalidateQueries({ queryKey: ["pipelines"] });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );
};

export const useDeletePipelineMutation = () =>
  useMutation(
    trpc.pipeline.delete.mutationOptions({
      onSuccess: (data) => {
        toast.success("Pipeline deleted");
        queryClient.invalidateQueries({ queryKey: ["pipelines"] });
        queryClient.invalidateQueries({
          queryKey: ["pipelines", data.data.id],
        });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );

export const useUpdatePipelineMutation = () =>
  useMutation(
    trpc.pipeline.update.mutationOptions({
      onSuccess: (data) => {
        toast.success("Pipeline updated");
        queryClient.invalidateQueries({ queryKey: ["pipelines"] });
        queryClient.invalidateQueries({
          queryKey: ["pipelines", data.data.id],
        });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );

export const useUpdatePipelineRelationsMutation = () =>
  useMutation(
    trpc.pipeline.updateRelations.mutationOptions({
      onSuccess: (data) => {
        toast.success("Pipeline relations updated");
        queryClient.invalidateQueries({
          queryKey: ["pipelines", "findByIdWithRelations", data.data.id],
        });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );

export const useExecutePipelineMutation = () =>
  useMutation(
    trpc.realtime.executePipeline.mutationOptions({
      onSuccess: (data) => {
        toast.success("Pipeline executed");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );
