// Vista del motor de cuestionario para cada fase (02-design.md §3 y §5). Sin estado
// propio: recibe el estado del reductor y avisa las acciones. QuizEngine le agrega
// el estado y el manejo del foco; los tests la renderizan en cualquier fase.
import { type FormEvent, type Ref, useId } from "react";
import type {
  ActivityItem,
  MultipleChoiceItem,
  ShortAnswerItem,
  SupportText,
} from "../../content-schema/activity.ts";
import { FeedbackPanel, FeedbackDetails } from "./Feedback.tsx";
import { PromptText } from "./PromptText.tsx";
import { SupportTextBody, SupportTextTitle } from "./SupportText.tsx";
import { type CheckedAnswer, type Draft, type QuizAction, type QuizState, failedOf, scoreOf } from "./state.ts";
import styles from "./quiz.module.css";

export interface QuizViewProps {
  items: readonly ActivityItem[];
  supportText?: SupportText;
  state: QuizState;
  onAction: (action: QuizAction) => void;
  // Destinos del foco (QuizEngine los usa tras cada acción del alumno).
  questionHeadingRef?: Ref<HTMLHeadingElement>;
  feedbackHeadingRef?: Ref<HTMLHeadingElement>;
  resultHeadingRef?: Ref<HTMLHeadingElement>;
  /** Primer control del ítem (campo o primer radio): recibe el foco si falta la respuesta. */
  firstControlRef?: Ref<HTMLInputElement>;
}

export function QuizView({
  items,
  supportText,
  state,
  onAction,
  questionHeadingRef,
  feedbackHeadingRef,
  resultHeadingRef,
  firstControlRef,
}: QuizViewProps) {
  const baseId = useId();

  if (state.phase === "intro") {
    return (
      <section className={styles.quiz} aria-labelledby={supportText ? `${baseId}-support` : undefined}>
        {supportText ? (
          <>
            <h2 id={`${baseId}-support`}>
              <SupportTextTitle supportText={supportText} />
            </h2>
            <SupportTextBody supportText={supportText} />
          </>
        ) : null}
        <button type="button" className={styles.button} onClick={() => onAction({ type: "start" })}>
          Empezar
        </button>
      </section>
    );
  }

  if (state.phase === "result") {
    const failed = failedOf(items, state.answers);
    return (
      <section className={styles.quiz} aria-labelledby={`${baseId}-result`}>
        <h2 id={`${baseId}-result`} ref={resultHeadingRef} tabIndex={-1}>
          Resultado
        </h2>
        <p>{`Acertaste ${scoreOf(state.answers)} de ${items.length}.`}</p>
        {failed.length === 0 ? (
          <p>Acertaste todas las preguntas.</p>
        ) : (
          <>
            <h3>Para repasar</h3>
            <ul className={styles.review}>
              {failed.map(({ index, item, answer }) => (
                <li key={item.id}>
                  <p>
                    {`Pregunta ${index + 1}: `}
                    <span lang="en" translate="no">
                      <PromptText text={item.prompt} hint={item.type === "short-answer" ? item.hint : undefined} />
                    </span>
                  </p>
                  <FeedbackDetails item={item} answer={answer} />
                </li>
              ))}
            </ul>
          </>
        )}
        <button type="button" className={styles.button} onClick={() => onAction({ type: "restart" })}>
          Repetir actividad
        </button>
      </section>
    );
  }

  const item = items[state.index];
  if (item === undefined) {
    return null;
  }
  const isLast = state.index === items.length - 1;
  const formProps: ItemFormProps = {
    draft: state.draft,
    current: state.current,
    emptyError: state.emptyError,
    idPrefix: `${baseId}-item-${state.index}`,
    onAction,
  };

  return (
    <section className={styles.quiz} aria-labelledby={`${baseId}-question`}>
      <h2 id={`${baseId}-question`} ref={questionHeadingRef} tabIndex={-1}>
        {`Pregunta ${state.index + 1} de ${items.length}`}
      </h2>
      {/* Fuera del ítem: queda montado entre preguntas y conserva si está abierto. */}
      {supportText ? (
        <details className={styles.details}>
          <summary>
            Releer el texto: <SupportTextTitle supportText={supportText} />
          </summary>
          <SupportTextBody supportText={supportText} />
        </details>
      ) : null}
      {item.type === "multiple-choice" ? (
        <MultipleChoiceForm key={state.index} item={item} firstControlRef={firstControlRef} {...formProps} />
      ) : (
        <ShortAnswerForm key={state.index} item={item} firstControlRef={firstControlRef} {...formProps} />
      )}
      {state.current ? (
        <>
          <FeedbackPanel item={item} answer={state.current} headingRef={feedbackHeadingRef} />
          <button type="button" className={styles.button} onClick={() => onAction({ type: "next" })}>
            {isLast ? "Ver resultado" : "Siguiente"}
          </button>
        </>
      ) : null}
    </section>
  );
}

