import { describe, expect, it } from "vitest";
import { validateAll, validateEmail } from "./validate";

describe("validateEmail", () => {
  it("accepts a complete address", () => {
    expect(validateEmail("nom@exemple.fr")).toBeNull();
  });
  it("gives a specific message for each failure", () => {
    expect(validateEmail("")).toMatch(/Saisissez votre adresse/);
    expect(validateEmail("nom")).toMatch(/signe @/);
    expect(validateEmail("nom@exemple")).toMatch(/adresse e-mail complète/);
  });
});

describe("validateAll", () => {
  it("returns no error for valid values", () => {
    expect(validateAll({ name: "Léa", email: "lea@exemple.fr", message: "Bonjour, une pièce à mesurer." })).toEqual({});
  });
  it("flags every invalid field", () => {
    expect(Object.keys(validateAll({ name: "", email: "x", message: "" }))).toEqual(["name", "email", "message"]);
  });
});
