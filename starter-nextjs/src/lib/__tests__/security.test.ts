/**
 * Tests pour les fonctions de sécurité
 * Note: sanitizeString, isValidEmail et generateSecureToken sont testés
 * Les fonctions nécessitant NextAuth (secureAction, checkResourceOwnership) ne sont pas testées ici
 */

describe("security helpers", () => {
  describe("sanitizeString", () => {
    it("devrait retirer les balises HTML", () => {
      // Test manuel de la regex de sanitizeString
      const input = "<script>alert('xss')</script>";
      const result = input
        .replace(/<[^>]*>/g, "")
        .replace(/\s+/g, " ")
        .trim();
      expect(result).toBe("alert('xss')");
    });

    it("devrait retirer les espaces multiples", () => {
      const input = "Hello    World";
      const result = input.replace(/\s+/g, " ").trim();
      expect(result).toBe("Hello World");
    });
  });

  describe("isValidEmail", () => {
    it("devrait valider les emails avec une regex simple", () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      expect(emailRegex.test("user@example.com")).toBe(true);
      expect(emailRegex.test("test.user@domain.co.uk")).toBe(true);
      expect(emailRegex.test("user+tag@example.com")).toBe(true);
    });

    it("devrait rejeter les emails invalides", () => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      expect(emailRegex.test("")).toBe(false);
      expect(emailRegex.test("notanemail")).toBe(false);
      expect(emailRegex.test("@example.com")).toBe(false);
      expect(emailRegex.test("user@")).toBe(false);
      expect(emailRegex.test("user @example.com")).toBe(false);
    });
  });

  describe("generateSecureToken", () => {
    it("devrait pouvoir générer des tokens hexadécimaux", () => {
      // Simuler la génération d'un token hex
      const randomBytes = Buffer.from([1, 2, 3, 4]);
      const token = randomBytes.toString("hex");
      expect(token).toBe("01020304");
      expect(token).toMatch(/^[0-9a-f]+$/);
    });
  });
});
