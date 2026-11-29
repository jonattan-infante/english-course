// Teselas de progreso y mural del resultado (FEAT-003, identidad «Mosaico»). Se derivan
// del estado que ya existe (state.ts no cambia): una tesela por ítem, acertada (cuadrado
// con ✓), fallada (círculo con ✗) o pendiente (blanca).
//
// Son decorativas para el lector de pantalla (aria-hidden): repiten información que ya
// tiene en texto. La posición la dice el encabezado «Question k of N», cada acierto o
// fallo se anunció al comprobar («Correct» / «Incorrect», que recibe el foco) y el
// resultado da el total y la lista de preguntas para repasar. Exponerlas como lista
// sumaría hasta 16 elementos antes de cada pregunta. Justificación: 02-design.md.
import type { CSSProperties } from "react";
import { ENGINE_TEXT } from "../shared/ui-text.ts";
import type { CheckedAnswer } from "./state.ts";
import styles from "./quiz.module.css";

type TileState = "ok" | "bad" | "todo";

function stateOf(answer: CheckedAnswer | null | undefined): TileState {
  if (answer === null || answer === undefined) {
    return "todo";
  }
  return answer.correct ? "ok" : "bad";
}

export function ProgressTiles({
  total,
  index,
  answers,
  current,
}: {
  total: number;
  index: number;
  answers: readonly CheckedAnswer[];
  current: CheckedAnswer | null;
}) {
  return (
    <div className={styles.progress} aria-hidden="true">
      {Array.from({ length: total }, (_, position) => {
        const answer = position < index ? answers[position] : position === index ? current : null;
        return (
          <span
            key={position}
            className={styles.tile}
            data-state={stateOf(answer)}
            data-current={position === index ? "true" : undefined}
          />
        );
      })}
    </div>
  );
}

export function ResultBoard({ answers, total, score }: { answers: readonly CheckedAnswer[]; total: number; score: number }) {
  return (
    <div className={styles.board} aria-hidden="true">
      <div className={styles.mural}>
        {answers.map((answer, position) => (
          <span
            key={position}
            className={styles.tile}
            data-state={stateOf(answer)}
            style={{ "--tile-order": position } as CSSProperties}
          />
        ))}
      </div>
      <span className={styles.scoreNumber}>
        <b>{score}</b>
        <span>{ENGINE_TEXT.scoreTotal(total)}</span>
      </span>
    </div>
  );
}
