import { z } from "zod";

export const emailValidator = z.email("Geçersiz e-posta adresi");
