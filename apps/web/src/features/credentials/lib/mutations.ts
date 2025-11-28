import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { queryClient, trpc } from "@/utils/trpc";

export const useCreateCredentialMutation = () => {
  const navigate = useNavigate();
  return useMutation(
    trpc.credential.create.mutationOptions({
      onSuccess: (data) => {
        toast.success(data.message);
        navigate({ to: "/credentials/$id", params: { id: data.data.id } });
        queryClient.invalidateQueries({ queryKey: ["credentials"] });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );
};

export const useDeleteCredentialMutation = () =>
  useMutation(
    trpc.credential.delete.mutationOptions({
      onSuccess: (data) => {
        toast.success("Credential deleted");
        queryClient.invalidateQueries({ queryKey: ["credentials"] });
        queryClient.invalidateQueries({
          queryKey: ["credentials", data.data.id],
        });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );

export const useUpdateCredentialMutation = () =>
  useMutation(
    trpc.credential.update.mutationOptions({
      onSuccess: (data) => {
        toast.success("Credential updated");
        queryClient.invalidateQueries({ queryKey: ["credentials"] });
        queryClient.invalidateQueries({
          queryKey: ["credentials", data.data.id],
        });
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );
