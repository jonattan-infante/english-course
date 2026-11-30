// Enunciado con huecos. Contenido en línea: quien lo usa lo envuelve en un elemento
// con lang="en". El hueco es una línea oculta al lector de pantalla, que en su lugar
// oye "(space)"; la pista va entre paréntesis justo después. FEAT-004: el aviso ya no
// lleva lang="es"; es inglés, como el documento y el enunciado que lo rodea.
import { Fragment } from "react";
import { splitGaps } from "../../content-schema/inline-text.ts";
import { ENGINE_TEXT } from "../shared/ui-text.ts";
import styles from "./quiz.module.css";

export function PromptText({ text, hint }: { text: string; hint?: string }) {
  return (
    <>
      {splitGaps(text).map((part, index) =>
        part.kind === "text" ? (
          <Fragment key={index}>{part.text}</Fragment>
        ) : (
          <Fragment key={index}>
            <span className={styles.gap} aria-hidden="true" />
            <span className={styles.visuallyHidden}>{ENGINE_TEXT.blank}</span>
            {hint === undefined ? null : ` (${hint})`}
          </Fragment>
        ),
      )}
    </>
  );
}
