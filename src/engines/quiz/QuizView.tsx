// Vista del motor de cuestionario para cada fase (02-design.md §3 y §5). Sin estado
// propio: recibe el estado del reductor y avisa las acciones. QuizEngine le agrega
// el estado y el manejo del foco; los tests la renderizan en cualquier fase.
//
// FEAT-003 (F1, cabecera compacta): la página entrega la cabecera y el bloque de la
// pantalla inicial como nodos ya armados; la vista pinta la cabecera en todas las
// fases y el bloque inicial solo en la fase inicial. El contenedor expone la fase en
// data-phase para que los estilos compacten la cabecera sin :has().
import { type FormEvent, type ReactNode, type Ref, useId } from "react";
import type {
  ActivityItem,
  MultipleChoiceItem,
  ShortAnswerItem,
  SupportText,
} from "../../content-schema/activity.ts";
import ui from "../shared/ui.module.css";
import { FeedbackPanel, FeedbackDetails } from "./Feedback.tsx";
import { ProgressTiles, ResultBoard } from "./Progress.tsx";
import { PromptText } from "./PromptText.tsx";
import { SupportTextBody, SupportTextTitle } from "./SupportText.tsx";
import { type CheckedAnswer, type Draft, type QuizAction, type QuizState, failedOf, scoreOf } from "./state.ts";
import styles from "./quiz.module.css";

export interface QuizViewProps {
  items: readonly ActivityItem[];
  supportText?: SupportText;
  state: QuizState;
  onAction: (action: QuizAction) => void;
  /** Cabecera de la actividad ("Volver al inicio" y el h1): se pinta en todas las fases. */
  header?: ReactNode;
  /** Bloque de la pantalla inicial (metadatos, objetivos, instrucciones): solo en esa fase. */
  intro?: ReactNode;
  // Destinos del foco (QuizEngine los usa tras cada acción del alumno).
  questionHeadingRef?: Ref<HTMLHeadingElement>;
  feedbackHeadingRef?: Ref<HTMLHeadingElement>;
  resultHeadingRef?: Ref<HTMLHeadingElement>;
  /** Primer control del ítem (campo o primer radio): recibe el foco si falta la respuesta. */
  firstControlRef?: Ref<HTMLInputElement>;
}

export function QuizView({ header, intro, state, ...phaseProps }: QuizViewProps) {
  return (
    <div className={styles.activity} data-phase={state.phase}>
      {header === undefined ? null : <div className={styles.header}>{header}</div>}
      {state.phase === "intro" && intro !== undefined ? <div className={styles.intro}>{intro}</div> : null}
      <PhaseView state={state} {...phaseProps} />
    </div>
  );
}

type PhaseViewProps = Omit<QuizViewProps, "header" | "intro">;

function PhaseView({
  items,
  supportText,
  state,
  onAction,
  questionHeadingRef,
  feedbackHeadingRef,
  resultHeadingRef,
  firstControlRef,
}: PhaseViewProps) {
  const baseId = useId();

  if (state.phase === "intro") {
    return (
      <section className={styles.quiz} aria-labelledby={supportText ? `${baseId}-support` : undefined}>
        {supportText ? (
          <div className={ui.card} data-tile="tomato">
            <h2 id={`${baseId}-support`}>
              <SupportTextTitle supportText={supportText} />
            </h2>
            <SupportTextBody supportText={supportText} />
          </div>
        ) : null}
        <button type="button" className={ui.button} onClick={() => onAction({ type: "start" })}>
          Empezar
        </button>
      </section>
    );
  }

  if (state.phase === "result") {
    const failed = failedOf(items, state.answers);
    const score = scoreOf(state.answers);
    return (
      <section className={styles.quiz} aria-labelledby={`${baseId}-result`}>
        <h2 id={`${baseId}-result`} ref={resultHeadingRef} tabIndex={-1}>
          Resultado
        </h2>
        {/* FEAT-003: mural y puntaje gráficos, decorativos; el texto sigue siendo la fuente. */}
        <div className={styles.scoreBox}>
          <ResultBoard answers={state.answers} total={items.length} score={score} />
          <p>{`Acertaste ${score} de ${items.length}.`}</p>
        </div>
        {failed.length === 0 ? (
          <p className={styles.allDone}>Acertaste todas las preguntas.</p>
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
        <button type="button" className={ui.button} onClick={() => onAction({ type: "restart" })}>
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
      <ProgressTiles total={items.length} index={state.index} answers={state.answers} current={state.current} />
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
          <button type="button" className={ui.button} onClick={() => onAction({ type: "next" })}>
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
            // FEAT-003: estado visual de la opción comprobada (color, borde y sombra);
            // el significado lo llevan los rótulos en texto (V2).
            const outcome = !checked ? undefined : option.correct ? "correct" : index === chosen ? "wrong" : "other";
            return (
              <label key={index} htmlFor={optionId} className={styles.option} data-outcome={outcome}>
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
                  {/* Rótulos de estado (FEAT-003, D2): texto dentro del label, así forman
                      parte del nombre accesible del radio. El espacio inicial separa el
                      rótulo del texto de la opción ("than Tu respuesta"); data-badge permite
                      el ícono y el color por CSS. */}
                  {checked && (index === chosen || option.correct) ? (
                    <span className={styles.badges}>
                      {index === chosen ? (
                        <>
                          {" "}
                          <span className={styles.badge} data-badge="chosen">
                            Tu respuesta
                          </span>
                        </>
                      ) : null}
                      {option.correct ? (
                        <>
                          {" "}
                          <span className={styles.badge} data-badge="correct">
                            Correcta
                          </span>
                        </>
                      ) : null}
                    </span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      {checked ? null : (
        <button type="submit" className={ui.button}>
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
        data-outcome={current === null ? undefined : current.correct ? "correct" : "wrong"}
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
        <button type="submit" className={ui.button}>
          Comprobar
        </button>
      )}
    </form>
  );
}
