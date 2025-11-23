"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import {
  createUserSchema,
  updateUserSchema,
} from "@/lib/validations/user.validation";
import type { ActionResponse } from "@/types/action.types";
import { successResponse, errorResponse } from "@/types/action.types";
import type { User } from "@/types/user.types";
import { getCurrentUser } from "@/lib/auth-helpers";
import { logAction, logError } from "@/lib/logger";

/**
 * Créer un nouvel utilisateur
 * Accessible uniquement aux ADMIN
 */
export async function createUser(data: unknown): Promise<ActionResponse<User>> {
  try {
    // Vérifier l'authentification et le rôle
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      logAction("user.create", {
        status: "failure",
        reason: "unauthenticated",
      });
      return errorResponse("Non authentifié");
    }
    if (currentUser.role !== "ADMIN") {
      logAction("user.create", {
        status: "failure",
        userId: currentUser.id,
        reason: "unauthorized",
        role: currentUser.role,
      });
      return errorResponse("Non autorisé - rôle ADMIN requis");
    }

    // Validation des données avec Zod
    const validatedData = createUserSchema.parse(data);

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      logAction("user.create", {
        status: "failure",
        adminId: currentUser.id,
        reason: "duplicate_email",
        email: validatedData.email,
      });
      return errorResponse("Un utilisateur avec cet email existe déjà");
    }

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: validatedData,
    });

    // Revalider la page des utilisateurs
    revalidatePath("/users");

    logAction("user.create", {
      status: "success",
      adminId: currentUser.id,
      createdUserId: user.id,
      email: user.email,
    });

    return successResponse(user, "Utilisateur créé avec succès");
  } catch (error) {
    logError(error, { action: "createUser", data });
    if (error instanceof Error) {
      return errorResponse(error.message);
    }
    return errorResponse(
      "Une erreur est survenue lors de la création de l'utilisateur"
    );
  }
}

/**
 * Mettre à jour un utilisateur
 * Les utilisateurs peuvent mettre à jour leur propre profil
 * Les ADMIN peuvent mettre à jour n'importe quel utilisateur
 */
export async function updateUser(
  id: string,
  data: unknown
): Promise<ActionResponse<User>> {
  try {
    // Vérifier l'authentification
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      logAction("user.update", {
        status: "failure",
        reason: "unauthenticated",
        targetUserId: id,
      });
      return errorResponse("Non authentifié");
    }

    // Vérifier les permissions
    if (currentUser.id !== id && currentUser.role !== "ADMIN") {
      logAction("user.update", {
        status: "failure",
        userId: currentUser.id,
        targetUserId: id,
        reason: "unauthorized",
      });
      return errorResponse("Non autorisé");
    }

    // Validation des données avec Zod
    const validatedData = updateUserSchema.parse(data);

    // Vérifier si l'utilisateur existe
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return errorResponse("Utilisateur introuvable");
    }

    // Si l'email change, vérifier qu'il n'est pas déjà utilisé
    if (validatedData.email && validatedData.email !== existingUser.email) {
      const emailTaken = await prisma.user.findUnique({
        where: { email: validatedData.email },
      });

      if (emailTaken) {
        return errorResponse("Cet email est déjà utilisé");
      }
    }

    // Mettre à jour l'utilisateur
    const updatedUser = await prisma.user.update({
      where: { id },
      data: validatedData,
    });

    // Revalider les pages
    revalidatePath("/users");
    revalidatePath(`/users/${id}`);

    logAction("user.update", {
      status: "success",
      userId: currentUser.id,
      targetUserId: id,
      fields: Object.keys(validatedData),
    });

    return successResponse(updatedUser, "Utilisateur mis à jour avec succès");
  } catch (error) {
    logError(error, { action: "updateUser", id, data });
    if (error instanceof Error) {
      return errorResponse(error.message);
    }
    return errorResponse(
      "Une erreur est survenue lors de la mise à jour de l'utilisateur"
    );
  }
}

/**
 * Supprimer un utilisateur
 * Accessible uniquement aux ADMIN
 */
export async function deleteUser(id: string): Promise<ActionResponse<void>> {
  try {
    // Vérifier l'authentification et le rôle
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      logAction("user.delete", {
        status: "failure",
        reason: "unauthenticated",
        targetUserId: id,
      });
      return errorResponse("Non authentifié");
    }
    if (currentUser.role !== "ADMIN") {
      logAction("user.delete", {
        status: "failure",
        userId: currentUser.id,
        targetUserId: id,
        reason: "unauthorized",
      });
      return errorResponse("Non autorisé - rôle ADMIN requis");
    }

    // Empêcher la suppression de son propre compte
    if (currentUser.id === id) {
      logAction("user.delete", {
        status: "failure",
        userId: currentUser.id,
        reason: "self_deletion",
      });
      return errorResponse("Vous ne pouvez pas supprimer votre propre compte");
    }

    // Vérifier si l'utilisateur existe
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return errorResponse("Utilisateur introuvable");
    }

    // Supprimer l'utilisateur
    await prisma.user.delete({
      where: { id },
    });

    // Revalider la page des utilisateurs
    revalidatePath("/users");

    logAction("user.delete", {
      status: "success",
      adminId: currentUser.id,
      deletedUserId: id,
    });

    return successResponse(undefined, "Utilisateur supprimé avec succès");
  } catch (error) {
    logError(error, { action: "deleteUser", id });
    if (error instanceof Error) {
      return errorResponse(error.message);
    }
    return errorResponse(
      "Une erreur est survenue lors de la suppression de l'utilisateur"
    );
  }
}

/**
 * Récupérer un utilisateur par ID
 * Accessible à tous les utilisateurs authentifiés
 */
export async function getUserById(id: string): Promise<ActionResponse<User>> {
  try {
    // Vérifier l'authentification
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      logAction("user.get", {
        status: "failure",
        reason: "unauthenticated",
        targetUserId: id,
      });
      return errorResponse("Non authentifié");
    }

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      logAction("user.get", {
        status: "failure",
        userId: currentUser.id,
        targetUserId: id,
        reason: "not_found",
      });
      return errorResponse("Utilisateur introuvable");
    }

    logAction("user.get", {
      status: "success",
      userId: currentUser.id,
      targetUserId: id,
    });

    return successResponse(user);
  } catch (error) {
    logError(error, { action: "getUserById", id });
    if (error instanceof Error) {
      return errorResponse(error.message);
    }
    return errorResponse(
      "Une erreur est survenue lors de la récupération de l'utilisateur"
    );
  }
}

/**
 * Récupérer tous les utilisateurs
 * Accessible à tous les utilisateurs authentifiés
 */
export async function getUsers(): Promise<ActionResponse<User[]>> {
  try {
    // Vérifier l'authentification
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      logAction("user.list", { status: "failure", reason: "unauthenticated" });
      return errorResponse("Non authentifié");
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });

    logAction("user.list", {
      status: "success",
      userId: currentUser.id,
      count: users.length,
    });

    return successResponse(users);
  } catch (error) {
    logError(error, { action: "getUsers" });
    if (error instanceof Error) {
      return errorResponse(error.message);
    }
    return errorResponse(
      "Une erreur est survenue lors de la récupération des utilisateurs"
    );
  }
}
