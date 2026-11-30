// Solo para tests: ítems sintéticos del motor. No es contenido de aprendizaje real.
import type { MultipleChoiceItem, ShortAnswerItem, SupportText } from "../../content-schema/activity.ts";

export function syntheticMultipleChoice(overrides: Partial<MultipleChoiceItem> = {}): MultipleChoiceItem {
  return {
    id: "mc-1",
    type: "multiple-choice",
    objective: "O1",
    prompt: "Which fixture is ___?",
    options: [
      { text: "Fixture wrong", correct: false, feedback: "Distractor: `fixture wrong` no aplica." },
      { text: "Fixture right", correct: true, feedback: "La regla: `fixture right` es la forma correcta." },
    ],
    ...overrides,
  };
}

export function syntheticShortAnswer(overrides: Partial<ShortAnswerItem> = {}): ShortAnswerItem {
  return {
    id: "sa-1",
    type: "short-answer",
    objective: "O1",
    prompt: "The second fixture is ___ than the first one.",
    hint: "big",
    answerKey: ["bigger"],
    feedback: "`big` duplica la consonante: `bigger`.",
    ...overrides,
  };
}

export const syntheticSupportText: SupportText = {
  kind: "reading",
  title: "Fixture Reading",
  paragraphs: ["Fixture paragraph one.", "Fixture paragraph two."],
};
