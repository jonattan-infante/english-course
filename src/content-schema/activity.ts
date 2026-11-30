// Esquema de actividad: fuente de verdad de la forma del contenido en content/.
//
// Base que exige el gate (FEAT-001): nivel CEFR, objetivos, público, formato y
// clave de respuestas por ítem; audio con transcripción y video con subtítulos.
// FEAT-002 (ADR-0004) agrega los tipos de ítem del motor de cuestionario,
// objetivos con id referenciados por cada ítem, duración estimada y texto de apoyo.
// Contrato completo: docs/adr/0004-* y
// docs/features/FEAT-002-arte-y-expresion-creativa/02-design.md (§1).
// FEAT-004 (ADR-0010, punto 4) reemplaza el idioma de cada texto: el tipo de texto
// de cada campo fija qué marcas admite, y el texto de apoyo se distingue por `kind`.
// Detalle: docs/features/FEAT-004-material-didactico-arte/02-design.md (§1.2, §1.3).
//
// Este módulo también lo ejecuta Node directamente (scripts/validate-content.ts,
// sin compilar): no uses el alias `@/` y escribe las importaciones relativas con
// extensión `.ts`.
import * as z from "zod";
import { normalizeAnswer } from "./answer-normalization.ts";
import {
  type InlineMarkProblem,
  MENTION_MARK,
  SPANISH_CLOSE,
  SPANISH_OPEN,
  checkInlineMarks,
  countGaps,
  findUnmarkedSpanish,
} from "./inline-text.ts";

export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export const ACTIVITY_FORMATS = [
  "individual-game",
  "competitive-game",
  "audio",
  "video",
] as const;
export type ActivityFormat = (typeof ACTIVITY_FORMATS)[number];

export const ITEM_TYPES = ["multiple-choice", "short-answer"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

/** Id de objetivo: el mismo del spec (O1, O2...). */
export const OBJECTIVE_ID_PATTERN = /^O[1-9][0-9]*$/;

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 4;
const MAX_MINUTES = 120;

const nonEmptyText = z.string().trim().min(1, "no puede estar vacío");

// Tipos de texto (02-design.md §1.2). Cada campo da un solo problema a la vez: el
// primero de marcado y, solo con las marcas bien, el de español sin marcar.
const MARK_MESSAGES: Record<InlineMarkProblem, string> = {
  mention: "comilla invertida (`) sin cerrar o vacía: marca el inglés así: `bigger`",
  spanish:
    "comilla angular sin cerrar, vacía o mezclada con comillas invertidas: cita el español así: «más grande que»",
  "spanish-not-allowed":
    "aquí no va español: las citas «…» solo van en retroalimentación, reglas, notas y resumen",
};

const hasAngleQuote = (text: string) => text.includes(SPANISH_OPEN) || text.includes(SPANISH_CLOSE);

/**
 * Contenido de aprendizaje (enunciado, opción, pista, clave, lectura): inglés sin
 * marcas. Se muestra entero con lang="en" translate="no".
 */
export const contentTextSchema = nonEmptyText.superRefine((text, ctx) => {
  if (text.includes(MENTION_MARK)) {
    ctx.addIssue({ code: "custom", message: "el texto en inglés no lleva comillas invertidas (`)" });
  } else if (hasAngleQuote(text)) {
    ctx.addIssue({ code: "custom", message: "este campo no lleva comillas angulares (« »)" });
  }
});

/** Revisa marcas y, si están bien, la heurística de español sin marcar. */
function checkMarkedText(spanish: boolean) {
  return (text: string, ctx: z.core.$RefinementCtx<string>) => {
    const problem = checkInlineMarks(text, { spanish });
    if (problem) {
      ctx.addIssue({ code: "custom", message: MARK_MESSAGES[problem] });
      return;
    }
    const fragment = findUnmarkedSpanish(text);
    if (fragment) {
      ctx.addIssue({
        code: "custom",
        message: `posible español sin marcar ("${fragment}"): escribe en inglés o cita el español entre «…»`,
      });
    }
  };
}

/**
 * Interfaz (título, instrucciones, objetivos, título del resumen): inglés al nivel
 * de la actividad, con formas mencionadas entre comillas invertidas. Sin español.
 */
export const uiTextSchema = nonEmptyText.superRefine(checkMarkedText(false));

/**
 * Explicación (retroalimentación, párrafos del resumen): como la interfaz, y además
 * citas cortas en español entre comillas angulares para nombrar el calco.
 */
export const explanationTextSchema = nonEmptyText.superRefine(checkMarkedText(true));

/**
 * Español (equivalentes de glosas y ejemplos; los campos llegan en la Entrega 2): el
 * campo entero es español, sin marcas. Se muestra con lang="es" translate="no".
 */
export const spanishTextSchema = nonEmptyText.superRefine((text, ctx) => {
  if (text.includes(MENTION_MARK)) {
    ctx.addIssue({ code: "custom", message: "el texto en español no lleva comillas invertidas (`)" });
  } else if (hasAngleQuote(text)) {
    ctx.addIssue({ code: "custom", message: "este campo no lleva comillas angulares (« »)" });
  }
});

export const cefrLevelSchema = z.enum(CEFR_LEVELS, {
  error: `nivel CEFR inválido: se esperaba uno de ${CEFR_LEVELS.join(", ")}`,
});

const objectiveIdSchema = z
  .string()
  .regex(OBJECTIVE_ID_PATTERN, "id de objetivo inválido: usa O1, O2…");

export const objectiveSchema = z.strictObject({
  id: objectiveIdSchema,
  description: uiTextSchema,
});

const objectivesSchema = z
  .array(objectiveSchema)
  .min(1, "debe incluir al menos un objetivo de aprendizaje")
  .superRefine((objectives, ctx) => {
    const seen = new Set<string>();
    objectives.forEach((objective, index) => {
      if (seen.has(objective.id)) {
        ctx.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `id de objetivo repetido: "${objective.id}"`,
        });
      }
      seen.add(objective.id);
    });
  });

