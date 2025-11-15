import z from "zod";

export const emailValidation = z.email("Invalid email address");
export const passwordValidation = z
  .string()
  .min(8, "Password must be at least 8 characters");

export const signInSchema = z.object({
  email: emailValidation,
  password: passwordValidation,
});

export const signUpSchema = z.object({
  email: emailValidation,
  password: passwordValidation,
  name: z.string().min(1, "Name is required"),
});

export const forgotPasswordSchema = z.object({
  email: emailValidation,
});

export const resetPasswordSchema = z.object({
  password: passwordValidation,
  confirmPassword: passwordValidation,
  token: z.string().min(1, "Token is required"),
});

export type SignInSchema = z.infer<typeof signInSchema>;
export type SignUpSchema = z.infer<typeof signUpSchema>;
export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;
