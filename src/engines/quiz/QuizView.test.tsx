import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActivityItem, SupportText } from "../../content-schema/activity.ts";
import { QuizEngine } from "./QuizEngine.tsx";
import { QuizView } from "./QuizView.tsx";
import type { CheckedAnswer, QuizState } from "./state.ts";
import { syntheticMultipleChoice, syntheticShortAnswer, syntheticSupportText } from "./testing.ts";

const items: ActivityItem[] = [syntheticMultipleChoice(), syntheticShortAnswer()];
const noop = () => undefined;

// supportText: null = actividad sin texto de apoyo.
function render(state: QuizState, supportText: SupportText | null = syntheticSupportText) {
  return renderToStaticMarkup(
    <QuizView items={items} supportText={supportText ?? undefined} state={state} onAction={noop} />,
  );
}

function atQuestion(index: number, extra: Partial<Extract<QuizState, { phase: "question" }>> = {}): QuizState {
  return {
    phase: "question",
    index,
    draft: { optionIndex: null, text: "" },
    emptyError: false,
    current: null,
    answers: [],
    ...extra,
  };
}

const wrongChoice: CheckedAnswer = { response: { type: "multiple-choice", optionIndex: 0 }, correct: false };
const rightChoice: CheckedAnswer = { response: { type: "multiple-choice", optionIndex: 1 }, correct: true };
const wrongText: CheckedAnswer = { response: { type: "short-answer", text: "biger" }, correct: false };
const rightText: CheckedAnswer = { response: { type: "short-answer", text: "Bigger" }, correct: true };

describe("pantalla inicial", () => {
  it("muestra el texto de apoyo en inglés marcado como tal y el botón Empezar", () => {
    const html = renderToStaticMarkup(<QuizEngine items={items} supportText={syntheticSupportText} />);
    expect(html).toMatch(/<h2 id="[^"]+"><span lang="en" translate="no">Fixture Reading<\/span><\/h2>/);
    expect(html).toContain('lang="en" translate="no"><p>Fixture paragraph one.</p><p>Fixture paragraph two.</p>');
    expect(html).toContain('<button type="button" class="');
    expect(html).toContain(">Empezar</button>");
    expect(html).not.toContain("<form");
  });

  it("sin texto de apoyo solo ofrece Empezar", () => {
    const html = render({ phase: "intro" }, null);
    expect(html).not.toContain("<h2");
    expect(html).toContain(">Empezar</button>");
  });

  it("un repaso en español marca sus fragmentos en inglés", () => {
    const spanish: SupportText = { lang: "es", title: "Repaso", paragraphs: ["Agrega `-er`: `older`."] };
    const html = render({ phase: "intro" }, spanish);
    expect(html).toContain('<p>Agrega <i lang="en" translate="no">-er</i>: <i lang="en" translate="no">older</i>.</p>');
  });
});

describe("Caso 7: opción múltiple con controles nativos", () => {
  const html = render(atQuestion(0));

  it("encabezado con el número de pregunta, enfocable por programa", () => {
    expect(html).toMatch(/<h2 id="[^"]+" tabindex="-1">Pregunta 1 de 2<\/h2>/);
  });

  it("fieldset con el enunciado en inglés como legend y radios con label", () => {
    expect(html).toMatch(/<fieldset class="[^"]+" role="radiogroup" aria-labelledby="([^"]+)"><legend id="\1"/);
    expect(html).not.toContain("aria-invalid");
    expect(html).toMatch(/<legend id="[^"]+" class="[^"]+"><span lang="en" translate="no">Which fixture is <span/);
    expect(html.match(/<input [^>]*type="radio"/g)).toHaveLength(2);
    expect(html).toMatch(/<label for="([^"]+)"[^>]*><input [^>]*id="\1"/);
    expect(html).toContain('<span lang="en" translate="no">Fixture right</span>');
  });

  it("se comprueba con un botón de envío y sin validación nativa del navegador", () => {
    expect(html.toLowerCase()).toContain('<form novalidate=""');
    expect(html).toMatch(/<button type="submit" class="[^"]+">Comprobar<\/button>/);
  });

  it("no usa tabindex positivos", () => {
    expect(html).not.toMatch(/tabindex="[1-9]/);
  });

  it("muestra el hueco como línea oculta y lo anuncia en español", () => {
    expect(html).toMatch(/<span class="[^"]+" aria-hidden="true"><\/span><span class="[^"]+" lang="es">\(espacio en blanco\)<\/span>/);
  });

  it("si falta la respuesta, avisa sin consumir el intento (H4)", () => {
    const withError = render(atQuestion(0, { emptyError: true }));
    expect(withError).toContain("Elige una opción antes de comprobar.");
    expect(withError).toContain(">Comprobar</button>");
    // El grupo queda inválido (ARIA 1.2 lo admite en radiogroup, no en radio)...
    expect(withError).toMatch(/<fieldset [^>]*role="radiogroup"[^>]*aria-invalid="true"/);
    // ...y cada radio, empezando por el primero (el que recibe el foco), lee el aviso.
    const errorId = /<p id="([^"]+)" class="[^"]+">Elige una opción/.exec(withError)?.[1];
    expect(errorId).toBeDefined();
    const radios = withError.match(/<input [^>]*type="radio"[^>]*>/g) ?? [];
    expect(radios).toHaveLength(2);
    for (const radio of radios) {
      expect(radio).toContain(`aria-describedby="${errorId}"`);
    }
    // El aviso no se vincula también al grupo: se leería dos veces.
    expect(withError).not.toMatch(/<fieldset [^>]*aria-describedby/);
  });
});