export const optionSchema = z.strictObject({
  text: contentTextSchema,
  correct: z.boolean(),
  // Por qué esta opción está bien o mal.
  feedback: explanationTextSchema,
});

const optionsSchema = z
  .array(optionSchema)
  .min(MIN_OPTIONS, `debe tener al menos ${MIN_OPTIONS} opciones`)
  .max(MAX_OPTIONS, `debe tener como máximo ${MAX_OPTIONS} opciones`)
  .superRefine((options, ctx) => {
    const correct = options.filter((option) => option.correct).length;
    if (correct === 0) {
      ctx.addIssue({
        code: "custom",
        message: 'ninguna opción es correcta: marca exactamente una con "correct": true',
      });
    } else if (correct > 1) {
      ctx.addIssue({
        code: "custom",
        message: `hay ${correct} opciones correctas: debe haber exactamente una`,
      });
    }
    const seen = new Set<string>();
    options.forEach((option, index) => {
      // Misma normalización que las respuestas escritas (H3 de QA): dos opciones que
      // el alumno no podría distinguir ("it's" e "it’s") cuentan como repetidas.
      const key = normalizeAnswer(option.text);
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: [index, "text"],
          message: `opción repetida: "${option.text}"`,
        });
      }
      seen.add(key);
    });
  });

const itemBase = {
  id: nonEmptyText,
  // Objetivo del spec al que sirve el ítem; debe estar declarado en `objectives`.
  objective: objectiveIdSchema,
};

/** Opción múltiple de respuesta única. La clave es la opción con `correct: true`. */
export const multipleChoiceItemSchema = z.strictObject({
  ...itemBase,
  type: z.literal("multiple-choice"),
  prompt: contentTextSchema.refine(
    (text) => countGaps(text) <= 1,
    "puede tener como máximo un hueco (___)",
  ),
  options: optionsSchema,
});

/** Respuesta escrita en un hueco, con pista y lista cerrada de respuestas aceptadas. */
export const shortAnswerItemSchema = z.strictObject({
  ...itemBase,
  type: z.literal("short-answer"),
  prompt: contentTextSchema.refine(
    (text) => text.length === 0 || countGaps(text) === 1,
    "debe tener exactamente un hueco (___)",
  ),
  // Se muestra entre paréntesis justo después del hueco.
  hint: contentTextSchema,
  // Todas las respuestas aceptadas; [0] es la forma canónica que se muestra al fallar.
  answerKey: z
    .array(contentTextSchema)
    .min(1, "debe incluir al menos una respuesta aceptada"),
  feedback: explanationTextSchema,
});

