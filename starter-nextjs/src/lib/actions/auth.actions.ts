"use server";

import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import type { ActionResponse } from "@/types/action.types";
import { successResponse, errorResponse } from "@/types/action.types";
import rateLimiter, { RATE_LIMITS } from "@/lib/rate-limiter";
import { headers } from "next/headers";
import { logAuth, logError } from "@/lib/logger";

/**
 * Récupérer l'IP du client
 */
async function getClientIP(): Promise<string> {
  const headersList = await headers();
  const forwardedFor = headersList.get("x-forwarded-for");
  const realIp = headersList.get("x-real-ip");

  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  if (realIp) {
    return realIp;
  }

  return "unknown";
}

export async function loginWithCredentials(
  email: string,
  password: string
): Promise<ActionResponse<void>> {
  try {
    // Rate limiting par IP
    const ip = await getClientIP();
    const rateLimitKey = `login:${ip}`;

    if (
      !rateLimiter.check(
        rateLimitKey,
        RATE_LIMITS.LOGIN.maxRequests,
        RATE_LIMITS.LOGIN.windowMs
      )
    ) {
      logAuth("failure", undefined, { reason: "rate_limit", ip, email });
      return errorResponse(
        "Trop de tentatives de connexion. Réessayez dans une heure."
      );
    }

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    logAuth("login", email, { method: "credentials", ip });
    return successResponse(undefined, "Connexion réussie");
  } catch (error) {
    if (error instanceof AuthError) {
      logAuth("failure", email, { reason: error.type, method: "credentials" });
      switch (error.type) {
        case "CredentialsSignin":
          return errorResponse("Email ou mot de passe invalide");
        default:
          return errorResponse("Une erreur est survenue lors de la connexion");
      }
    }
    logError(error, { action: "loginWithCredentials", email });
    return errorResponse("Une erreur est survenue");
  }
}

export async function loginWithGoogle(): Promise<ActionResponse<void>> {
  try {
    // Rate limiting par IP
    const ip = await getClientIP();
    const rateLimitKey = `google-login:${ip}`;

    if (
      !rateLimiter.check(
        rateLimitKey,
        RATE_LIMITS.LOGIN.maxRequests,
        RATE_LIMITS.LOGIN.windowMs
      )
    ) {
      logAuth("failure", undefined, {
        reason: "rate_limit",
        ip,
        method: "google",
      });
      return errorResponse("Trop de tentatives. Réessayez plus tard.");
    }

    await signIn("google", {
      redirectTo: "/dashboard",
    });

    logAuth("login", undefined, { method: "google", ip });
    return successResponse(undefined, "Redirection vers Google...");
  } catch (error) {
    logError(error, { action: "loginWithGoogle" });
    return errorResponse(
      "Une erreur est survenue lors de la connexion avec Google"
    );
  }
}
