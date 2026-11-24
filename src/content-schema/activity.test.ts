import { describe, expect, it } from "vitest";
import {
  ACTIVITY_FORMATS,
  CEFR_LEVELS,
  activitySchema,
  formatPath,
  validateActivity,
} from "./activity.ts";

// Datos sintéticos de prueba: no son contenido de aprendizaje real.
function validGame(): Record<string, unknown> {
  return {
    title: "Fixture: juego individual",
    instructions: "Elige la respuesta correcta.",
    level: "A2",
    objectives: ["Fixture objective"],
    audience: "Adultos hispanohablantes",
    format: "individual-game",
    items: [
      { id: "item-1", prompt: "Fixture prompt 1", answerKey: ["fixture answer"] },
      { id: "item-2", prompt: "Fixture prompt 2", answerKey: ["a", "b"] },
    ],
  };
}

function without(input: Record<string, unknown>, ...keys: string[]) {
  return Object.fromEntries(Object.entries(input).filter(([key]) => !keys.includes(key)));
}

function issuesOf(input: unknown) {
  const result = validateActivity(input);
  if (result.success) {
    throw new Error("se esperaba que la validación fallara");
  }
  return result.issues;
}

describe("validateActivity: actividades válidas", () => {
  it("acepta un juego individual completo", () => {
    expect(validateActivity(validGame()).success).toBe(true);
  });

  it("acepta un juego competitivo", () => {
    expect(validateActivity({ ...validGame(), format: "competitive-game" }).success).toBe(true);
  });

  it("acepta todos los niveles CEFR de A1 a C2", () => {
    for (const level of CEFR_LEVELS) {
      expect(validateActivity({ ...validGame(), level }).success).toBe(true);
    }
  });

  it("acepta audio con transcripción y video con subtítulos", () => {
    expect(
      validateActivity({ ...validGame(), format: "audio", transcript: "Fixture transcript." })
        .success,
    ).toBe(true);
    expect(
      validateActivity({ ...validGame(), format: "video", subtitles: "Fixture subtitles." })
        .success,
    ).toBe(true);
  });

  it("cubre exactamente los cuatro formatos declarados", () => {
    const formats = activitySchema.options.map((option) => option.shape.format.value);
    expect(formats).toEqual([...ACTIVITY_FORMATS]);
  });
});

describe("validateActivity: campos obligatorios (Caso 2)", () => {
  it("rechaza una actividad sin nivel CEFR e indica el campo", () => {
    expect(issuesOf(without(validGame(), "level"))).toContainEqual({
      field: "level",
      message: "falta el campo obligatorio",
    });
  });

  it("rechaza un nivel que no es CEFR", () => {
    const issues = issuesOf({ ...validGame(), level: "intermedio" });
    expect(issues).toHaveLength(1);
    expect(issues[0]?.field).toBe("level");
    expect(issues[0]?.message).toContain("nivel CEFR inválido");
  });

  it("rechaza una actividad sin objetivos o con la lista vacía", () => {
    expect(issuesOf(without(validGame(), "objectives"))).toContainEqual({
      field: "objectives",
      message: "falta el campo obligatorio",
    });
    expect(issuesOf({ ...validGame(), objectives: [] })).toContainEqual({
      field: "objectives",
      message: "debe incluir al menos un objetivo de aprendizaje",
    });
  });

  it("rechaza una actividad sin público", () => {
    expect(issuesOf(without(validGame(), "audience"))).toContainEqual({
      field: "audience",
      message: "falta el campo obligatorio",
    });
  });

  it("rechaza un ítem sin clave de respuestas o con la clave vacía", () => {
    const game = validGame();
    const items = [{ id: "item-1", prompt: "Fixture prompt 1" }];
    expect(issuesOf({ ...game, items })).toContainEqual({
      field: "items[0].answerKey",
      message: "falta el campo obligatorio",
    });
    const emptyKey = [{ id: "item-1", prompt: "Fixture prompt 1", answerKey: [] }];
    expect(issuesOf({ ...game, items: emptyKey })).toContainEqual({
      field: "items[0].answerKey",
      message: "debe incluir al menos una respuesta aceptada",
    });
  });

  it("rechaza respuestas, textos y objetivos vacíos o solo con espacios", () => {
    const issues = issuesOf({
      ...validGame(),
      title: "   ",
      objectives: [""],
      items: [{ id: "item-1", prompt: "Fixture prompt", answerKey: [" "] }],
    });
    expect(issues.map((issue) => issue.field)).toEqual([
      "title",
      "objectives[0]",
      "items[0].answerKey[0]",
    ]);
  });

  it("rechaza una actividad sin ítems", () => {
    expect(issuesOf({ ...validGame(), items: [] })).toContainEqual({
      field: "items",
      message: "debe incluir al menos un ítem",
    });
  });

  it("rechaza ids de ítem repetidos", () => {
    const items = [
      { id: "same", prompt: "Fixture prompt 1", answerKey: ["a"] },
      { id: "same", prompt: "Fixture prompt 2", answerKey: ["b"] },
    ];
    expect(issuesOf({ ...validGame(), items })).toContainEqual({
      field: "items[1].id",
      message: 'id repetido: "same"',
    });
  });

  it("sin formato, reporta el formato y además los demás faltantes de una vez", () => {
    const input = without(validGame(), "format", "level", "objectives");
    const fields = issuesOf(input).map((issue) => issue.field);
    expect(fields).toEqual(expect.arrayContaining(["format", "level", "objectives"]));
  });

  it("rechaza un formato desconocido", () => {
    const issues = issuesOf({ ...validGame(), format: "quiz" });
    expect(issues[0]?.field).toBe("format");
    expect(issues[0]?.message).toContain("formato inválido");
  });

  it("rechaza campos no reconocidos (erratas)", () => {
    expect(issuesOf({ ...validGame(), levl: "A2" })).toContainEqual({
      field: "levl",
      message: "campo no reconocido",
    });
  });

  it("H6: si la raíz no es un objeto, lo dice sin mencionar el formato", () => {
    const cases: [unknown, string][] = [
      [[{}], "un arreglo"],
      [null, "null"],
      ["texto", "un texto"],
      [42, "un número"],
    ];
    for (const [input, received] of cases) {
      const issues = issuesOf(input);
      expect(issues).toEqual([
        {
          field: "(raíz)",
          message: `se esperaba un objeto JSON ({ ... }) con los campos de la actividad; se recibió ${received}`,
        },
      ]);
      expect(issues[0]?.message).not.toContain("formato");
    }
  });
});

describe("validateActivity: accesibilidad del formato", () => {
  it("exige transcripción en audio", () => {
    expect(issuesOf({ ...validGame(), format: "audio" })).toContainEqual({
      field: "transcript",
      message: "falta el campo obligatorio",
    });
  });

  it("exige subtítulos en video", () => {
    expect(issuesOf({ ...validGame(), format: "video" })).toContainEqual({
      field: "subtitles",
      message: "falta el campo obligatorio",
    });
  });

  it("no admite transcripción en un juego (campo de otro formato)", () => {
    expect(issuesOf({ ...validGame(), transcript: "Fixture transcript." })).toContainEqual({
      field: "transcript",
      message: "campo no reconocido",
    });
  });
});

describe("formatPath", () => {
  it("formatea rutas de Zod de forma legible", () => {
    expect(formatPath(["items", 0, "answerKey"])).toBe("items[0].answerKey");
    expect(formatPath(["level"])).toBe("level");
    expect(formatPath([])).toBe("(raíz)");
  });
});
