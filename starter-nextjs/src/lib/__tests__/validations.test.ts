/**
 * Tests pour les validations Zod
 */

import {
  createUserSchema,
  updateUserSchema,
} from "../validations/user.validation";
import { ZodError } from "zod";

describe("User Validations", () => {
  describe("createUserSchema", () => {
    it("devrait valider un utilisateur valide", () => {
      const validUser = {
        name: "John Doe",
        email: "john@example.com",
      };

      const result = createUserSchema.safeParse(validUser);
      expect(result.success).toBe(true);
    });

    it("devrait rejeter un email invalide", () => {
      const invalidUser = {
        name: "John Doe",
        email: "not-an-email",
      };

      const result = createUserSchema.safeParse(invalidUser);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain("email");
      }
    });

    it("devrait rejeter un nom vide", () => {
      const invalidUser = {
        name: "",
        email: "john@example.com",
      };

      const result = createUserSchema.safeParse(invalidUser);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContain("name");
      }
    });

    it("devrait rejeter si des champs requis manquent", () => {
      const invalidUser = {
        name: "John Doe",
        // email manquant
      };

      const result = createUserSchema.safeParse(invalidUser);
      expect(result.success).toBe(false);
    });
  });

  describe("updateUserSchema", () => {
    it("devrait valider une mise à jour valide", () => {
      const validUpdate = {
        name: "Jane Doe",
      };

      const result = updateUserSchema.safeParse(validUpdate);
      expect(result.success).toBe(true);
    });

    it("devrait valider une mise à jour d'email", () => {
      const validUpdate = {
        email: "newemail@example.com",
      };

      const result = updateUserSchema.safeParse(validUpdate);
      expect(result.success).toBe(true);
    });

    it("devrait rejeter un email invalide", () => {
      const invalidUpdate = {
        email: "not-an-email",
      };

      const result = updateUserSchema.safeParse(invalidUpdate);
      expect(result.success).toBe(false);
    });

    it("devrait accepter un objet vide (rien à mettre à jour)", () => {
      const result = updateUserSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });
});
