// Muestra un texto en español con fragmentos en inglés entre comillas invertidas
// (ADR-0004): cada fragmento va en <i lang="en"> para que el lector de pantalla lo
// pronuncie en inglés y el traductor del navegador no lo cambie.
import { Fragment } from "react";
import { parseInlineEnglish } from "../../content-schema/inline-text.ts";

export function InlineText({ text }: { text: string }) {
  return (
    <>
      {parseInlineEnglish(text).map((segment, index) =>
        segment.lang === "en" ? (
          <i key={index} lang="en" translate="no">
            {segment.text}
          </i>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        ),
      )}
    </>
  );
}
