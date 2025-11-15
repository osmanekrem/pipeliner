import { z } from "zod";
import { emailValidator } from "./email";
import { passwordValidator } from "./password";

export const userCreateSchema = z.object({
  name: z
    .string()
    .min(1, "Kullanıcı adını giriniz")
    .max(255, "Kullanıcı adının uzunluğu 255 karakterden fazla olamaz")
    .trim(),
  email: emailValidator,
  password: passwordValidator,
});

export type UserCreateSchema = z.infer<typeof userCreateSchema>;
