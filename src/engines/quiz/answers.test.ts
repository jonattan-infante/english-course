import { describe, expect, it } from "vitest";
import { normalizeAnswer as contractNormalizeAnswer } from "../../content-schema/answer-normalization.ts";
import {
  correctAnswerText,
  evaluate,
  isAcceptedAnswer,
  isBlankAnswer,
  normalizeAnswer,
  responseText,
} from "./answers.ts";
import { syntheticMultipleChoice, syntheticShortAnswer } from "./testing.ts";

describe("Caso 4: respuestas escritas, normalización sí, coincidencia aproximada no", () => {
  const key = ["bigger"];

  it('acepta "Bigger", "  bigger " y "bigger."', () => {
    for (const input of ["Bigger", "  bigger ", "bigger."]) {
      expect(isAcceptedAnswer(key, input)).toBe(true);
    }
  });

  it('rechaza "biger", "more bigger" y "more big"', () => {
    for (const input of ["biger", "more bigger", "more big"]) {
      expect(isAcceptedAnswer(key, input)).toBe(false);
    }
  });

  it("muestra la respuesta correcta canónica al fallar", () => {
    const item = syntheticShortAnswer({ answerKey: ["bigger"] });
    expect(evaluate(item, { type: "short-answer", text: "biger" })).toBe(false);
    expect(correctAnswerText(item)).toBe("bigger");
  });

  it("el apóstrofo tipográfico equivale al recto", () => {
    expect(isAcceptedAnswer(["it's"], "it’s")).toBe(true);
    expect(isAcceptedAnswer(["it's"], "IT‘S")).toBe(true);
    expect(isAcceptedAnswer(["it’s"], "it's")).toBe(true);
  });

  it("unifica espacios repetidos, el espacio duro y el tabulador", () => {
    expect(isAcceptedAnswer(["the biggest"], "the   biggest")).toBe(true);
    expect(isAcceptedAnswer(["the biggest"], "\tthe biggest .")).toBe(true);
  });

  it("solo quita un punto final y ninguna otra puntuación", () => {
    expect(isAcceptedAnswer(key, "bigger..")).toBe(false);
    expect(isAcceptedAnswer(key, "bigger!")).toBe(false);
  });

  it("acepta cualquier respuesta de la lista (far: farther o further)", () => {
    const far = ["farther", "further"];
    expect(isAcceptedAnswer(far, "Further")).toBe(true);
    expect(isAcceptedAnswer(far, "farther.")).toBe(true);
    expect(isAcceptedAnswer(far, "farer")).toBe(false);
  });

  it("una respuesta vacía tras normalizar no es aceptada y cuenta como vacía", () => {
    for (const input of ["", "   ", " . ", " "]) {
      expect(isBlankAnswer(input)).toBe(true);
      expect(isAcceptedAnswer(key, input)).toBe(false);
    }
  });

  it("normaliza en el orden documentado", () => {
    expect(normalizeAnswer("  It’s   THE Best. ")).toBe("it's the best");
  });

  it("usa la misma normalización que el esquema para las opciones repetidas (H3)", () => {
    expect(normalizeAnswer).toBe(contractNormalizeAnswer);
  });
});

describe("H2: la respuesta correcta que se muestra es answerKey[0]", () => {
  it("con varias respuestas aceptadas muestra la primera (la forma canónica)", () => {
    const far = syntheticShortAnswer({ hint: "far", answerKey: ["farther", "further"] });
    expect(correctAnswerText(far)).toBe("farther");
    const colorful = syntheticShortAnswer({ hint: "colorful", answerKey: ["more colorful", "more colourful"] });
    expect(correctAnswerText(colorful)).toBe("more colorful");
  });

  it("acepta las demás variantes sin mostrarlas como respuesta correcta", () => {
    const far = syntheticShortAnswer({ hint: "far", answerKey: ["farther", "further"] });
    expect(evaluate(far, { type: "short-answer", text: "further" })).toBe(true);
    expect(correctAnswerText(far)).not.toBe("further");
  });
});

describe("evaluate: opción múltiple", () => {
  const item = syntheticMultipleChoice();

  it("es correcta solo la opción marcada como correcta", () => {
    expect(evaluate(item, { type: "multiple-choice", optionIndex: 1 })).toBe(true);
    expect(evaluate(item, { type: "multiple-choice", optionIndex: 0 })).toBe(false);
    expect(evaluate(item, { type: "multiple-choice", optionIndex: 7 })).toBe(false);
  });

  it("no acepta una respuesta de otro tipo", () => {
    expect(evaluate(item, { type: "short-answer", text: "Fixture right" })).toBe(false);
    expect(evaluate(syntheticShortAnswer(), { type: "multiple-choice", optionIndex: 0 })).toBe(false);
  });

  it("muestra el texto de la opción correcta y el de la elegida", () => {
    expect(correctAnswerText(item)).toBe("Fixture right");
    expect(responseText(item, { type: "multiple-choice", optionIndex: 0 })).toBe("Fixture wrong");
    expect(responseText(syntheticShortAnswer(), { type: "short-answer", text: "  biger " })).toBe("biger");
  });
});