describe("Caso 8: el texto de apoyo se puede releer durante las preguntas", () => {
  it("queda en un details fuera del formulario del ítem", () => {
    const html = render(atQuestion(1));
    expect(html).toMatch(
      /<details class="[^"]+"><summary>Releer el texto: <span lang="en" translate="no">Fixture Reading<\/span><\/summary>/,
    );
    expect(html.indexOf("</details>")).toBeLessThan(html.indexOf("<form"));
  });

  it("sin texto de apoyo no hay details", () => {
    expect(render(atQuestion(0), null)).not.toContain("<details");
  });
});

describe("respuesta escrita", () => {
  const html = render(atQuestion(1));

  it("enunciado en inglés con la pista justo después del hueco", () => {
    expect(html).toMatch(/<p id="([^"]+)" class="[^"]+" lang="en" translate="no">The second fixture is <span/);
    expect(html).toContain("(espacio en blanco)</span> (big) than the first one.</p>");
  });

  it("campo etiquetado, descrito por el enunciado y sin corrector ni autocorrección", () => {
    expect(html).toMatch(/<label for="([^"]+)" class="[^"]+">Tu respuesta<\/label><input id="\1"/);
    // Los atributos HTML no distinguen mayúsculas; React 19 serializa algunos en camelCase.
    const input = (/<input [^>]*>/.exec(html)?.[0] ?? "").toLowerCase();
    for (const attribute of [
      'type="text"',
      'lang="en"',
      'autocomplete="off"',
      'autocorrect="off"',
      'autocapitalize="none"',
      'spellcheck="false"',
    ]) {
      expect(input).toContain(attribute);
    }
    expect(input).toMatch(/aria-describedby="[^"]+-prompt"/);
    expect(input).not.toContain("readonly");
  });

  it("si falta la respuesta, marca el campo y lo vincula al aviso", () => {
    const withError = render(atQuestion(1, { emptyError: true }));
    expect(withError).toContain("Escribe tu respuesta antes de comprobar.");
    expect(withError).toMatch(/aria-describedby="[^"]+-prompt [^"]+-error"/);
    expect(withError).toContain('aria-invalid="true"');
  });
});

