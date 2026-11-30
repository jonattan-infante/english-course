// Vista del motor de cuestionario para cada fase (02-design.md §3 y §5). Sin estado
// propio: recibe el estado del reductor y avisa las acciones. QuizEngine le agrega
// el estado y el manejo del foco; los tests la renderizan en cualquier fase.
//
// FEAT-003 (F1, cabecera compacta): la página entrega la cabecera y el bloque de la
// pantalla inicial como nodos ya armados; la vista pinta la cabecera en todas las
// fases y el bloque inicial solo en la fase inicial. El contenedor expone la fase en
// data-phase para que los estilos compacten la cabecera sin :has().
//
// FEAT-004 (02-design.md §1.9): los textos fijos salen de ../shared/ui-text.ts. Regla
// por el traductor del navegador, que reemplaza nodos de texto por <font> sin avisar a
// React: un texto que cambia con el estado va solo en su propio elemento, con una key
// derivada del valor, para que React reemplace el elemento en vez de escribir en un nodo
// de texto que ya no está en la página; y ningún hijo condicional queda entre nodos de
// texto sueltos. El riesgo es una hipótesis no verificada en esta app: lo recorre QA con
// "Traducir a español" activo.
import { type FormEvent, type ReactNode, type Ref, useId } from "react";
import type {
  ActivityItem,
  MultipleChoiceItem,
  ShortAnswerItem,
  SupportText,
} from "../../content-schema/activity.ts";
import ui from "../shared/ui.module.css";
import { ENGINE_TEXT } from "../shared/ui-text.ts";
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
  /** Cabecera de la actividad (enlace al inicio y el h1): se pinta en todas las fases. */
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
          {ENGINE_TEXT.start}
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
          {ENGINE_TEXT.resultHeading}
        </h2>
        {/* FEAT-003: mural y puntaje gráficos, decorativos; el texto sigue siendo la fuente. */}
        <div className={styles.scoreBox}>
          <ResultBoard answers={state.answers} total={items.length} score={score} />
          <p>{ENGINE_TEXT.score(score, items.length)}</p>
        </div>
        {failed.length === 0 ? (
          <p className={styles.allDone}>{ENGINE_TEXT.allRight}</p>
        ) : (
          <>
            <h3>{ENGINE_TEXT.reviewHeading}</h3>
            <ul className={styles.review}>
              {failed.map(({ index, item, answer }) => (
                <li key={item.id}>
                  <p>
                    {`${ENGINE_TEXT.reviewQuestion(index + 1)} `}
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
          {ENGINE_TEXT.tryAgain}
        </button>
      </section>
    );
  }

  const item = items[state.index];
  if (item === undefined) {
    return null;
  }
  const isLast = state.index === items.length - 1;
  const heading = ENGINE_TEXT.questionHeading(state.index + 1, items.length);
  const nextLabel = isLast ? ENGINE_TEXT.seeScore : ENGINE_TEXT.next;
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
      {/* key: el encabezado cambia con cada pregunta (§1.9). */}
      <h2 key={heading} id={`${baseId}-question`} ref={questionHeadingRef} tabIndex={-1}>
        {heading}
      </h2>
      {/* Fuera del ítem: queda montado entre preguntas y conserva si está abierto. */}
      {supportText ? (
        <details className={styles.details}>
          <summary>
            {`${ENGINE_TEXT.readTextAgain} `}
            <SupportTextTitle supportText={supportText} />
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
          <button key={nextLabel} type="button" className={ui.button} onClick={() => onAction({ type: "next" })}>
            {nextLabel}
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
            {ENGINE_TEXT.chooseAnswerFirst}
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
                      rótulo del texto de la opción ("than Your answer"); data-badge permite
                      el ícono y el color por CSS. La key del contenedor deriva de los
                      rótulos que muestra (§1.9): si cambian, React reemplaza el contenedor
                      entero y nunca quita uno de sus espacios sueltos. */}
                  {checked && (index === chosen || option.correct) ? (
                    <span
                      key={`${index === chosen ? "chosen" : ""}-${option.correct ? "correct" : ""}`}
                      className={styles.badges}
                    >
                      {index === chosen ? (
                        <>
                          {" "}
                          <span className={styles.badge} data-badge="chosen">
                            {ENGINE_TEXT.chosenBadge}
                          </span>
                        </>
                      ) : null}
                      {option.correct ? (
                        <>
                          {" "}
                          <span className={styles.badge} data-badge="correct">
                            {ENGINE_TEXT.correctBadge}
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
          {ENGINE_TEXT.check}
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
        {ENGINE_TEXT.answerFieldLabel}
      </label>
      {emptyError ? (
        <p id={errorId} className={styles.error}>
          {ENGINE_TEXT.writeAnswerFirst}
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
          {ENGINE_TEXT.check}
        </button>
      )}
    </form>
  );
}
