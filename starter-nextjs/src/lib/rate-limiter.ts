/**
 * Rate Limiter In-Memory
 * Simple système de rate limiting sans dépendance externe
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

class RateLimiter {
  private limits: Map<string, RateLimitEntry> = new Map();

  /**
   * Vérifier si une clé est rate limited
   * @param key - Identifiant unique (IP, userId, etc.)
   * @param maxRequests - Nombre max de requêtes
   * @param windowMs - Fenêtre de temps en millisecondes
   * @returns true si autorisé, false si rate limited
   */
  check(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    const entry = this.limits.get(key);

    // Première requête ou fenêtre expirée
    if (!entry || now > entry.resetAt) {
      this.limits.set(key, {
        count: 1,
        resetAt: now + windowMs,
      });
      return true;
    }

    // Incrémenter le compteur
    entry.count++;

    // Vérifier si la limite est dépassée
    if (entry.count > maxRequests) {
      return false;
    }

    return true;
  }

  /**
   * Réinitialiser une clé
   */
  reset(key: string): void {
    this.limits.delete(key);
  }

  /**
   * Nettoyer les entrées expirées (à appeler périodiquement)
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.limits.entries()) {
      if (now > entry.resetAt) {
        this.limits.delete(key);
      }
    }
  }
}

// Instance singleton
const rateLimiter = new RateLimiter();

// Nettoyer toutes les 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(() => rateLimiter.cleanup(), 5 * 60 * 1000);
}

export default rateLimiter;

// Limites par défaut
export const RATE_LIMITS = {
  // Authentification
  LOGIN: { maxRequests: 5, windowMs: 60 * 60 * 1000 }, // 5 par heure
  SIGNUP: { maxRequests: 3, windowMs: 60 * 60 * 1000 }, // 3 par heure

  // Server Actions
  MUTATION: { maxRequests: 10, windowMs: 60 * 1000 }, // 10 par minute
  QUERY: { maxRequests: 30, windowMs: 60 * 1000 }, // 30 par minute

  // API
  API_GENERAL: { maxRequests: 100, windowMs: 60 * 1000 }, // 100 par minute
};
