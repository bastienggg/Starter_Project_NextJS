// User types and interfaces
export type { User, UserRole } from "@/generated/prisma";

export interface CreateUserData {
  email: string;
  name?: string;
  password?: string;
  image?: string;
  role?: "USER" | "ADMIN";
}

export interface UpdateUserData {
  name?: string;
  email?: string;
  image?: string;
  role?: "USER" | "ADMIN";
}
