import { getCurrentUser } from "./auth-helpers";
import type { ActionResponse } from "@/types/action.types";
import { errorResponse } from "@/types/action.types";
import rateLimiter, { RATE_LIMITS } from "./rate-limiter";

/**
 * Wrapper pour sécuriser une Server Action
 * Vérifie l'authentification et applique le rate limiting
 */
export async function secureAction<T>(
  handler: () => Promise<ActionResponse<T>>,
  options?: {
    requireAuth?: boolean;
    requireAdmin?: boolean;
    rateLimitKey?: string;
    rateLimitType?: keyof typeof RATE_LIMITS;
  }
): Promise<ActionResponse<T>> {
  const {
    requireAuth = true,
    requireAdmin = false,
    rateLimitKey,
    rateLimitType = "MUTATION",
  } = options || {};

  try {
    // Vérification de l'authentification
    if (requireAuth || requireAdmin) {
      const user = await getCurrentUser();

      if (!user) {
        return errorResponse("Non authentifié") as ActionResponse<T>;
      }

      if (requireAdmin && user.role !== "ADMIN") {
        return errorResponse(
          "Non autorisé - rôle ADMIN requis"
        ) as ActionResponse<T>;
      }

      // Rate limiting par utilisateur
      if (rateLimitKey) {
        const key = `${rateLimitType.toLowerCase()}:${user.id}:${rateLimitKey}`;
        const limit = RATE_LIMITS[rateLimitType];

        if (!rateLimiter.check(key, limit.maxRequests, limit.windowMs)) {
          return errorResponse(
            "Trop de requêtes. Réessayez plus tard."
          ) as ActionResponse<T>;
        }
      }
    }

    // Exécuter l'action
    return await handler();
  } catch (error) {
    console.error("Secure action error:", error);
    return errorResponse("Une erreur est survenue") as ActionResponse<T>;
  }
}

/**
 * Vérifier si l'utilisateur a la permission de modifier une ressource
 */
export async function checkResourceOwnership(
  resourceUserId: string,
  options?: { allowAdmin?: boolean }
): Promise<{
  allowed: boolean;
  user: Awaited<ReturnType<typeof getCurrentUser>>;
}> {
  const { allowAdmin = true } = options || {};
  const user = await getCurrentUser();

  if (!user) {
    return { allowed: false, user: undefined };
  }

  // L'utilisateur possède la ressource
  if (user.id === resourceUserId) {
    return { allowed: true, user };
  }

  // Admin peut tout modifier
  if (allowAdmin && user.role === "ADMIN") {
    return { allowed: true, user };
  }

  return { allowed: false, user };
}

/**
 * Sanitize une string pour éviter les injections
 */
export function sanitizeString(input: string): string {
  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "") // Remove scripts
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, ""); // Remove event handlers
}

/**
 * Valider un email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Générer un token aléatoire sécurisé
 */
export function generateSecureToken(length: number = 32): string {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let token = "";
  for (let i = 0; i < length; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}
