// Muestra un texto de interfaz o de explicación con sus marcas (ADR-0010, punto 4):
// - Forma mencionada (`than`): <i lang="en" translate="no">, para que el lector de
//   pantalla la pronuncie en inglés aunque el alumno traduzca la página y el
//   traductor del navegador no la cambie.
// - Cita en español («más grande que»): <i lang="es" translate="no">, para que se
//   pronuncie como español y no se traduzca.
// - El resto es prosa: hereda el inglés del documento y se puede traducir.
// El estilo de cada marca sale de globals.css por selector de atributo.
//
// FEAT-003: un sufijo con guion inicial (`-er`, `-est`) lleva una clase que impide
// cortarlo después del guion al final de una línea ("-" / "er"). El texto y el idioma
// no cambian; los demás fragmentos se cortan como siempre.
import { Fragment } from "react";
import { parseInlineText } from "../../content-schema/inline-text.ts";
import ui from "./ui.module.css";

export function InlineText({ text }: { text: string }) {
  return (
    <>
      {parseInlineText(text).map((span, index) => {
        switch (span.kind) {
          case "mention":
            return (
              <i key={index} lang="en" translate="no" className={span.text.startsWith("-") ? ui.suffix : undefined}>
                {span.text}
              </i>
            );
          case "spanish":
            return (
              <i key={index} lang="es" translate="no">
                {span.text}
              </i>
            );
          case "plain":
            return <Fragment key={index}>{span.text}</Fragment>;
        }
      })}
    </>
  );
}
