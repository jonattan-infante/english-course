import { describe, expect, it } from "vitest";
import {
  checkInlineMarks,
  countGaps,
  findUnmarkedSpanish,
  parseInlineText,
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

// FEAT-004 (ADR-0010): las comillas invertidas marcan una forma mencionada dentro de
// un texto en inglés. Mismos casos que con la API de FEAT-002, con entradas en inglés.
describe("formas mencionadas con comillas invertidas", () => {
  it("acepta pares cerrados y no vacíos", () => {
    expect(checkInlineMarks("No marks.", { spanish: false })).toBeNull();
    expect(checkInlineMarks("Say `bigger`, not `more big`.", { spanish: false })).toBeNull();
    expect(checkInlineMarks("Say `bigger`, not `more big`.", { spanish: true })).toBeNull();
  });

  it("rechaza marcas sin cerrar o pares vacíos", () => {
    for (const spanish of [false, true]) {
      expect(checkInlineMarks("Say `bigger.", { spanish })).toBe("mention");
      expect(checkInlineMarks("Empty: `` here.", { spanish })).toBe("mention");
      expect(checkInlineMarks("Only spaces: `  `.", { spanish })).toBe("mention");
    }
  });

  it("divide el texto en prosa y formas mencionadas", () => {
    expect(parseInlineText("Say `bigger`, not `more big`.")).toEqual([
      { kind: "plain", text: "Say " },
      { kind: "mention", text: "bigger" },
      { kind: "plain", text: ", not " },
      { kind: "mention", text: "more big" },
      { kind: "plain", text: "." },
    ]);
    expect(parseInlineText("`more than` compares.")).toEqual([
      { kind: "mention", text: "more than" },
      { kind: "plain", text: " compares." },
    ]);
  });

  it("sin marcas válidas devuelve todo como prosa, sin perder texto", () => {
    expect(parseInlineText("Say `bigger.")).toEqual([{ kind: "plain", text: "Say `bigger." }]);
  });

  it("quita las marcas para texto plano", () => {
    expect(toPlainText("Comparatives: `bigger` and `the biggest`")).toBe("Comparatives: bigger and the biggest");
  });
});

describe("citas en español con comillas angulares (Caso 4)", () => {
  it("divide el texto en prosa, citas en español y formas mencionadas", () => {
    expect(parseInlineText("In Spanish you say «más grande que», but in English: `bigger than`.")).toEqual([
      { kind: "plain", text: "In Spanish you say " },
      { kind: "spanish", text: "más grande que" },
      { kind: "plain", text: ", but in English: " },
      { kind: "mention", text: "bigger than" },
      { kind: "plain", text: "." },
    ]);
  });

  it("en un texto de explicación acepta citas cerradas y no vacías", () => {
    expect(checkInlineMarks("Here «que» is not `that`.", { spanish: true })).toBeNull();
  });

  it("en un texto de explicación rechaza la cita sin cerrar, vacía, anidada, suelta o mezclada", () => {
    for (const text of [
      "You say «más grande que.",
      "You say « » here.",
      "You say «más «grande» que».",
      "You say más grande que» here.",
      "You say «más `big` que».",
      "Use `bigger «que»` here.",
    ]) {
      expect(checkInlineMarks(text, { spanish: true }), text).toBe("spanish");
    }
  });

  it("en un texto de interfaz rechaza toda comilla angular, aunque la cita esté bien cerrada", () => {
    expect(checkInlineMarks("Choose «que».", { spanish: false })).toBe("spanish-not-allowed");
    expect(checkInlineMarks("Choose » here.", { spanish: false })).toBe("spanish-not-allowed");
  });

  it("con una cita inválida devuelve todo como prosa, sin perder texto", () => {
    expect(parseInlineText("You say «más grande.")).toEqual([{ kind: "plain", text: "You say «más grande." }]);
  });

  it("quita las comillas angulares para texto plano", () => {
    expect(toPlainText("You say «más grande que»: `bigger than`.")).toBe("You say más grande que: bigger than.");
  });
});

describe("heurística de español sin marcar (02-design.md §1.3)", () => {
  it("detecta caracteres propios del español y devuelve la palabra completa", () => {
    expect(findUnmarkedSpanish("The answer is on the página of the text.")).toBe("página");
    expect(findUnmarkedSpanish("The answer is more grande, más or less.")).toBe("más");
    expect(findUnmarkedSpanish("¿Dónde is the museum?")).toBe("¿Dónde");
    expect(findUnmarkedSpanish("She said ¡Hola!")).toBe("¡Hola");
    expect(findUnmarkedSpanish("A mural in España.")).toBe("España");
    expect(findUnmarkedSpanish("ÉL is wrong.")).toBe("ÉL");
    expect(findUnmarkedSpanish("A pingüino.")).toBe("pingüino");
  });

  // 05-qa-report.md de FEAT-004, H1. Escapes \u en lugar de letras para que la forma
  // (NFC o NFD) no dependa de cómo se guardó este archivo.
  it("detecta el mismo español con tildes descompuestas (NFD) y devuelve la palabra en NFC", () => {
    const phrase = "Use `than` after a comparative. Esto es gram\u00e1tica.";
    const decomposed = phrase.normalize("NFD");
    // La entrada lleva de verdad "a" + U+0301 y no la letra precompuesta U+00E1.
    expect(decomposed).toContain("grama\u0301tica");
    expect(decomposed).not.toContain("\u00e1");
    expect(findUnmarkedSpanish(decomposed)).toBe("gram\u00e1tica");
    expect(findUnmarkedSpanish(phrase)).toBe("gram\u00e1tica");
    expect(findUnmarkedSpanish("A mural in Espan\u0303a.")).toBe("Espa\u00f1a");
    expect(findUnmarkedSpanish("E\u0301L is wrong.")).toBe("\u00c9L");
    expect(findUnmarkedSpanish("A pingu\u0308ino.")).toBe("ping\u00fcino");
  });

  it("detecta palabras que no existen en inglés, solo en minúscula y como palabra completa", () => {
    for (const word of ["que", "los", "las", "del", "una", "pero", "porque", "para", "muy", "como"]) {
      expect(findUnmarkedSpanish(`Here ${word} is wrong.`), word).toBe(word);
    }
    expect(findUnmarkedSpanish("Fly to Los Angeles or Las Vegas.")).toBeNull();
    expect(findUnmarkedSpanish("A queue, a dell, a plasma TV, a comma, a paragraph.")).toBeNull();
  });

  it("devuelve lo primero que aparece en el texto", () => {
    expect(findUnmarkedSpanish("It is muy grande, más or less.")).toBe("muy");
    expect(findUnmarkedSpanish("It is más grande, muy big.")).toBe("más");
  });

  it("no mira dentro de las formas mencionadas ni de las citas en español", () => {
    expect(findUnmarkedSpanish("In Spanish you say «más grande que», but in English: `bigger than`.")).toBeNull();
    expect(findUnmarkedSpanish("Borrowed words like `café` keep the accent.")).toBeNull();
    expect(findUnmarkedSpanish("You say «que», but que is wrong here.")).toBe("que");
  });

  it("acepta inglés y no es un detector de idioma: una frase sin tildes ni esas palabras pasa", () => {
    expect(findUnmarkedSpanish("After a comparative like `bigger`, use `than`.")).toBeNull();
    expect(findUnmarkedSpanish("Se dice bigger")).toBeNull();
  });
});
