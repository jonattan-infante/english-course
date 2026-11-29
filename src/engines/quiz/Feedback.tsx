// Retroalimentación de un ítem comprobado (02-design.md §1.5). La misma explicación
// se muestra al comprobar y en la lista de repaso del resultado.
import type { Ref } from "react";
import type { ActivityItem } from "../../content-schema/activity.ts";
import { InlineText } from "../shared/InlineText.tsx";
import { ENGINE_TEXT } from "../shared/ui-text.ts";
import { correctAnswerText, responseText } from "./answers.ts";
import type { CheckedAnswer } from "./state.ts";
import styles from "./quiz.module.css";

function English({ children }: { children: string }) {
  return (
    <span lang="en" translate="no">
      {children}
    </span>
  );
}

export function FeedbackDetails({ item, answer }: { item: ActivityItem; answer: CheckedAnswer }) {
  if (item.type === "multiple-choice") {
    const correctOption = item.options.find((option) => option.correct);
    const chosenOption =
      answer.response.type === "multiple-choice" ? item.options[answer.response.optionIndex] : undefined;
    if (answer.correct) {
      return correctOption ? (
        <p>
          <InlineText text={correctOption.feedback} />
        </p>
      ) : null;
    }
    // FEAT-003: cada respuesta con su explicación va en una fila (data-row) para
    // diferenciarlas: la tuya tachada en rojo, la correcta en verde.
    return (
      <>
        <div className={styles.answerRow} data-row="yours">
          <p className={styles.answerLabel}>
            {`${ENGINE_TEXT.yourAnswer} `}
            <English>{responseText(item, answer.response)}</English>
          </p>
          {chosenOption ? (
            <p>
              <InlineText text={chosenOption.feedback} />
            </p>
          ) : null}
        </div>
        <div className={styles.answerRow} data-row="right">
          <p className={styles.answerLabel}>
            {`${ENGINE_TEXT.correctAnswer} `}
            <English>{correctAnswerText(item)}</English>
          </p>
          {correctOption ? (
            <p>
              <InlineText text={correctOption.feedback} />
            </p>
          ) : null}
        </div>
      </>
    );
  }
  return (
    <>
      {answer.correct ? null : (
        <>
          <div className={styles.answerRow} data-row="yours">
            <p className={styles.answerLabel}>
              {`${ENGINE_TEXT.yourAnswer} `}
              <English>{responseText(item, answer.response)}</English>
            </p>
          </div>
          <div className={styles.answerRow} data-row="right">
            <p className={styles.answerLabel}>
              {`${ENGINE_TEXT.correctAnswer} `}
              <English>{correctAnswerText(item)}</English>
            </p>
          </div>
        </>
      )}
      <p>
        <InlineText text={item.feedback} />
      </p>
    </>
  );
}

export function FeedbackPanel({
  item,
  answer,
  headingRef,
}: {
  item: ActivityItem;
  answer: CheckedAnswer;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const tone = answer.correct ? styles.feedbackCorrect : styles.feedbackIncorrect;
  const title = answer.correct ? ENGINE_TEXT.correct : ENGINE_TEXT.incorrect;
  return (
    <div className={`${styles.feedback} ${tone}`}>
      {/* key: el rótulo depende de la respuesta (02-design.md §1.9, regla del traductor). */}
      <h3 key={title} ref={headingRef} tabIndex={-1} className={styles.feedbackTitle}>
        {title}
      </h3>
      <FeedbackDetails item={item} answer={answer} />
    </div>
  );
}