export const activityItemSchema = z.discriminatedUnion(
  "type",
  [multipleChoiceItemSchema, shortAnswerItemSchema],
  { error: `tipo de ítem inválido: se esperaba ${ITEM_TYPES.join(" o ")}` },
);

export const SUPPORT_TEXT_KINDS = ["reading", "summary"] as const;
export type SupportTextKind = (typeof SUPPORT_TEXT_KINDS)[number];

/**
 * Texto de apoyo: una lectura (`reading`, contenido de aprendizaje) o un resumen
 * (`summary`, explicación con título de interfaz). Lo distingue su papel, no su
 * idioma: los dos están en inglés (ADR-0010).
 */
export const supportTextSchema = z.discriminatedUnion(
  "kind",
  [
    z.strictObject({
      kind: z.literal("reading"),
      title: contentTextSchema,
      paragraphs: z.array(contentTextSchema).min(1, "debe incluir al menos un párrafo"),
    }),
    z.strictObject({
      kind: z.literal("summary"),
      title: uiTextSchema,
      paragraphs: z.array(explanationTextSchema).min(1, "debe incluir al menos un párrafo"),
    }),
  ],
  { error: `tipo de texto de apoyo inválido: se esperaba ${SUPPORT_TEXT_KINDS.join(" o ")}` },
);

const minutesSchema = z
  .int({ error: "debe ser un número entero de minutos" })
  .min(1, "debe ser al menos 1")
  .max(MAX_MINUTES, `debe ser como máximo ${MAX_MINUTES}`);

export const estimatedMinutesSchema = z
  .strictObject({ min: minutesSchema, max: minutesSchema })
  .refine((minutes) => minutes.min <= minutes.max, {
    error: "min no puede ser mayor que max",
    path: ["max"],
  });

const itemsSchema = z
  .array(activityItemSchema)
  .min(1, "debe incluir al menos un ítem")
  .superRefine((items, ctx) => {
    const seen = new Set<string>();
    items.forEach((item, index) => {
      if (seen.has(item.id)) {
        ctx.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `id repetido: "${item.id}"`,
        });
      }
      seen.add(item.id);
    });
  });

const commonFields = {
  // Título e instrucciones para el alumno: texto de interfaz, en inglés.
  title: uiTextSchema,
  instructions: uiTextSchema,
  level: cefrLevelSchema,
  objectives: objectivesSchema,
  // Metadato para la revisión; no se muestra al alumno.
  audience: nonEmptyText,
  estimatedMinutes: estimatedMinutesSchema,
  // Lectura o resumen que se lee antes de los ítems y se puede releer.
  supportText: supportTextSchema.optional(),
  items: itemsSchema,
};

const formatLiteral = <F extends ActivityFormat>(format: F) => z.literal(format);

interface CoverageInput {
  objectives: readonly { id: string }[];
  items: readonly { objective: string }[];
}

/**
 * Cobertura en los dos sentidos (ADR-0004, punto 3): ningún ítem apunta a un
 * objetivo no declarado y ningún objetivo queda sin ítems. Si faltan objetivos o
 * ítems, ese error ya se reporta y el cruce solo agregaría ruido; Zod además no
 * llega aquí si hay errores de tipo.
 */
function checkObjectiveCoverage(activity: CoverageInput, ctx: z.core.$RefinementCtx) {
  if (activity.objectives.length === 0 || activity.items.length === 0) {
    return;
  }
  const declared = new Set(activity.objectives.map((objective) => objective.id));
  activity.items.forEach((item, index) => {
    if (!declared.has(item.objective)) {
      ctx.addIssue({
        code: "custom",
        path: ["items", index, "objective"],
        message: `objetivo no declarado en objectives: "${item.objective}"`,
      });
    }
  });
  const used = new Set(activity.items.map((item) => item.objective));
  activity.objectives.forEach((objective, index) => {
    if (!used.has(objective.id)) {
      ctx.addIssue({
        code: "custom",
        path: ["objectives", index, "id"],
        message: `ningún ítem trabaja este objetivo: "${objective.id}"`,
      });
    }
  });
}

