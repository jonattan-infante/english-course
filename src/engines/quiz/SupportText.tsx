// Texto de apoyo (ADR-0010): se distingue por su papel, no por su idioma.
// - `reading`: la lectura es contenido de aprendizaje. Título y párrafos llevan
//   lang="en" translate="no": el traductor del navegador no la reemplaza.
// - `summary`: el resumen es explicación. Hereda el inglés del documento y se puede
//   traducir; sus formas mencionadas y citas en español las marca InlineText.
import type { SupportText } from "../../content-schema/activity.ts";
import { InlineText } from "../shared/InlineText.tsx";
import styles from "./quiz.module.css";

export function SupportTextTitle({ supportText }: { supportText: SupportText }) {
  return supportText.kind === "reading" ? (
    <span lang="en" translate="no">
      {supportText.title}
    </span>
  ) : (
    <InlineText text={supportText.title} />
  );
}

export function SupportTextBody({ supportText }: { supportText: SupportText }) {
  if (supportText.kind === "reading") {
    return (
      <div className={styles.supportText} lang="en" translate="no">
        {supportText.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    );
  }
  return (
    <div className={styles.supportText}>
      {supportText.paragraphs.map((paragraph, index) => (
        <p key={index}>
          <InlineText text={paragraph} />
        </p>
      ))}
    </div>
  );
}
