// Sintaxis de los textos del contenido, compartida por el esquema, los motores y la
// app (ADR-0010, punto 4; reemplaza el punto 2 de ADR-0004):
// - Hueco: 3 o más guiones bajos seguidos ("___").
// - Forma mencionada (inglés citado como forma, no como prosa): entre comillas
//   invertidas (`than`). Se admite en textos de interfaz y de explicación.
// - Cita en español: entre comillas angulares («más grande que»). Solo en textos de
//   explicación (retroalimentación, resumen y, desde la Entrega 2, reglas y notas).
//
// Qué marca admite cada campo lo decide el esquema (activity.ts) según su tipo de
// texto; este módulo solo sabe leer las marcas y detectar errores de marcado.
//
// Módulo puro. Node lo ejecuta desde scripts/ a través del esquema: sin el alias
// `@/` y con importaciones relativas `.ts`.

/** Marca que encierra una forma mencionada en inglés. */
export const MENTION_MARK = "`";
/** Abre una cita en español. */
export const SPANISH_OPEN = "«";
/** Cierra una cita en español. */
export const SPANISH_CLOSE = "»";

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

/** Tramo de un texto con marcas: prosa, forma mencionada o cita en español. */
export interface InlineSpan {
  kind: "plain" | "mention" | "spanish";
  text: string;
}

/**
 * Problema de marcado:
 * - `mention`: comilla invertida sin cerrar o par vacío.
 * - `spanish`: comilla angular sin cerrar, vacía, anidada, suelta o mezclada con
 *   comillas invertidas.
 * - `spanish-not-allowed`: comillas angulares en un texto que no admite citas.
 */
export type InlineMarkProblem = "mention" | "spanish" | "spanish-not-allowed";

type Tokenized = { spans: InlineSpan[]; problem: null } | { spans: null; problem: "mention" | "spanish" };

/** Recorre el texto de izquierda a derecha y devuelve sus tramos o el primer problema. */
function tokenize(text: string): Tokenized {
  const spans: InlineSpan[] = [];
  let plain = "";
  const flush = () => {
    if (plain.length > 0) {
      spans.push({ kind: "plain", text: plain });
      plain = "";
    }
  };

  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char === MENTION_MARK) {
      const end = text.indexOf(MENTION_MARK, index + 1);
      if (end === -1) {
        return { spans: null, problem: "mention" };
      }
      const inner = text.slice(index + 1, end);
      if (inner.trim().length === 0) {
        return { spans: null, problem: "mention" };
      }
      if (inner.includes(SPANISH_OPEN) || inner.includes(SPANISH_CLOSE)) {
        return { spans: null, problem: "spanish" };
      }
      flush();
      spans.push({ kind: "mention", text: inner });
      index = end + 1;
    } else if (char === SPANISH_OPEN) {
      const end = text.indexOf(SPANISH_CLOSE, index + 1);
      if (end === -1) {
        return { spans: null, problem: "spanish" };
      }
      const inner = text.slice(index + 1, end);
      if (inner.trim().length === 0 || inner.includes(SPANISH_OPEN) || inner.includes(MENTION_MARK)) {
        return { spans: null, problem: "spanish" };
      }
      flush();
      spans.push({ kind: "spanish", text: inner });
      index = end + 1;
    } else if (char === SPANISH_CLOSE) {
      return { spans: null, problem: "spanish" };
    } else {
      plain += char;
      index += 1;
    }
  }
  flush();
  return { spans, problem: null };
}

/**
 * Revisa las marcas de un texto de interfaz (`spanish: false`) o de explicación
 * (`spanish: true`). Devuelve el primer problema o `null` si las marcas son válidas.
 */
export function checkInlineMarks(text: string, options: { spanish: boolean }): InlineMarkProblem | null {
  if (!options.spanish && (text.includes(SPANISH_OPEN) || text.includes(SPANISH_CLOSE))) {
    return "spanish-not-allowed";
  }
  return tokenize(text).problem;
}

/**
 * Divide un texto en prosa, formas mencionadas y citas en español. Si las marcas no
 * son válidas (el esquema lo impide), devuelve el texto completo como prosa, sin
 * perder caracteres.
 */
export function parseInlineText(text: string): InlineSpan[] {
  const { spans } = tokenize(text);
  return spans ?? [{ kind: "plain", text }];
}

// Heurística de español sin marcar (02-design.md §1.3). Es una red para errores
// honestos (una retroalimentación traducida a medias), no un detector de idioma:
// una frase en español sin tildes ni estas palabras pasa, y la juzga el auditor.
const SPANISH_CHARACTER = /[áéíóúñü¿¡ÁÉÍÓÚÑÜ]/u;
const WORD_CHARACTER = /[\p{L}\p{M}\p{N}¿¡]/u;
/** Palabras que no existen en inglés. Solo en minúscula: `Los Angeles` y `Las Vegas` pasan. */
export const SPANISH_ONLY_WORDS = ["que", "los", "las", "del", "una", "pero", "porque", "para", "muy", "como"] as const;
const SPANISH_WORD = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${SPANISH_ONLY_WORDS.join("|")})(?![\\p{L}\\p{M}\\p{N}])`, "u");

/** Palabra completa que contiene la posición `at`, para citarla en el mensaje. */
function wordAround(text: string, at: number): string {
  let start = at;
  let end = at + 1;
  while (start > 0 && WORD_CHARACTER.test(text[start - 1] ?? "")) {
    start -= 1;
  }
  while (end < text.length && WORD_CHARACTER.test(text[end] ?? "")) {
    end += 1;
  }
  return text.slice(start, end);
}

/**
 * Busca español sin marcar en la prosa, fuera de `…` y de «…»: un carácter propio
 * del español (á é í ó ú ñ ü ¿ ¡) o una palabra de SPANISH_ONLY_WORDS en minúscula.
 * Devuelve la primera palabra sospechosa (en NFC) o `null`.
 *
 * Revisa el texto en NFC, como normalizeAnswer: una tilde escrita como letra más
 * acento combinante (NFD, típico de un texto pegado desde un PDF o desde macOS) se ve
 * igual que la precompuesta y SPANISH_CHARACTER solo busca la precompuesta
 * (05-qa-report.md de FEAT-004, H1). NFC no cambia las marcas `, « ni ».
 */
export function findUnmarkedSpanish(text: string): string | null {
  for (const span of parseInlineText(text.normalize("NFC"))) {
    if (span.kind !== "plain") {
      continue;
    }
    const character = SPANISH_CHARACTER.exec(span.text);
    const word = SPANISH_WORD.exec(span.text);
    const first = [character, word]
      .filter((match): match is RegExpExecArray => match !== null)
      .sort((a, b) => a.index - b.index)[0];
    if (first) {
      return first === word ? first[0] : wordAround(span.text, first.index);
    }
  }
  return null;
}

/** Texto sin marcas, para lugares sin formato (p. ej. el <title> de la página). */
export function toPlainText(text: string): string {
  return [MENTION_MARK, SPANISH_OPEN, SPANISH_CLOSE].reduce((plain, mark) => plain.split(mark).join(""), text);
}
