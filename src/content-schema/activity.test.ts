import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  ACTIVITY_FORMATS,
  CEFR_LEVELS,
  activitySchema,
  formatPath,
  spanishTextSchema,
  validateActivity,
} from "./activity.ts";

// Datos sintéticos de prueba: no son contenido de aprendizaje real.
//
// FEAT-002 (ADR-0004): los ítems llevan tipo, objetivo, pista y retroalimentación,
// y los objetivos, id. Las entradas de los tests de FEAT-001 se completan con
// ITEM_EXTRAS y un hueco en el enunciado; sus aserciones no cambian.
const ITEM_EXTRAS = {
  type: "short-answer",
  objective: "O1",
  hint: "fixture hint",
  feedback: "Fixture feedback.",
} as const;

function validGame(): Record<string, unknown> {
  return {
    title: "Fixture: juego individual",
    instructions: "Elige la respuesta correcta.",
    level: "A2",
    objectives: [{ id: "O1", description: "Fixture objective" }],
    audience: "Adultos hispanohablantes",
    format: "individual-game",
    estimatedMinutes: { min: 1, max: 2 },
    items: [
      { id: "item-1", ...ITEM_EXTRAS, prompt: "Fixture prompt ___ 1", answerKey: ["fixture answer"] },
      { id: "item-2", ...ITEM_EXTRAS, prompt: "Fixture prompt ___ 2", answerKey: ["a", "b"] },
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
    const items = [{ id: "item-1", ...ITEM_EXTRAS, prompt: "Fixture prompt ___ 1" }];
    expect(issuesOf({ ...game, items })).toContainEqual({
      field: "items[0].answerKey",
      message: "falta el campo obligatorio",
    });
    const emptyKey = [
      { id: "item-1", ...ITEM_EXTRAS, prompt: "Fixture prompt ___ 1", answerKey: [] },
    ];
    expect(issuesOf({ ...game, items: emptyKey })).toContainEqual({
      field: "items[0].answerKey",
      message: "debe incluir al menos una respuesta aceptada",
    });
  });

  it("rechaza respuestas, textos y objetivos vacíos o solo con espacios", () => {
    // FEAT-002 (H1 de QA, ronda 1): el texto del objetivo pasó de objectives[0] a
    // objectives[0].description. Con `objectives: [""]` el test fallaba por tipo y
    // ya no probaba la regla de texto vacío; la entrada y la ruta esperada siguen
    // ahora a ese texto. Misma regla, misma comparación exacta de la lista.
    const issues = issuesOf({
      ...validGame(),
      title: "   ",
      objectives: [{ id: "O1", description: "" }],
      items: [{ id: "item-1", ...ITEM_EXTRAS, prompt: "Fixture prompt ___", answerKey: [" "] }],
    });
    expect(issues.map((issue) => issue.field)).toEqual([
      "title",
      "objectives[0].description",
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
      { id: "same", ...ITEM_EXTRAS, prompt: "Fixture prompt ___ 1", answerKey: ["a"] },
      { id: "same", ...ITEM_EXTRAS, prompt: "Fixture prompt ___ 2", answerKey: ["b"] },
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

// ---------------------------------------------------------------------------
// FEAT-002 (ADR-0004): tipos de ítem, objetivos con id, duración, texto de apoyo
// e idioma de cada texto.
// ---------------------------------------------------------------------------

type Json = Record<string, unknown>;

function option(text: string, correct: boolean): Json {
  return { text, correct, feedback: `Fixture feedback for ${text}.` };
}

function multipleChoice(overrides: Json = {}): Json {
  return {
    id: "mc-1",
    type: "multiple-choice",
    objective: "O1",
    prompt: "Fixture question?",
    options: [option("Fixture A", false), option("Fixture B", true), option("Fixture C", false)],
    ...overrides,
  };
}

function shortAnswer(overrides: Json = {}): Json {
  return {
    id: "sa-1",
    type: "short-answer",
    objective: "O1",
    prompt: "Fixture ___ sentence.",
    hint: "fixture",
    answerKey: ["fixtures"],
    feedback: "Fixture feedback.",
    ...overrides,
  };
}

function gameWith(...items: Json[]): Json {
  return { ...validGame(), items };
}

describe("FEAT-002 Caso 2: opción múltiple con una sola respuesta correcta", () => {
  it("acepta de 2 a 4 opciones con exactamente una correcta", () => {
    const two = [option("Fixture A", true), option("Fixture B", false)];
    const four = [...two, option("Fixture C", false), option("Fixture D", false)];
    expect(validateActivity(gameWith(multipleChoice({ options: two }))).success).toBe(true);
    expect(validateActivity(gameWith(multipleChoice({ options: four }))).success).toBe(true);
  });

  it("rechaza un ítem sin ninguna opción correcta", () => {
    const options = [option("Fixture A", false), option("Fixture B", false)];
    expect(issuesOf(gameWith(multipleChoice({ options })))).toEqual([
      {
        field: "items[0].options",
        message: 'ninguna opción es correcta: marca exactamente una con "correct": true',
      },
    ]);
  });

  it("rechaza un ítem con dos opciones correctas", () => {
    const options = [option("Fixture A", true), option("Fixture B", true), option("Fixture C", false)];
    expect(issuesOf(gameWith(multipleChoice({ options })))).toEqual([
      { field: "items[0].options", message: "hay 2 opciones correctas: debe haber exactamente una" },
    ]);
  });

  it("rechaza menos de 2 o más de 4 opciones", () => {
    expect(issuesOf(gameWith(multipleChoice({ options: [option("Fixture A", true)] })))).toContainEqual(
      { field: "items[0].options", message: "debe tener al menos 2 opciones" },
    );
    const five = ["A", "B", "C", "D", "E"].map((letter, index) => option(`Fixture ${letter}`, index === 0));
    expect(issuesOf(gameWith(multipleChoice({ options: five })))).toContainEqual({
      field: "items[0].options",
      message: "debe tener como máximo 4 opciones",
    });
  });

  it("rechaza opciones repetidas, sin distinguir mayúsculas ni espacios", () => {
    const options = [option("Fixture A", true), option("  fixture   a ", false)];
    expect(issuesOf(gameWith(multipleChoice({ options })))).toEqual([
      { field: "items[0].options[1].text", message: 'opción repetida: "fixture   a"' },
    ]);
  });

  it("trata como repetidas las opciones que solo difieren en el apóstrofo, el espacio duro o el punto final (H3)", () => {
    const cases: [string, string][] = [
      ["It's bigger", "It’s bigger"],
      ["it's bigger", "IT‘S BIGGER"],
      ["the biggest", "the biggest"],
      ["The biggest", "The biggest."],
    ];
    for (const [first, second] of cases) {
      const options = [option(first, true), option(second, false)];
      expect(issuesOf(gameWith(multipleChoice({ options })))).toEqual([
        { field: "items[0].options[1].text", message: `opción repetida: "${second}"` },
      ]);
    }
  });

  it("no confunde opciones que difieren en una letra", () => {
    const options = [option("bigger", true), option("biger", false), option("big", false)];
    expect(validateActivity(gameWith(multipleChoice({ options }))).success).toBe(true);
  });

  it("exige correct en cada opción", () => {
    const options = [option("Fixture A", true), { text: "Fixture B", feedback: "Fixture feedback." }];
    expect(issuesOf(gameWith(multipleChoice({ options })))).toContainEqual({
      field: "items[0].options[1].correct",
      message: "falta el campo obligatorio",
    });
  });

  it("no admite answerKey en opción múltiple: la clave es la opción correcta", () => {
    expect(issuesOf(gameWith(multipleChoice({ answerKey: ["Fixture B"] })))).toEqual([
      { field: "items[0].answerKey", message: "campo no reconocido" },
    ]);
  });

  it("admite como máximo un hueco en el enunciado", () => {
    expect(validateActivity(gameWith(multipleChoice({ prompt: "Fixture ___ question." }))).success).toBe(
      true,
    );
    expect(issuesOf(gameWith(multipleChoice({ prompt: "Fixture ___ and ___." })))).toEqual([
      { field: "items[0].prompt", message: "puede tener como máximo un hueco (___)" },
    ]);
  });
});

describe("FEAT-002 Caso 3: retroalimentación obligatoria", () => {
  it("rechaza una opción sin retroalimentación o con retroalimentación vacía", () => {
    const missing = [option("Fixture A", true), { text: "Fixture B", correct: false }];
    expect(issuesOf(gameWith(multipleChoice({ options: missing })))).toEqual([
      { field: "items[0].options[1].feedback", message: "falta el campo obligatorio" },
    ]);
    const empty = [option("Fixture A", true), { text: "Fixture B", correct: false, feedback: "  " }];
    expect(issuesOf(gameWith(multipleChoice({ options: empty })))).toEqual([
      { field: "items[0].options[1].feedback", message: "no puede estar vacío" },
    ]);
  });

  it("rechaza un ítem escrito sin retroalimentación o con retroalimentación vacía", () => {
    expect(issuesOf(gameWith(without(shortAnswer(), "feedback")))).toEqual([
      { field: "items[0].feedback", message: "falta el campo obligatorio" },
    ]);
    expect(issuesOf(gameWith(shortAnswer({ feedback: "" })))).toEqual([
      { field: "items[0].feedback", message: "no puede estar vacío" },
    ]);
  });
});

describe("FEAT-002: respuesta escrita", () => {
  it("acepta un ítem completo con varias respuestas aceptadas", () => {
    const item = shortAnswer({ answerKey: ["farther", "further"] });
    expect(validateActivity(gameWith(item)).success).toBe(true);
  });

  it("exige exactamente un hueco en el enunciado", () => {
    for (const prompt of ["Fixture sentence.", "Fixture ___ and ___."]) {
      expect(issuesOf(gameWith(shortAnswer({ prompt })))).toEqual([
        { field: "items[0].prompt", message: "debe tener exactamente un hueco (___)" },
      ]);
    }
  });

  it("exige la pista", () => {
    expect(issuesOf(gameWith(without(shortAnswer(), "hint")))).toEqual([
      { field: "items[0].hint", message: "falta el campo obligatorio" },
    ]);
  });

  it("no admite opciones en un ítem escrito", () => {
    const item = shortAnswer({ options: [option("Fixture A", true), option("Fixture B", false)] });
    expect(issuesOf(gameWith(item))).toEqual([{ field: "items[0].options", message: "campo no reconocido" }]);
  });
});

describe("FEAT-002: tipo de ítem", () => {
  it("rechaza un ítem sin tipo", () => {
    expect(issuesOf(gameWith(without(shortAnswer(), "type")))).toEqual([
      { field: "items[0].type", message: "falta el campo obligatorio" },
    ]);
  });

  it("rechaza un tipo desconocido", () => {
    expect(issuesOf(gameWith(shortAnswer({ type: "matching" })))).toEqual([
      {
        field: "items[0].type",
        message: "tipo de ítem inválido: se esperaba multiple-choice o short-answer",
      },
    ]);
  });
});

describe("FEAT-002 Caso 10: cada ítem declara un objetivo y cada objetivo tiene ítems", () => {
  const twoObjectives = [
    { id: "O1", description: "Fixture objective 1" },
    { id: "O3", description: "Fixture objective 3" },
  ];

  it("acepta ítems repartidos entre los objetivos declarados", () => {
    const game = { ...gameWith(multipleChoice(), shortAnswer({ objective: "O3" })), objectives: twoObjectives };
    expect(validateActivity(game).success).toBe(true);
  });

  it("rechaza un ítem con un objetivo no declarado", () => {
    expect(issuesOf(gameWith(multipleChoice(), shortAnswer({ objective: "O5" })))).toEqual([
      { field: "items[1].objective", message: 'objetivo no declarado en objectives: "O5"' },
    ]);
  });

  it("rechaza un objetivo sin ítems", () => {
    expect(issuesOf({ ...gameWith(multipleChoice()), objectives: twoObjectives })).toEqual([
      { field: "objectives[1].id", message: 'ningún ítem trabaja este objetivo: "O3"' },
    ]);
  });

  it("rechaza ids de objetivo con otra forma o repetidos", () => {
    expect(issuesOf(gameWith(multipleChoice({ objective: "objetivo 1" })))).toContainEqual({
      field: "items[0].objective",
      message: "id de objetivo inválido: usa O1, O2…",
    });
    const repeated = [
      { id: "O1", description: "Fixture objective" },
      { id: "O1", description: "Fixture objective again" },
    ];
    expect(issuesOf({ ...gameWith(multipleChoice()), objectives: repeated })).toEqual([
      { field: "objectives[1].id", message: 'id de objetivo repetido: "O1"' },
    ]);
  });

  it("rechaza la descripción de un objetivo vacía o solo con espacios (H1)", () => {
    for (const description of ["", "   ", " \t"]) {
      expect(issuesOf({ ...validGame(), objectives: [{ id: "O1", description }] })).toEqual([
        { field: "objectives[0].description", message: "no puede estar vacío" },
      ]);
    }
  });

  it("rechaza objetivos como texto suelto, la forma de FEAT-001 (H1)", () => {
    const issues = issuesOf({ ...validGame(), objectives: ["Fixture objective"] });
    expect(issues).toHaveLength(1);
    expect(issues[0]?.field).toBe("objectives[0]");
    expect(issues[0]?.message).toContain("se esperaba objeto");
  });

  it("exige objetivo en cada ítem", () => {
    expect(issuesOf(gameWith(without(multipleChoice(), "objective")))).toEqual([
      { field: "items[0].objective", message: "falta el campo obligatorio" },
    ]);
  });
});

// FEAT-004 (ADR-0010, punto 4): las mismas tres aserciones de FEAT-002 con entradas en
// inglés (los textos de interfaz y de explicación ya no son español), más los casos del
// marcado nuevo (Caso 4).
describe("FEAT-002/FEAT-004: idioma de cada texto (comillas invertidas)", () => {
  it("acepta formas mencionadas en textos de interfaz y de explicación", () => {
    const item = shortAnswer({ feedback: "Say `bigger`, not `more big`." });
    expect(validateActivity({ ...gameWith(item), title: "Fixture: `bigger`" }).success).toBe(true);
  });

  it("rechaza comillas invertidas sin cerrar o vacías en textos de interfaz y de explicación", () => {
    const expected = {
      field: "items[0].feedback",
      message: "comilla invertida (`) sin cerrar o vacía: marca el inglés así: `bigger`",
    };
    expect(issuesOf(gameWith(shortAnswer({ feedback: "Say `bigger." })))).toEqual([expected]);
    expect(issuesOf(gameWith(shortAnswer({ feedback: "Say `` here." })))).toEqual([expected]);
    expect(issuesOf({ ...validGame(), instructions: "Choose `one." })).toContainEqual({
      ...expected,
      field: "instructions",
    });
  });

  it("rechaza comillas invertidas en el contenido de aprendizaje", () => {
    expect(issuesOf(gameWith(shortAnswer({ prompt: "Fixture `___` sentence." })))).toEqual([
      { field: "items[0].prompt", message: "el texto en inglés no lleva comillas invertidas (`)" },
    ]);
  });
});

describe("FEAT-004 Caso 4: citas en español y tipos de texto", () => {
  const ANGLE_IN_CONTENT = "este campo no lleva comillas angulares (« »)";
  const SPANISH_IN_UI = "aquí no va español: las citas «…» solo van en retroalimentación, reglas, notas y resumen";
  const BAD_ANGLE =
    "comilla angular sin cerrar, vacía o mezclada con comillas invertidas: cita el español así: «más grande que»";
  const unmarked = (fragment: string) =>
    `posible español sin marcar ("${fragment}"): escribe en inglés o cita el español entre «…»`;

  it("acepta citas en español en la retroalimentación de opciones y de ítems escritos", () => {
    const options = [
      { text: "that", correct: false, feedback: "In Spanish you say «más grande que», but «que» is not `that`." },
      { text: "than", correct: true, feedback: "After a comparative like `bigger`, use `than`." },
    ];
    const item = shortAnswer({ id: "sa-2", feedback: "In Spanish, «pintura» can mean both." });
    expect(validateActivity(gameWith(multipleChoice({ options }), item)).success).toBe(true);
  });

  it("rechaza comillas angulares en cada campo de contenido de aprendizaje", () => {
    const quoted = "Fixture «quote»";
    const cases: [Json, string][] = [
      [gameWith(multipleChoice({ prompt: `${quoted}?` })), "items[0].prompt"],
      [gameWith(multipleChoice({ options: [option(quoted, true), option("Fixture B", false)] })), "items[0].options[0].text"],
      [gameWith(shortAnswer({ hint: quoted })), "items[0].hint"],
      [gameWith(shortAnswer({ answerKey: ["fixtures", quoted] })), "items[0].answerKey[1]"],
    ];
    for (const [input, field] of cases) {
      expect(issuesOf(input), field).toEqual([{ field, message: ANGLE_IN_CONTENT }]);
    }
  });

  it("rechaza citas en español en textos de interfaz, aunque estén bien cerradas", () => {
    const quoted = "Fixture «que»";
    const cases: [Json, string][] = [
      [{ ...validGame(), title: quoted }, "title"],
      [{ ...validGame(), instructions: quoted }, "instructions"],
      [{ ...validGame(), objectives: [{ id: "O1", description: quoted }] }, "objectives[0].description"],
    ];
    for (const [input, field] of cases) {
      expect(issuesOf(input), field).toEqual([{ field, message: SPANISH_IN_UI }]);
    }
  });

  it("rechaza la cita sin cerrar, vacía o mezclada con comillas invertidas en una explicación", () => {
    for (const feedback of ["You say «más grande que.", "You say « » here.", "You say «más `big` que»."]) {
      expect(issuesOf(gameWith(shortAnswer({ feedback }))), feedback).toEqual([
        { field: "items[0].feedback", message: BAD_ANGLE },
      ]);
    }
  });

  it("rechaza español sin marcar por tilde o por palabra, en interfaz y en explicación, y cita el fragmento", () => {
    expect(issuesOf({ ...validGame(), title: "Fixture: gramática" })).toEqual([
      { field: "title", message: unmarked("gramática") },
    ]);
    expect(issuesOf({ ...validGame(), instructions: "Choose the word para the space." })).toEqual([
      { field: "instructions", message: unmarked("para") },
    ]);
    expect(issuesOf(gameWith(shortAnswer({ feedback: "Use `than` porque it is a comparative." })))).toEqual([
      { field: "items[0].feedback", message: unmarked("porque") },
    ]);
    const options = [option("Fixture A", true), { text: "Fixture B", correct: false, feedback: "¿Por qué? Use `than`." }];
    expect(issuesOf(gameWith(multipleChoice({ options })))).toEqual([
      { field: "items[0].options[1].feedback", message: unmarked("¿Por") },
    ]);
  });

  // 05-qa-report.md, H1: la frase de la reproducción, en NFD (escapes \u para que la forma
  // no dependa de cómo se guardó este archivo).
  it("rechaza el español sin marcar escrito con tildes descompuestas (NFD), como en NFC", () => {
    const decomposed = "Use `than` after a comparative. Esto es gram\u00e1tica.".normalize("NFD");
    expect(decomposed).not.toContain("\u00e1");
    expect(issuesOf(gameWith(shortAnswer({ feedback: decomposed })))).toEqual([
      { field: "items[0].feedback", message: unmarked("gram\u00e1tica") },
    ]);
  });

  it("el mismo español dentro de una cita o de una forma mencionada pasa", () => {
    const item = shortAnswer({ feedback: "You say «porque es más grande», and a borrowed word like `café` is a form." });
    expect(validateActivity({ ...gameWith(item), title: "Fixture: Los Angeles and Las Vegas" }).success).toBe(true);
  });

  it("da un solo problema por campo: con las marcas mal, no suma el de español sin marcar", () => {
    expect(issuesOf(gameWith(shortAnswer({ feedback: "Se dice «más grande que." })))).toEqual([
      { field: "items[0].feedback", message: BAD_ANGLE },
    ]);
  });

  it("no aplica la heurística al contenido de aprendizaje: un nombre propio con tilde pasa", () => {
    expect(validateActivity(gameWith(multipleChoice({ prompt: "Where did Sofía go?" }))).success).toBe(true);
  });

  it("el texto en español (glosas de la Entrega 2) no admite marcas", () => {
    expect(spanishTextSchema.safeParse("más grande que").success).toBe(true);
    const messages = (text: string) => {
      const result = spanishTextSchema.safeParse(text);
      return result.success ? [] : result.error.issues.map((issue) => issue.message);
    };
    expect(messages("más `grande` que")).toEqual(["el texto en español no lleva comillas invertidas (`)"]);
    expect(messages("«más grande que»")).toEqual([ANGLE_IN_CONTENT]);
  });
});

describe("FEAT-002: duración estimada", () => {
  it("exige la duración", () => {
    expect(issuesOf(without(validGame(), "estimatedMinutes"))).toContainEqual({
      field: "estimatedMinutes",
      message: "falta el campo obligatorio",
    });
  });

  it("acepta un rango y un valor único", () => {
    expect(validateActivity({ ...validGame(), estimatedMinutes: { min: 9, max: 11 } }).success).toBe(true);
    expect(validateActivity({ ...validGame(), estimatedMinutes: { min: 5, max: 5 } }).success).toBe(true);
  });

  it("rechaza min mayor que max, ceros y decimales", () => {
    expect(issuesOf({ ...validGame(), estimatedMinutes: { min: 5, max: 3 } })).toEqual([
      { field: "estimatedMinutes.max", message: "min no puede ser mayor que max" },
    ]);
    expect(issuesOf({ ...validGame(), estimatedMinutes: { min: 0, max: 3 } })).toEqual([
      { field: "estimatedMinutes.min", message: "debe ser al menos 1" },
    ]);
    expect(issuesOf({ ...validGame(), estimatedMinutes: { min: 2.5, max: 3 } })).toEqual([
      { field: "estimatedMinutes.min", message: "debe ser un número entero de minutos" },
    ]);
  });
});

// FEAT-004 (ADR-0010): el texto de apoyo se distingue por `kind` (reading o summary) y
// no por idioma. Mismas aserciones que en FEAT-002, con el campo nuevo.
describe("FEAT-002/FEAT-004: texto de apoyo", () => {
  it("es opcional y acepta una lectura o un resumen", () => {
    const reading = { kind: "reading", title: "Fixture Title", paragraphs: ["Fixture paragraph."] };
    const summary = { kind: "summary", title: "Review", paragraphs: ["Add `-er`: `old`, `older`."] };
    expect(validateActivity({ ...validGame(), supportText: reading }).success).toBe(true);
    expect(validateActivity({ ...validGame(), supportText: summary }).success).toBe(true);
  });

  it("aplica la regla de cada tipo de texto según kind", () => {
    const readingWithMarks = { kind: "reading", title: "Fixture", paragraphs: ["The `old` one."] };
    expect(issuesOf({ ...validGame(), supportText: readingWithMarks })).toEqual([
      {
        field: "supportText.paragraphs[0]",
        message: "el texto en inglés no lleva comillas invertidas (`)",
      },
    ]);
    // El resumen: título de interfaz (sin citas) y párrafos de explicación (con citas).
    const summaryWithQuote = { kind: "summary", title: "Review", paragraphs: ["You say «más oscuro que»: `darker than`."] };
    expect(validateActivity({ ...validGame(), supportText: summaryWithQuote }).success).toBe(true);
    expect(issuesOf({ ...validGame(), supportText: { ...summaryWithQuote, title: "Review «repaso»" } })).toEqual([
      {
        field: "supportText.title",
        message: "aquí no va español: las citas «…» solo van en retroalimentación, reglas, notas y resumen",
      },
    ]);
    expect(issuesOf({ ...validGame(), supportText: { ...readingWithMarks, paragraphs: ["The «old» one."] } })).toEqual([
      { field: "supportText.paragraphs[0]", message: "este campo no lleva comillas angulares (« »)" },
    ]);
  });

  it("rechaza un tipo distinto de reading o summary y la lista de párrafos vacía", () => {
    expect(
      issuesOf({ ...validGame(), supportText: { kind: "poem", title: "Fixture", paragraphs: ["x"] } }),
    ).toEqual([
      { field: "supportText.kind", message: "tipo de texto de apoyo inválido: se esperaba reading o summary" },
    ]);
    expect(
      issuesOf({ ...validGame(), supportText: { kind: "reading", title: "Fixture", paragraphs: [] } }),
    ).toEqual([{ field: "supportText.paragraphs", message: "debe incluir al menos un párrafo" }]);
  });

  it("rechaza la forma de FEAT-002 con lang en lugar de kind", () => {
    const legacy = { lang: "en", title: "Fixture Title", paragraphs: ["Fixture paragraph."] };
    expect(issuesOf({ ...validGame(), supportText: legacy })).toEqual([
      { field: "supportText.kind", message: "falta el campo obligatorio" },
    ]);
  });
});

// FEAT-004: el ejemplo vigente del contrato es el de FEAT-004/02-design.md §1.6 (bloque
// `json entrega-1`). El de FEAT-002 §1.6 documenta el contrato reemplazado por ADR-0010
// (español con tildes y `lang`) y ya no valida.
describe("FEAT-004: el ejemplo del contrato (02-design.md §1.6) es válido", () => {
  it("valida el JSON de ejemplo de la Entrega 1 que recibe learning-designer", () => {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const design = readFileSync(
      path.join(here, "../../docs/features/FEAT-004-material-didactico-arte/02-design.md"),
      "utf8",
    );
    const json = /```json entrega-1\n([\s\S]*?)\n```/.exec(design)?.[1];
    expect(json).toBeDefined();
    const result = validateActivity(JSON.parse(json ?? "null"));
    expect(result.success ? [] : result.issues).toEqual([]);
  });
});
