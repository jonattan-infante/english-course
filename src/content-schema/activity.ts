// Esquema de actividad: fuente de verdad de la forma del contenido en content/.
//
// Base mínima que exige el gate (FEAT-001): nivel CEFR, objetivos, público,
// formato y clave de respuestas por ítem; audio con transcripción y video con
// subtítulos. Los motores lo extienden en su propia feature.
//
// Este módulo también lo ejecuta Node directamente (scripts/validate-content.ts,
// sin compilar): no uses el alias `@/` y escribe las importaciones relativas con
// extensión `.ts`.
import * as z from "zod";

export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export const ACTIVITY_FORMATS = [
  "individual-game",
  "competitive-game",
  "audio",
  "video",
] as const;
export type ActivityFormat = (typeof ACTIVITY_FORMATS)[number];

const nonEmptyText = z.string().trim().min(1, "no puede estar vacío");

export const cefrLevelSchema = z.enum(CEFR_LEVELS, {
  error: `nivel CEFR inválido: se esperaba uno de ${CEFR_LEVELS.join(", ")}`,
});

export const activityItemSchema = z.strictObject({
  id: nonEmptyText,
  prompt: nonEmptyText,
  // Todas las respuestas aceptadas (variantes, contracciones, mayúsculas...).
  answerKey: z
    .array(nonEmptyText)
    .min(1, "debe incluir al menos una respuesta aceptada"),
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
  title: nonEmptyText,
  // Instrucciones para el alumno, en español.
  instructions: nonEmptyText,
  level: cefrLevelSchema,
  objectives: z
    .array(nonEmptyText)
    .min(1, "debe incluir al menos un objetivo de aprendizaje"),
  audience: nonEmptyText,
  items: itemsSchema,
};

const formatLiteral = <F extends ActivityFormat>(format: F) => z.literal(format);

export const activitySchema = z.discriminatedUnion(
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
);

export type Activity = z.infer<typeof activitySchema>;
export type ActivityItem = z.infer<typeof activityItemSchema>;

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
