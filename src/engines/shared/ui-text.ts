// Textos fijos que muestra el motor (FEAT-004, 02-design.md §1.7; ADR-0008: la app está
// en inglés). Viven aquí y no en cada componente para que `language-auditor` revise el
// nivel en un solo lugar y `ui-designer` ajuste la redacción sin tocar componentes (solo
// los valores, avisando a `software-engineer`: los tests afirman los literales).
//
// Vocabulario fijo de interfaz (01-spec.md, criterio de nivel, punto 5): la misma palabra
// para la misma acción en toda la app. Los textos con números son funciones.
//
// Los textos de la plataforma (inicio, cabecera de la actividad, 404) están en
// src/app/_lib/ui-text.ts: un motor no depende de app/.
export const ENGINE_TEXT = {
  // Botones
  start: "Start",
  check: "Check",
  next: "Next",
  seeScore: "See your score",
  tryAgain: "Try again",

  // Pregunta
  questionHeading: (position: number, total: number) => `Question ${position} of ${total}`,
  /** Resumen del <details> para releer el texto de apoyo; le sigue el título. */
  readTextAgain: "Read the text again:",
  answerFieldLabel: "Your answer",
  chooseAnswerFirst: "Choose an answer first.",
  writeAnswerFirst: "Write your answer first.",
  /**
   * Lo oye el lector de pantalla en lugar de la línea del hueco (PromptText). Es
   * "space", la palabra A2 con la que las instrucciones nombran el hueco: una palabra
   * para cada cosa (FEAT-004, 07-review.md, H3).
   */
  blank: "(space)",

  // Rótulos de la opción comprobada (dentro del label: forman el nombre accesible)
  chosenBadge: "Your answer",
  correctBadge: "Correct answer",

  // Retroalimentación
  correct: "Correct",
  /** "Wrong" y no "Incorrect", que es B1 (FEAT-004, 07-review.md, H11). */
  incorrect: "Wrong",
  yourAnswer: "Your answer:",
  correctAnswer: "Correct answer:",

  // Resultado
  resultHeading: "Your score",
  score: (score: number, total: number) => `You got ${score} of ${total} right.`,
  allRight: "You got all the questions right.",
  reviewHeading: "Questions you got wrong",
  /** Rótulo de cada pregunta fallada en el repaso; le sigue el enunciado. */
  reviewQuestion: (position: number) => `Question ${position}:`,
  /** Puntaje gráfico del mural (decorativo, aria-hidden), junto al número: "of 8". */
  scoreTotal: (total: number) => `of ${total}`,
} as const;
