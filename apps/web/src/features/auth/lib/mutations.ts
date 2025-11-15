import { mutationOptions } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryClient } from "@/utils/trpc";
import { forgotPassword, resetPassword, signIn } from "./actions";

export const signInMutationOptions = mutationOptions({
  mutationFn: signIn,
  onSuccess: () => {
    queryClient.resetQueries();
  },
});

export const forgotPasswordMutationOptions = mutationOptions({
  mutationFn: forgotPassword,
  onSuccess: () => {
    toast.success("Şifre Sıfırlama E-postası gönderildi");
  },
  onError: () => {
    toast.error("Şifre Sıfırlama E-postası gönderilirken bir hata oluştu");
  },
});
export const resetPasswordMutationOptions = mutationOptions({
  mutationFn: resetPassword,
  onSuccess: () => {
    toast.success("Şifre Sıfırlama işlemi başarıyla tamamlandı");
  },
  onError: () => {
    toast.error("Şifre Sıfırlama işlemi başarısız oldu");
  },
});
