import { describe, expect, it } from "vitest";
import {
  countGaps,
  hasBalancedMarks,
  parseInlineEnglish,
  splitGaps,
  toPlainText,
} from "./inline-text.ts";

describe("huecos", () => {
  it("cuenta tramos de 3 o más guiones bajos como un hueco cada uno", () => {
    expect(countGaps("No gap here.")).toBe(0);
    expect(countGaps("It is ___ than that.")).toBe(1);
    expect(countGaps("A _____ and a ___.")).toBe(2);
    expect(countGaps("snake_case and __init__")).toBe(0);
  });

  it("separa el enunciado en texto y huecos, en orden", () => {
    expect(splitGaps("The mural is ___ than the painting.")).toEqual([
      { kind: "text", text: "The mural is " },
      { kind: "gap" },
      { kind: "text", text: " than the painting." },
    ]);
    expect(splitGaps("___ is first.")).toEqual([{ kind: "gap" }, { kind: "text", text: " is first." }]);
    expect(splitGaps("Which one?")).toEqual([{ kind: "text", text: "Which one?" }]);
  });
});

describe("marcado de inglés con comillas invertidas", () => {
  it("acepta pares cerrados y no vacíos", () => {
    expect(hasBalancedMarks("Sin marcas.")).toBe(true);
    expect(hasBalancedMarks("Se dice `bigger`, no `more big`.")).toBe(true);
  });

  it("rechaza marcas sin cerrar o pares vacíos", () => {
    expect(hasBalancedMarks("Se dice `bigger.")).toBe(false);
    expect(hasBalancedMarks("Vacío: `` aquí.")).toBe(false);
    expect(hasBalancedMarks("Solo espacios: `  `.")).toBe(false);
  });

  it("divide el texto en tramos en español y fragmentos en inglés", () => {
    expect(parseInlineEnglish("Se dice `bigger`, no `more big`.")).toEqual([
      { lang: "es", text: "Se dice " },
      { lang: "en", text: "bigger" },
      { lang: "es", text: ", no " },
      { lang: "en", text: "more big" },
      { lang: "es", text: "." },
    ]);
    expect(parseInlineEnglish("`more than` compara.")).toEqual([
      { lang: "en", text: "more than" },
      { lang: "es", text: " compara." },
    ]);
  });

  it("sin marcas balanceadas devuelve todo como español, sin perder texto", () => {
    expect(parseInlineEnglish("Se dice `bigger.")).toEqual([{ lang: "es", text: "Se dice `bigger." }]);
  });

  it("quita las marcas para texto plano", () => {
    expect(toPlainText("Comparativos: `bigger` y `the biggest`")).toBe(
      "Comparativos: bigger y the biggest",
    );
  });
});
