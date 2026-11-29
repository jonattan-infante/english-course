// Texto de apoyo: lectura en inglés (lang="en") o repaso en español con fragmentos
// en inglés marcados.
import type { SupportText } from "../../content-schema/activity.ts";
import { InlineText } from "../shared/InlineText.tsx";
import styles from "./quiz.module.css";

export function SupportTextTitle({ supportText }: { supportText: SupportText }) {
  return supportText.lang === "en" ? (
    <span lang="en" translate="no">
      {supportText.title}
    </span>
  ) : (
    <InlineText text={supportText.title} />
  );
}

export function SupportTextBody({ supportText }: { supportText: SupportText }) {
  if (supportText.lang === "en") {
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
