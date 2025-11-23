import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

/**
 * Récupérer l'utilisateur actuellement connecté
 * Utiliser dans les Server Components
 */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user;
}

/**
 * Requiert une authentification
 * Redirige vers /auth/signin si non connecté
 */
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/signin");
  }

  return user;
}

/**
 * Requiert un rôle ADMIN
 * Redirige vers / si non admin
 */
export async function requireAdmin() {
  const user = await requireAuth();

  if (user.role !== "ADMIN") {
    redirect("/");
  }

  return user;
}

/**
 * Vérifier si l'utilisateur est connecté
 */
export async function isAuthenticated(): Promise<boolean> {
  const user = await getCurrentUser();
  return !!user;
}

/**
 * Vérifier si l'utilisateur est admin
 */
export async function isAdmin(): Promise<boolean> {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}