describe("Caso 5: retroalimentación inmediata y en texto", () => {
  it("opción múltiple fallada: Incorrecto, ambas explicaciones y la respuesta correcta", () => {
    const html = render(atQuestion(0, { draft: { optionIndex: 0, text: "" }, current: wrongChoice }));
    expect(html).toMatch(/<h3 tabindex="-1" class="[^"]+">Incorrecto<\/h3>/);
    expect(html).toContain('Tu respuesta: <span lang="en" translate="no">Fixture wrong</span>');
    expect(html).toContain('Distractor: <i lang="en" translate="no">fixture wrong</i> no aplica.');
    expect(html).toContain('Respuesta correcta: <span lang="en" translate="no">Fixture right</span>');
    expect(html).toContain('La regla: <i lang="en" translate="no">fixture right</i> es la forma correcta.');
  });

  it("la respuesta comprobada queda bloqueada y marcada en texto, no solo con color", () => {
    const html = render(atQuestion(0, { draft: { optionIndex: 0, text: "" }, current: wrongChoice }));
    expect(html).toMatch(/<fieldset class="[^"]+" disabled="" role="radiogroup"/);
    expect(html).toContain("Fixture wrong</span><span class=");
    expect(html).toContain("> (tu respuesta)</span>");
    expect(html).toContain("> (respuesta correcta)</span>");
    expect(html).not.toContain(">Comprobar</button>");
    expect(html).toContain(">Siguiente</button>");
  });

  it("opción múltiple acertada: Correcto y la explicación de la opción correcta", () => {
    const html = render(atQuestion(0, { draft: { optionIndex: 1, text: "" }, current: rightChoice }));
    expect(html).toContain(">Correcto</h3>");
    expect(html).toContain("La regla: ");
    expect(html).not.toContain("Respuesta correcta:");
  });

  it("respuesta escrita fallada en el último ítem: respuesta correcta, explicación y Ver resultado", () => {
    const html = render(
      atQuestion(1, { draft: { optionIndex: null, text: "biger" }, current: wrongText, answers: [rightChoice] }),
    );
    expect(html).toContain(">Incorrecto</h3>");
    expect(html).toContain('Tu respuesta: <span lang="en" translate="no">biger</span>');
    expect(html).toContain('Respuesta correcta: <span lang="en" translate="no">bigger</span>');
    expect(html).toContain('<i lang="en" translate="no">big</i> duplica la consonante');
    expect(html.toLowerCase()).toMatch(/<input [^>]*readonly=""/);
    expect(html).toContain(">Ver resultado</button>");
  });

  it("con varias respuestas aceptadas muestra answerKey[0] como respuesta correcta (H2)", () => {
    const far = syntheticShortAnswer({ hint: "far", answerKey: ["farther", "further"] });
    const wrongFar: CheckedAnswer = { response: { type: "short-answer", text: "farer" }, correct: false };
    const feedback = renderToStaticMarkup(
      <QuizView
        items={[far]}
        state={atQuestion(0, { draft: { optionIndex: null, text: "farer" }, current: wrongFar })}
        onAction={noop}
      />,
    );
    expect(feedback).toContain('Respuesta correcta: <span lang="en" translate="no">farther</span>');
    expect(feedback).not.toContain("further");
    const review = renderToStaticMarkup(
      <QuizView items={[far]} state={{ phase: "result", answers: [wrongFar] }} onAction={noop} />,
    );
    expect(review).toContain('Respuesta correcta: <span lang="en" translate="no">farther</span>');
    expect(review).not.toContain("further");
  });

  it("respuesta escrita acertada: Correcto y la explicación, sin respuesta correcta", () => {
    const html = render(atQuestion(1, { draft: { optionIndex: null, text: "Bigger" }, current: rightText }));
    expect(html).toContain(">Correcto</h3>");
    expect(html).not.toContain("Respuesta correcta:");
    expect(html).toContain("duplica la consonante");
  });
});

describe("Caso 6: resultado final", () => {
  it("muestra aciertos sobre el total, los fallados con su explicación y Repetir actividad", () => {
    const html = render({ phase: "result", answers: [wrongChoice, rightText] });
    expect(html).toMatch(/<h2 id="[^"]+" tabindex="-1">Resultado<\/h2>/);
    expect(html).toContain("<p>Acertaste 1 de 2.</p>");
    expect(html).toContain("<h3>Para repasar</h3>");
    expect(html).toContain('Pregunta 1: <span lang="en" translate="no">Which fixture is ');
    expect(html).toContain('Respuesta correcta: <span lang="en" translate="no">Fixture right</span>');
    expect(html).not.toContain("Pregunta 2:");
    expect(html).toMatch(/<button type="button" class="[^"]+">Repetir actividad<\/button>/);
  });

  it("si acertó todo, lo dice y no muestra la lista de repaso", () => {
    const html = render({ phase: "result", answers: [rightChoice, rightText] });
    expect(html).toContain("<p>Acertaste 2 de 2.</p>");
    expect(html).toContain("Acertaste todas las preguntas.");
    expect(html).not.toContain("Para repasar");
  });

  it("en la lista de repaso, un ítem escrito incluye su pista", () => {
    const html = render({ phase: "result", answers: [rightChoice, wrongText] });
    expect(html).toContain("Pregunta 2: ");
    expect(html).toContain(" (big) than the first one.");
  });
});
