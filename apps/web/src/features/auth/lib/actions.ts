import { authClient } from "@/lib/auth-client";
import type {
  ForgotPasswordSchema,
  ResetPasswordSchema,
  SignInSchema,
} from "../schemas";

export async function signIn(data: SignInSchema) {
  const { error, data: response } = await authClient.signIn.email({
    email: data.email,
    password: data.password,
  });

  if (error) {
    if (error.code === "INVALID_EMAIL_OR_PASSWORD") {
      throw new Error("Hatalı e-posta veya şifre");
    }
    throw new Error(error.message);
  }

  return response;
}

export async function forgotPassword(data: ForgotPasswordSchema) {
  const { error } = await authClient.forgetPassword({
    email: data.email,
    redirectTo: `${import.meta.env.VITE_WEB_URL}/reset-password`,
  });

  if (error) {
    throw new Error("Şifre sıfırlama işlemi başarısız oldu");
  }
}

export async function resetPassword(data: ResetPasswordSchema) {
  const { error } = await authClient.resetPassword({
    newPassword: data.password,
    token: data.token,
  });

  if (error) {
    throw new Error(`Şifre sıfırlama işlemi başarısız oldu: ${error.message}`);
  }
}
