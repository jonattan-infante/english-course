// Muestra un texto en español con fragmentos en inglés entre comillas invertidas
// (ADR-0004): cada fragmento va en <i lang="en"> para que el lector de pantalla lo
// pronuncie en inglés y el traductor del navegador no lo cambie.
//
// FEAT-003: un sufijo con guion inicial (`-er`, `-est`) lleva una clase que impide
// cortarlo después del guion al final de una línea ("-" / "er"). El texto y el idioma
// no cambian; los demás fragmentos se cortan como siempre.
import { Fragment } from "react";
import { parseInlineEnglish } from "../../content-schema/inline-text.ts";
import ui from "./ui.module.css";

export function InlineText({ text }: { text: string }) {
  return (
    <>
      {parseInlineEnglish(text).map((segment, index) =>
        segment.lang === "en" ? (
          <i key={index} lang="en" translate="no" className={segment.text.startsWith("-") ? ui.suffix : undefined}>
            {segment.text}
          </i>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        ),
      )}
    </>
  );
}
