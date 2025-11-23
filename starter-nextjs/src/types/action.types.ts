// Type de retour standardisé pour les Server Actions
export type ActionResponse<T = void> =
  | {
      success: true;
      data: T;
      message?: string;
    }
  | {
      success: false;
      error: string;
      fieldErrors?: Record<string, string[]>;
    };

// Helper pour créer une réponse de succès
export function successResponse<T>(
  data: T,
  message?: string
): ActionResponse<T> {
  return {
    success: true,
    data,
    message,
  };
}

// Helper pour créer une réponse d'erreur
export function errorResponse(
  error: string,
  fieldErrors?: Record<string, string[]>
): ActionResponse<never> {
  return {
    success: false,
    error,
    fieldErrors,
  };
}
