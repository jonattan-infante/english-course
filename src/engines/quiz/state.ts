// Estado del flujo del motor de cuestionario (02-design.md §4.2). Reductor puro:
// un intento por ítem, en el orden del contenido; resultado final; repetir.
import type { ActivityItem } from "../../content-schema/activity.ts";
import { type Response, evaluate, isBlankAnswer } from "./answers.ts";

export interface Draft {
  optionIndex: number | null;
  text: string;
}

export interface CheckedAnswer {
  response: Response;
  correct: boolean;
}

export type QuizState =
  | { phase: "intro" }
  | {
      phase: "question";
      index: number;
      draft: Draft;
      /** Se intentó comprobar sin responder. */
      emptyError: boolean;
      /** Respuesta comprobada del ítem actual; mientras exista, no se puede cambiar. */
      current: CheckedAnswer | null;
      /** Respuestas de los ítems anteriores, en orden. */
      answers: readonly CheckedAnswer[];
    }
  | { phase: "result"; answers: readonly CheckedAnswer[] };

export type QuizAction =
  | { type: "start" }
  | { type: "select"; optionIndex: number }
  | { type: "input"; text: string }
  | { type: "check" }
  | { type: "next" }
  | { type: "restart" };

export const initialQuizState: QuizState = { phase: "intro" };

const EMPTY_DRAFT: Draft = { optionIndex: null, text: "" };

function questionAt(index: number, answers: readonly CheckedAnswer[]): QuizState {
  return { phase: "question", index, draft: EMPTY_DRAFT, emptyError: false, current: null, answers };
}

function responseFromDraft(item: ActivityItem, draft: Draft): Response | null {
  if (item.type === "multiple-choice") {
    return draft.optionIndex === null ? null : { type: "multiple-choice", optionIndex: draft.optionIndex };
  }
  return isBlankAnswer(draft.text) ? null : { type: "short-answer", text: draft.text };
}

export function quizReducer(
  items: readonly ActivityItem[],
  state: QuizState,
  action: QuizAction,
): QuizState {
  switch (action.type) {
    case "start":
      return state.phase === "intro" ? questionAt(0, []) : state;

    case "restart":
      return questionAt(0, []);

    case "select": {
      if (state.phase !== "question" || state.current !== null) {
        return state;
      }
      const item = items[state.index];
      const valid =
        item?.type === "multiple-choice" &&
        Number.isInteger(action.optionIndex) &&
        action.optionIndex >= 0 &&
        action.optionIndex < item.options.length;
      if (!valid) {
        return state;
      }
      return { ...state, draft: { ...state.draft, optionIndex: action.optionIndex }, emptyError: false };
    }

    case "input": {
      if (state.phase !== "question" || state.current !== null) {
        return state;
      }
      if (items[state.index]?.type !== "short-answer") {
        return state;
      }
      return { ...state, draft: { ...state.draft, text: action.text }, emptyError: false };
    }

    case "check": {
      if (state.phase !== "question" || state.current !== null) {
        return state;
      }
      const item = items[state.index];
      if (item === undefined) {
        return state;
      }
      const response = responseFromDraft(item, state.draft);
      if (response === null) {
        return { ...state, emptyError: true };
      }
      return { ...state, emptyError: false, current: { response, correct: evaluate(item, response) } };
    }

    case "next": {
      if (state.phase !== "question" || state.current === null) {
        return state;
      }
      const answers = [...state.answers, state.current];
      return state.index + 1 >= items.length
        ? { phase: "result", answers }
        : questionAt(state.index + 1, answers);
    }
  }
}

export function scoreOf(answers: readonly CheckedAnswer[]): number {
  return answers.filter((answer) => answer.correct).length;
}

export interface FailedItem {
  index: number;
  item: ActivityItem;
  answer: CheckedAnswer;
}

/** Ítems fallados, en el orden del contenido. */
export function failedOf(
  items: readonly ActivityItem[],
  answers: readonly CheckedAnswer[],
): FailedItem[] {
  return answers.flatMap((answer, index) => {
    const item = items[index];
    return !answer.correct && item !== undefined ? [{ index, item, answer }] : [];
  });
}
