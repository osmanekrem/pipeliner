import { z } from "zod";
import { emailValidator } from "./email";

export const updateUserSchema = z.object({
  id: z.string().min(1, "Kullanıcı ID'si giriniz"),
  name: z
    .string()
    .min(1, "Kullanıcı adını giriniz")
    .max(255, "Kullanıcı adının uzunluğu 255 karakterden fazla olamaz")
    .trim(),
  email: emailValidator,
});

export type UpdateUserSchema = z.infer<typeof updateUserSchema>;
