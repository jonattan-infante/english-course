// Textos fijos de la plataforma: inicio, cabecera y pantalla inicial de una actividad,
// fichas de metadatos, 404 y metadatos de la página (FEAT-004, 02-design.md §1.7;
// ADR-0008: la app está en inglés). Viven aquí y no en cada página para que
// `language-auditor` revise el nivel en un solo lugar y `ui-designer` ajuste la redacción
// sin tocar componentes (solo los valores, avisando a `software-engineer`: los tests
// afirman los literales).
//
// Los textos del motor están en src/engines/shared/ui-text.ts.
import type { CefrLevel, EstimatedMinutes } from "../../content-schema/activity.ts";

export const SITE_TEXT = {
  /** Nombre del sitio: <title> del inicio, h1 del inicio y sufijo del <title> de cada actividad. */
  siteName: "English practice",
  /**
   * <meta name="description">. El mismo texto que la entrada del inicio. Describe lo que
   * hay hoy, sin prometer formatos futuros (audio, video y juegos están por construir:
   * PRODUCT.md), con vocabulario A2 (07-review.md, H12).
   */
  siteDescription:
    "Activities to practice English, for adults who speak Spanish. Answer questions, check your answers, and learn why they are right or wrong.",

  // Inicio
  homeIntro:
    "Activities to practice English, for adults who speak Spanish. Answer questions, check your answers, and learn why they are right or wrong.",
  activitiesHeading: "Activities",
  noActivities: "There are no activities here yet.",

  // Página de actividad
  backToActivities: "Back to all activities",
  goalsHeading: "Goals",
  instructionsHeading: "What to do",

  // 404
  notFoundTitle: "Page not found",
  notFoundText: "We cannot find this page. Maybe it moved.",
} as const;

/** "Level A2". */
export function formatLevel(level: CefrLevel): string {
  return `Level ${level}`;
}

/** <title> de una actividad: "<título sin marcas> · English practice". */
export function formatActivityTitle(plainTitle: string): string {
  return `${plainTitle} · ${SITE_TEXT.siteName}`;
}

/** "9 to 11 minutes", "10 minutes", "1 minute". Sin guion: el lector lo leería como resta. */
export function formatDuration({ min, max }: EstimatedMinutes): string {
  const unit = (minutes: number) => (minutes === 1 ? "minute" : "minutes");
  return min === max ? `${min} ${unit(min)}` : `${min} to ${max} ${unit(max)}`;
}

/** "8 questions", "1 question". */
export function formatQuestionCount(count: number): string {
  return `${count} ${count === 1 ? "question" : "questions"}`;
}
