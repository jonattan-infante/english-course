// Corrección de respuestas del motor de cuestionario (FEAT-002, ADR-0004).
// Lógica pura: compara contra la clave pregenerada, sin red ni IA (ADR-0001).
import type { ActivityItem } from "../../content-schema/activity.ts";
import { normalizeAnswer } from "../../content-schema/answer-normalization.ts";

// La normalización es parte del contrato del contenido (el esquema la usa para
// detectar opciones repetidas): vive en content-schema y se reexporta aquí.
export { normalizeAnswer };

/** Lo que respondió el alumno en un ítem. */
export type Response =
  | { type: "multiple-choice"; optionIndex: number }
  | { type: "short-answer"; text: string };

/** Respuesta que queda vacía tras normalizar: no consume el intento. */
export function isBlankAnswer(raw: string): boolean {
  return normalizeAnswer(raw) === "";
}

/** La respuesta escrita coincide, normalizada, con alguna respuesta aceptada. */
export function isAcceptedAnswer(answerKey: readonly string[], raw: string): boolean {
  const answer = normalizeAnswer(raw);
  return answer !== "" && answerKey.some((accepted) => normalizeAnswer(accepted) === answer);
}

export function evaluate(item: ActivityItem, response: Response): boolean {
  if (item.type === "multiple-choice") {
    return (
      response.type === "multiple-choice" && item.options[response.optionIndex]?.correct === true
    );
  }
  return response.type === "short-answer" && isAcceptedAnswer(item.answerKey, response.text);
}

/** Texto de la respuesta correcta: la opción correcta o la forma canónica (answerKey[0]). */
export function correctAnswerText(item: ActivityItem): string {
  if (item.type === "multiple-choice") {
    return item.options.find((option) => option.correct)?.text ?? "";
  }
  return item.answerKey[0] ?? "";
}

/** Texto de lo que respondió el alumno, tal como lo eligió o lo escribió. */
export function responseText(item: ActivityItem, response: Response): string {
  if (response.type === "multiple-choice") {
    return item.type === "multiple-choice" ? (item.options[response.optionIndex]?.text ?? "") : "";
  }
  return response.text.trim();
}