interface ItemFormProps {
  draft: Draft;
  current: CheckedAnswer | null;
  emptyError: boolean;
  idPrefix: string;
  onAction: (action: QuizAction) => void;
}

function submitHandler(onAction: (action: QuizAction) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAction({ type: "check" });
  };
}

function MultipleChoiceForm({
  item,
  draft,
  current,
  emptyError,
  idPrefix,
  onAction,
  firstControlRef,
}: ItemFormProps & { item: MultipleChoiceItem; firstControlRef?: Ref<HTMLInputElement> }) {
  const checked = current !== null;
  const chosen = current?.response.type === "multiple-choice" ? current.response.optionIndex : null;
  const selected = checked ? chosen : draft.optionIndex;
  const errorId = `${idPrefix}-error`;
  const legendId = `${idPrefix}-legend`;

  return (
    <form noValidate className={styles.form} onSubmit={submitHandler(onAction)}>
      {/* Sin respuesta (H4 de QA): ARIA 1.2 no admite aria-invalid en un radio, sí en
          un radiogroup; el aviso se vincula a cada radio (el foco va al primero) y no
          al grupo, para que no se lea dos veces. */}
      <fieldset
        className={styles.fieldset}
        disabled={checked}
        role="radiogroup"
        aria-labelledby={legendId}
        aria-invalid={emptyError ? true : undefined}
      >
        <legend id={legendId} className={styles.legend}>
          <span lang="en" translate="no">
            <PromptText text={item.prompt} />
          </span>
        </legend>
        {emptyError ? (
          <p id={errorId} className={styles.error}>
            Elige una opción antes de comprobar.
          </p>
        ) : null}
        <div className={styles.options}>
          {item.options.map((option, index) => {
            const optionId = `${idPrefix}-option-${index}`;
            return (
              <label key={index} htmlFor={optionId} className={styles.option}>
                <input
                  ref={index === 0 ? firstControlRef : undefined}
                  id={optionId}
                  type="radio"
                  name={`${idPrefix}-choice`}
                  value={index}
                  aria-describedby={emptyError ? errorId : undefined}
                  checked={selected === index}
                  onChange={() => onAction({ type: "select", optionIndex: index })}
                />
                <span>
                  <span lang="en" translate="no">
                    {option.text}
                  </span>
                  {checked && index === chosen ? <span className={styles.mark}> (tu respuesta)</span> : null}
                  {checked && option.correct ? (
                    <span className={styles.mark}> (respuesta correcta)</span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {checked ? null : (
        <button type="submit" className={styles.button}>
          Comprobar
        </button>
      )}
    </form>
  );
}

function ShortAnswerForm({
  item,
  draft,
  current,
  emptyError,
  idPrefix,
  onAction,
  firstControlRef,
}: ItemFormProps & { item: ShortAnswerItem; firstControlRef?: Ref<HTMLInputElement> }) {
  const checked = current !== null;
  const promptId = `${idPrefix}-prompt`;
  const inputId = `${idPrefix}-answer`;
  const errorId = `${idPrefix}-error`;

  return (
    <form noValidate className={styles.form} onSubmit={submitHandler(onAction)}>
      <p id={promptId} className={styles.prompt} lang="en" translate="no">
        <PromptText text={item.prompt} hint={item.hint} />
      </p>
      <label htmlFor={inputId} className={styles.label}>
        Tu respuesta
      </label>
      {emptyError ? (
        <p id={errorId} className={styles.error}>
          Escribe tu respuesta antes de comprobar.
        </p>
      ) : null}
      {/* Sin corrector ni autocorrección: delatarían o corregirían la ortografía (O3). */}
      <input
        ref={firstControlRef}
        id={inputId}
        type="text"
        className={styles.field}
        lang="en"
        value={draft.text}
        readOnly={checked}
        onChange={(event) => onAction({ type: "input", text: event.target.value })}
        aria-describedby={emptyError ? `${promptId} ${errorId}` : promptId}
        aria-invalid={emptyError ? true : undefined}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="done"
      />
      {checked ? null : (
        <button type="submit" className={styles.button}>
          Comprobar
        </button>
      )}
    </form>
  );
}
