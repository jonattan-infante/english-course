// Normalización de respuestas (ADR-0004, punto 1; 02-design.md §4.1). Es parte del
// contrato del contenido: define qué acepta una `answerKey` y cuándo dos opciones
// son la misma. La usan el esquema (opciones repetidas) y el motor (corrección).
//
// Módulo puro. Node lo ejecuta desde scripts/ a través del esquema: sin el alias
// `@/` y con importaciones relativas `.ts`.

/**
 * Pasos, en orden:
 * 1. Representación Unicode NFC (no cambia letras).
 * 2. Apóstrofos tipográficos ‘ ’ -> '.
 * 3. Todo tramo de espacios en blanco (incluidos el espacio duro y el tabulador)
 *    -> un espacio; sin espacios al inicio ni al final.
 * 4. Un punto final opcional.
 * 5. Minúsculas.
 * Nada más: sin coincidencia aproximada, porque la ortografía es parte del objetivo.
 */
export function normalizeAnswer(raw: string): string {
  return raw
    .normalize("NFC")
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.$/, "")
    .trim()
    .toLowerCase();
}