export const activitySchema = z
  .discriminatedUnion(
    "format",
    [
      z.strictObject({ ...commonFields, format: formatLiteral("individual-game") }),
      z.strictObject({ ...commonFields, format: formatLiteral("competitive-game") }),
      z.strictObject({
        ...commonFields,
        format: formatLiteral("audio"),
        transcript: nonEmptyText,
      }),
      z.strictObject({
        ...commonFields,
        format: formatLiteral("video"),
        // Formato de la pista (WebVTT, embed...) pendiente de D3; hoy basta con
        // que exista y no esté vacía.
        subtitles: nonEmptyText,
      }),
    ],
    {
      error: `formato inválido: se esperaba uno de ${ACTIVITY_FORMATS.join(", ")}`,
    },
  )
  .superRefine(checkObjectiveCoverage);

export type Activity = z.infer<typeof activitySchema>;
export type ActivityItem = z.infer<typeof activityItemSchema>;
export type MultipleChoiceItem = z.infer<typeof multipleChoiceItemSchema>;
export type ShortAnswerItem = z.infer<typeof shortAnswerItemSchema>;
export type ActivityOption = z.infer<typeof optionSchema>;
export type Objective = z.infer<typeof objectiveSchema>;
export type SupportText = z.infer<typeof supportTextSchema>;
export type EstimatedMinutes = z.infer<typeof estimatedMinutesSchema>;

/** Problema de validación legible: campo (ruta) y mensaje en español. */
export interface ActivityIssue {
  field: string;
  message: string;
}

export type ActivityValidation =
  | { success: true; data: Activity }
  | { success: false; issues: ActivityIssue[] };

const commonSchema = z.object(commonFields);
const spanishErrors = z.locales.es().localeError;

/**
 * Valida una actividad y devuelve todos los problemas con la ruta del campo.
 * Si falta `format` (o no es válido), Zod no sabe qué variante aplicar y no
 * revisa el resto; por eso los campos comunes se revisan aparte para reportar
 * todos los faltantes de una sola vez.
 */
export function validateActivity(input: unknown): ActivityValidation {
  // Sin esto, Zod responde "formato inválido" para un arreglo o null en la
  // raíz, que se confunde con el campo `format`.
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    return {
      success: false,
      issues: [
        {
          field: "(raíz)",
          message: `se esperaba un objeto JSON ({ ... }) con los campos de la actividad; se recibió ${describeType(input)}`,
        },
      ],
    };
  }

  const result = activitySchema.safeParse(input, { error: spanishErrors });
  if (result.success) {
    return { success: true, data: result.data };
  }

  let issues: z.core.$ZodIssue[] = result.error.issues;
  const formatUnresolved = issues.some(
    (issue) => issue.code === "invalid_union" && formatPath(issue.path) === "format",
  );
  if (formatUnresolved) {
    const common = commonSchema.safeParse(input, { error: spanishErrors });
    if (!common.success) {
      issues = [...issues, ...common.error.issues];
    }
  }

  return { success: false, issues: issues.flatMap((issue) => describe(issue, input)) };
}

function describe(issue: z.core.$ZodIssue, input: unknown): ActivityIssue[] {
  if (issue.code === "unrecognized_keys") {
    return issue.keys.map((key) => ({
      field: formatPath([...issue.path, key]),
      message: "campo no reconocido",
    }));
  }
  const missing = issue.path.length > 0 && valueAt(input, issue.path) === undefined;
  return [
    {
      field: formatPath(issue.path),
      message: missing ? "falta el campo obligatorio" : issue.message,
    },
  ];
}

const TYPE_NAMES: Record<string, string> = {
  string: "un texto",
  number: "un número",
  boolean: "un booleano",
  undefined: "nada",
};

function describeType(input: unknown): string {
  if (input === null) {
    return "null";
  }
  if (Array.isArray(input)) {
    return "un arreglo";
  }
  return TYPE_NAMES[typeof input] ?? typeof input;
}

function valueAt(input: unknown, path: readonly PropertyKey[]): unknown {
  let current: unknown = input;
  for (const key of path) {
    if (current === null || typeof current !== "object") {
      return undefined;
    }
    current = (current as Record<PropertyKey, unknown>)[key];
  }
  return current;
}

/** ["items", 0, "answerKey"] -> "items[0].answerKey"; [] -> "(raíz)". */
export function formatPath(path: readonly PropertyKey[]): string {
  if (path.length === 0) {
    return "(raíz)";
  }
  return path
    .map((key, index) => {
      if (typeof key === "number") {
        return `[${key}]`;
      }
      const name = String(key);
      return index === 0 ? name : `.${name}`;
    })
    .join("");
}
