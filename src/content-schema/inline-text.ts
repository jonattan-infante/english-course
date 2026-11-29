// Sintaxis de los textos del contenido (ADR-0004), compartida por el esquema, los
// motores y la app:
// - Hueco: 3 o más guiones bajos seguidos ("___").
// - Inglés dentro de un texto en español: entre comillas invertidas (`bigger`).
//
// Módulo puro. Node lo ejecuta desde scripts/ a través del esquema: sin el alias
// `@/` y con importaciones relativas `.ts`.

/** Marca que encierra un fragmento en inglés dentro de un texto en español. */
export const ENGLISH_MARK = "`";

const GAP_SOURCE = "_{3,}";

/** Cantidad de huecos ("___") del texto. */
export function countGaps(text: string): number {
  return text.match(new RegExp(GAP_SOURCE, "g"))?.length ?? 0;
}

export type PromptPart = { kind: "text"; text: string } | { kind: "gap" };

/** Separa un enunciado en tramos de texto y huecos, en orden. */
export function splitGaps(text: string): PromptPart[] {
  const parts: PromptPart[] = [];
  text.split(new RegExp(`(${GAP_SOURCE})`)).forEach((chunk, index) => {
    if (index % 2 === 1) {
      parts.push({ kind: "gap" });
    } else if (chunk.length > 0) {
      parts.push({ kind: "text", text: chunk });
    }
  });
  return parts;
}

/** Las comillas invertidas forman pares cerrados y ningún par está vacío. */
export function hasBalancedMarks(text: string): boolean {
  const chunks = text.split(ENGLISH_MARK);
  if (chunks.length % 2 === 0) {
    return false;
  }
  return chunks.every((chunk, index) => index % 2 === 0 || chunk.trim().length > 0);
}

export interface InlineSegment {
  lang: "es" | "en";
  text: string;
}

/**
 * Divide un texto en español en tramos en español y fragmentos en inglés. Si las
 * marcas no están balanceadas (el esquema lo impide), devuelve el texto completo
 * como español, sin perder caracteres.
 */
export function parseInlineEnglish(text: string): InlineSegment[] {
  if (!hasBalancedMarks(text)) {
    return [{ lang: "es", text }];
  }
  return text
    .split(ENGLISH_MARK)
    .map((chunk, index): InlineSegment => ({ lang: index % 2 === 0 ? "es" : "en", text: chunk }))
    .filter((segment) => segment.text.length > 0);
}

/** Texto sin marcas, para lugares sin formato (p. ej. el <title> de la página). */
export function toPlainText(text: string): string {
  return text.split(ENGLISH_MARK).join("");
}
