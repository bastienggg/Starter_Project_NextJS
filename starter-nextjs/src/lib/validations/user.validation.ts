import { z } from "zod";

// Schema pour créer un utilisateur
export const createUserSchema = z.object({
  email: z.string().email("Email invalide"),
  name: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .optional(),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères")
    .optional(),
  image: z.string().url("URL d'image invalide").optional(),
  role: z.enum(["USER", "ADMIN"]).default("USER"),
});

// Schema pour mettre à jour un utilisateur
export const updateUserSchema = z.object({
  email: z.string().email("Email invalide").optional(),
  name: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .optional(),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères")
    .optional(),
  image: z.string().url("URL d'image invalide").optional(),
  role: z.enum(["USER", "ADMIN"]).optional(),
});

// Types inférés depuis les schemas
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
