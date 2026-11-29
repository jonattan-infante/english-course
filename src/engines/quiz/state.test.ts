import { describe, expect, it } from "vitest";
import type { ActivityItem } from "../../content-schema/activity.ts";
import {
  type QuizAction,
  type QuizState,
  failedOf,
  initialQuizState,
  quizReducer,
  scoreOf,
} from "./state.ts";
import { syntheticMultipleChoice, syntheticShortAnswer } from "./testing.ts";

const items: ActivityItem[] = [
  syntheticMultipleChoice({ id: "mc-1" }),
  syntheticShortAnswer({ id: "sa-1" }),
  syntheticMultipleChoice({ id: "mc-2" }),
];

function run(...actions: QuizAction[]): QuizState {
  return actions.reduce((state, action) => quizReducer(items, state, action), initialQuizState);
}

function question(state: QuizState) {
  if (state.phase !== "question") {
    throw new Error(`se esperaba la fase question; está en ${state.phase}`);
  }
  return state;
}

describe("flujo: inicio y orden", () => {
  it("empieza en la pantalla inicial y Empezar lleva a la pregunta 1", () => {
    expect(initialQuizState).toEqual({ phase: "intro" });
    const state = question(run({ type: "start" }));
    expect(state.index).toBe(0);
    expect(state.current).toBeNull();
    expect(state.answers).toEqual([]);
  });

  it("los ítems salen en el orden del contenido", () => {
    const state = question(
      run({ type: "start" }, { type: "select", optionIndex: 1 }, { type: "check" }, { type: "next" }),
    );
    expect(state.index).toBe(1);
    expect(items[state.index]?.id).toBe("sa-1");
  });
});

describe("Caso 5: un intento por ítem; la respuesta comprobada no cambia", () => {
  const checkedWrong = run({ type: "start" }, { type: "select", optionIndex: 0 }, { type: "check" });

  it("comprobar registra el resultado", () => {
    expect(question(checkedWrong).current).toEqual({
      response: { type: "multiple-choice", optionIndex: 0 },
      correct: false,
    });
  });

  it("tras comprobar, elegir, escribir o volver a comprobar no cambia nada", () => {
    for (const action of [
      { type: "select", optionIndex: 1 },
      { type: "input", text: "x" },
      { type: "check" },
    ] satisfies QuizAction[]) {
      expect(quizReducer(items, checkedWrong, action)).toBe(checkedWrong);
    }
  });

  it("en un ítem escrito tampoco se puede cambiar la respuesta comprobada", () => {
    const atWritten = run(
      { type: "start" },
      { type: "select", optionIndex: 1 },
      { type: "check" },
      { type: "next" },
      { type: "input", text: "Bigger." },
      { type: "check" },
    );
    expect(question(atWritten).current).toEqual({
      response: { type: "short-answer", text: "Bigger." },
      correct: true,
    });
    expect(quizReducer(items, atWritten, { type: "input", text: "biger" })).toBe(atWritten);
  });

  it("comprobar sin responder avisa y no consume el intento", () => {
    const empty = question(run({ type: "start" }, { type: "check" }));
    expect(empty.emptyError).toBe(true);
    expect(empty.current).toBeNull();
    const answered = question(quizReducer(items, empty, { type: "select", optionIndex: 1 }));
    expect(answered.emptyError).toBe(false);
    expect(question(quizReducer(items, answered, { type: "check" })).current?.correct).toBe(true);
  });

  it("un texto vacío tras normalizar cuenta como sin responder", () => {
    const state = run(
      { type: "start" },
      { type: "select", optionIndex: 1 },
      { type: "check" },
      { type: "next" },
      { type: "input", text: " . " },
      { type: "check" },
    );
    expect(question(state).emptyError).toBe(true);
    expect(question(state).current).toBeNull();
  });

  it("Siguiente no avanza sin comprobar", () => {
    const state = run({ type: "start" }, { type: "select", optionIndex: 1 });
    expect(quizReducer(items, state, { type: "next" })).toBe(state);
  });

  it("ignora acciones que no corresponden al tipo de ítem o fuera de rango", () => {
    const atChoice = run({ type: "start" });
    expect(quizReducer(items, atChoice, { type: "input", text: "x" })).toBe(atChoice);
    expect(quizReducer(items, atChoice, { type: "select", optionIndex: 5 })).toBe(atChoice);
    expect(quizReducer(items, atChoice, { type: "select", optionIndex: -1 })).toBe(atChoice);
    expect(quizReducer(items, initialQuizState, { type: "check" })).toBe(initialQuizState);
  });
});

describe("Caso 6: resultado final y repetición", () => {
  // Falla el 1, acierta el 2 ("Bigger "), falla el 3.
  const finished = run(
    { type: "start" },
    { type: "select", optionIndex: 0 },
    { type: "check" },
    { type: "next" },
    { type: "input", text: "Bigger " },
    { type: "check" },
    { type: "next" },
    { type: "select", optionIndex: 0 },
    { type: "check" },
    { type: "next" },
  );

  it("tras el último ítem muestra aciertos sobre el total", () => {
    expect(finished.phase).toBe("result");
    if (finished.phase !== "result") return;
    expect(finished.answers).toHaveLength(items.length);
    expect(scoreOf(finished.answers)).toBe(1);
  });

  it("lista los ítems fallados, en orden, con su respuesta", () => {
    if (finished.phase !== "result") throw new Error("se esperaba el resultado");
    const failed = failedOf(items, finished.answers);
    expect(failed.map((entry) => [entry.index, entry.item.id])).toEqual([
      [0, "mc-1"],
      [2, "mc-2"],
    ]);
    expect(failed[0]?.answer.response).toEqual({ type: "multiple-choice", optionIndex: 0 });
  });

  it("Repetir actividad reinicia todo en la pregunta 1", () => {
    const restarted = question(quizReducer(items, finished, { type: "restart" }));
    expect(restarted).toEqual({
      phase: "question",
      index: 0,
      draft: { optionIndex: null, text: "" },
      emptyError: false,
      current: null,
      answers: [],
    });
  });
});
