import { cn } from "../utils";

describe("utils", () => {
  describe("cn", () => {
    it("devrait fusionner les classes correctement", () => {
      const result = cn("text-red-500", "bg-blue-500");
      expect(result).toBe("text-red-500 bg-blue-500");
    });

    it("devrait gérer les valeurs conditionnelles", () => {
      const result = cn(
        "base-class",
        true && "conditional-class",
        false && "hidden"
      );
      expect(result).toBe("base-class conditional-class");
    });

    it("devrait fusionner les classes Tailwind conflictuelles", () => {
      const result = cn("px-2", "px-4");
      // Tailwind Merge devrait garder seulement px-4
      expect(result).toBe("px-4");
    });

    it("devrait gérer les undefined et null", () => {
      const result = cn("base", undefined, null, "final");
      expect(result).toBe("base final");
    });
  });
});
