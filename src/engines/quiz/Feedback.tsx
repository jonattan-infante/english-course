// Retroalimentación de un ítem comprobado (02-design.md §1.5). La misma explicación
// se muestra al comprobar y en la lista de repaso del resultado.
import type { Ref } from "react";
import type { ActivityItem } from "../../content-schema/activity.ts";
import { InlineText } from "../shared/InlineText.tsx";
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
    return (
      <>
        <p>
          Tu respuesta: <English>{responseText(item, answer.response)}</English>
        </p>
        {chosenOption ? (
          <p>
            <InlineText text={chosenOption.feedback} />
          </p>
        ) : null}
        <p>
          Respuesta correcta: <English>{correctAnswerText(item)}</English>
        </p>
        {correctOption ? (
          <p>
            <InlineText text={correctOption.feedback} />
          </p>
        ) : null}
      </>
    );
  }
  return (
    <>
      {answer.correct ? null : (
        <>
          <p>
            Tu respuesta: <English>{responseText(item, answer.response)}</English>
          </p>
          <p>
            Respuesta correcta: <English>{correctAnswerText(item)}</English>
          </p>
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
  return (
    <div className={`${styles.feedback} ${tone}`}>
      <h3 ref={headingRef} tabIndex={-1} className={styles.feedbackTitle}>
        {answer.correct ? "Correcto" : "Incorrecto"}
      </h3>
      <FeedbackDetails item={item} answer={answer} />
    </div>
  );
}
