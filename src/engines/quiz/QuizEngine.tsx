"use client";

// Motor de cuestionario (FEAT-002): opción múltiple y respuesta escrita, con texto
// de apoyo. No conoce ninguna actividad: recibe los ítems, el texto de apoyo y, desde
// FEAT-003 (F1), la cabecera y el bloque inicial ya armados por la página, que pinta
// según la fase (el bloque inicial, solo antes de "Start").
// Corrige en el navegador contra la clave pregenerada, sin red ni IA (ADR-0001).
//
// Foco (02-design.md §5): solo se mueve tras una acción del alumno, nunca al
// cargar. Start, Next y Try again -> "Question k of N"; Check -> el resultado
// ("Correct"/"Incorrect"), o el control si falta la respuesta; See your score ->
// "Your score". Los textos están en ../shared/ui-text.ts (FEAT-004).
import { type ReactNode, useEffect, useReducer, useRef } from "react";
import type { ActivityItem, SupportText } from "../../content-schema/activity.ts";
import { QuizView } from "./QuizView.tsx";
import { type QuizAction, type QuizState, initialQuizState, quizReducer } from "./state.ts";

const ACTIONS_THAT_MOVE_FOCUS: ReadonlySet<QuizAction["type"]> = new Set([
  "start",
  "check",
  "next",
  "restart",
]);

export interface QuizEngineProps {
  items: ActivityItem[];
  supportText?: SupportText;
  /** Cabecera de la actividad, en todas las fases (FEAT-003, F1). */
  header?: ReactNode;
  /** Metadatos, objetivos e instrucciones: solo en la pantalla inicial (FEAT-003, F1). */
  intro?: ReactNode;
}

export function QuizEngine({ items, supportText, header, intro }: QuizEngineProps) {
  const [state, dispatch] = useReducer(
    (current: QuizState, action: QuizAction) => quizReducer(items, current, action),
    initialQuizState,
  );
  const questionHeadingRef = useRef<HTMLHeadingElement>(null);
  const feedbackHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const firstControlRef = useRef<HTMLInputElement>(null);
  const focusPending = useRef(false);

  useEffect(() => {
    if (!focusPending.current) {
      return;
    }
    focusPending.current = false;
    if (state.phase === "result") {
      resultHeadingRef.current?.focus();
    } else if (state.phase === "question") {
      if (state.current !== null) {
        feedbackHeadingRef.current?.focus();
      } else if (state.emptyError) {
        firstControlRef.current?.focus();
      } else {
        questionHeadingRef.current?.focus();
      }
    }
  }, [state]);

  function handleAction(action: QuizAction) {
    focusPending.current = ACTIONS_THAT_MOVE_FOCUS.has(action.type);
    dispatch(action);
  }

  return (
    <QuizView
      items={items}
      supportText={supportText}
      header={header}
      intro={intro}
      state={state}
      onAction={handleAction}
      questionHeadingRef={questionHeadingRef}
      feedbackHeadingRef={feedbackHeadingRef}
      resultHeadingRef={resultHeadingRef}
      firstControlRef={firstControlRef}
    />
  );
}
