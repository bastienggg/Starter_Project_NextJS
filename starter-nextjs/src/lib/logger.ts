import pino from "pino";

// Configuration selon l'environnement
const isDevelopment = process.env.NODE_ENV !== "production";

// Créer le logger
const logger = pino({
  level: process.env.LOG_LEVEL || (isDevelopment ? "debug" : "info"),
  transport: isDevelopment
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "HH:MM:ss",
          ignore: "pid,hostname",
        },
      }
    : undefined, // JSON en production
  base: {
    env: process.env.NODE_ENV || "development",
  },
});

// Helper pour logger les Server Actions
export function logAction(action: string, data?: Record<string, unknown>) {
  logger.info({ action, ...data }, `Server Action: ${action}`);
}

// Helper pour logger les erreurs
export function logError(
  error: Error | unknown,
  context?: Record<string, unknown>
) {
  if (error instanceof Error) {
    logger.error(
      {
        error: {
          message: error.message,
          stack: error.stack,
          name: error.name,
        },
        ...context,
      },
      `Error: ${error.message}`
    );
  } else {
    logger.error({ error, ...context }, "Unknown error");
  }
}

// Helper pour logger l'authentification
export function logAuth(
  event: "login" | "logout" | "signup" | "failure",
  userId?: string,
  details?: Record<string, unknown>
) {
  logger.info(
    {
      authEvent: event,
      userId,
      ...details,
    },
    `Auth: ${event}`
  );
}

// Helper pour logger les requêtes API
export function logRequest(
  method: string,
  path: string,
  status: number,
  duration?: number
) {
  logger.info(
    {
      http: {
        method,
        path,
        status,
        duration,
      },
    },
    `${method} ${path} - ${status}`
  );
}

export default logger;
