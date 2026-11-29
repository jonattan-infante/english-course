import { describe, expect, it } from "vitest";
import { activityIdFromRelativePath, isValidActivityId } from "./content-layout.ts";

describe("convención content/<id>/activity.json", () => {
  it("acepta ids en minúsculas, con números y guiones simples", () => {
    for (const id of ["art-1-museum-or-murals", "art-2-comparatives-superlatives", "a", "unit10"]) {
      expect(isValidActivityId(id)).toBe(true);
    }
  });

  it("rechaza mayúsculas, espacios, guiones bajos, acentos y guiones al borde o dobles", () => {
    for (const id of ["Art-1", "art 1", "art_1", "lección-1", "-art", "art-", "art--1", ""]) {
      expect(isValidActivityId(id)).toBe(false);
    }
  });

  it("obtiene el id de la ruta relativa a content/", () => {
    expect(activityIdFromRelativePath("art-1-museum-or-murals/activity.json")).toBe(
      "art-1-museum-or-murals",
    );
    expect(activityIdFromRelativePath("art-1\\activity.json")).toBe("art-1");
  });

  it("devuelve null fuera de la convención", () => {
    for (const relative of [
      "activity.json",
      "art-1.json",
      "art-1/other.json",
      "art-1/Activity.json",
      "unit/art-1/activity.json",
      "Art-1/activity.json",
    ]) {
      expect(activityIdFromRelativePath(relative)).toBeNull();
    }
  });
});
