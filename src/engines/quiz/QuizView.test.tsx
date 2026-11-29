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
    // FEAT-003: el sufijo con guion lleva además una clase que impide cortarlo tras el guion.
    expect(html).toMatch(/<p>Agrega <i lang="en" translate="no" class="[^"]+">-er<\/i>: <i lang="en" translate="no">older<\/i>\.<\/p>/);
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
    expect(html).toContain(">Tu respuesta</span>");
    expect(html).toContain(">Correcta</span>");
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

describe("FEAT-003 D2: rótulos de estado sin paréntesis, dentro del label", () => {
  // Cada <label> de opción, con su texto visible (sin etiquetas) para el nombre accesible.
  function optionLabels(html: string): { markup: string; text: string }[] {
    return (html.match(/<label for="[^"]+-option-\d+"[\s\S]*?<\/label>/g) ?? []).map((markup) => ({
      markup,
      text: markup.replace(/<[^>]+>/g, ""),
    }));
  }

  it("fallada: la elegida dice Tu respuesta y la correcta, Correcta, cada una en su label", () => {
    const labels = optionLabels(render(atQuestion(0, { draft: { optionIndex: 0, text: "" }, current: wrongChoice })));
    expect(labels.map((label) => label.text)).toEqual(["Fixture wrong Tu respuesta", "Fixture right Correcta"]);
    expect(labels[0]?.markup).toMatch(/<span class="[^"]+" data-badge="chosen">Tu respuesta<\/span>/);
    expect(labels[1]?.markup).toMatch(/<span class="[^"]+" data-badge="correct">Correcta<\/span>/);
  });

  it("acertada: la elegida lleva los dos rótulos", () => {
    const labels = optionLabels(render(atQuestion(0, { draft: { optionIndex: 1, text: "" }, current: rightChoice })));
    expect(labels.map((label) => label.text)).toEqual(["Fixture wrong", "Fixture right Tu respuesta Correcta"]);
  });

  it("ninguna etiqueta de opción contiene paréntesis", () => {
    for (const current of [wrongChoice, rightChoice]) {
      const html = render(atQuestion(0, { draft: { optionIndex: 0, text: "" }, current }));
      for (const label of optionLabels(html)) {
        expect(label.text).not.toContain("(");
      }
    }
  });

  it("antes de comprobar no hay rótulos", () => {
    const html = render(atQuestion(0, { draft: { optionIndex: 0, text: "" } }));
    expect(html).not.toContain("data-badge");
    expect(optionLabels(html).map((label) => label.text)).toEqual(["Fixture wrong", "Fixture right"]);
  });
});

describe("FEAT-003 F1: cabecera compacta tras Empezar", () => {
  const header = (
    <>
      <p>
        <a href="#inicio">Volver al inicio</a>
      </p>
      <h1>Fixture title</h1>
    </>
  );
  const intro = (
    <>
      <ul>
        <li>Nivel A2</li>
      </ul>
      <h2>Objetivos</h2>
      <h2>Instrucciones</h2>
    </>
  );

  function renderWithFrame(state: QuizState) {
    return renderToStaticMarkup(
      <QuizView
        items={items}
        supportText={syntheticSupportText}
        header={header}
        intro={intro}
        state={state}
        onAction={noop}
      />,
    );
  }

  it("la pantalla inicial muestra la cabecera y el bloque inicial, en ese orden", () => {
    const html = renderWithFrame({ phase: "intro" });
    expect(html).toMatch(/^<div class="[^"]+" data-phase="intro"><div class="[^"]+"><p><a href="#inicio">Volver al inicio<\/a><\/p><h1>Fixture title<\/h1><\/div><div class="[^"]+"><ul><li>Nivel A2<\/li><\/ul><h2>Objetivos<\/h2><h2>Instrucciones<\/h2><\/div>/);
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html.indexOf("Instrucciones")).toBeLessThan(html.indexOf(">Empezar</button>"));
  });

  const playing: [string, QuizState][] = [
    ["pregunta", atQuestion(0)],
    ["pregunta comprobada", atQuestion(0, { draft: { optionIndex: 0, text: "" }, current: wrongChoice })],
    ["pregunta escrita", atQuestion(1, { answers: [rightChoice] })],
    ["resultado", { phase: "result", answers: [wrongChoice, rightText] }],
  ];

  for (const [name, state] of playing) {
    it(`en la fase de ${name} queda solo la cabecera: Volver al inicio y un único h1`, () => {
      const html = renderWithFrame(state);
      expect(html).toMatch(new RegExp(`^<div class="[^"]+" data-phase="${state.phase}"><div class="[^"]+"><p><a href="#inicio">Volver al inicio</a></p><h1>Fixture title</h1></div><section`));
      expect(html.match(/<h1>/g)).toHaveLength(1);
      expect(html).not.toContain("Nivel A2");
      expect(html).not.toContain("<h2>Objetivos</h2>");
      expect(html).not.toContain("<h2>Instrucciones</h2>");
    });
  }

  it("el encabezado que recibe el foco sigue siendo el mismo (sin clase, tabindex -1)", () => {
    expect(renderWithFrame(atQuestion(0))).toMatch(/<h2 id="[^"]+" tabindex="-1">Pregunta 1 de 2<\/h2>/);
    expect(renderWithFrame({ phase: "result", answers: [rightChoice, rightText] })).toMatch(
      /<h2 id="[^"]+" tabindex="-1">Resultado<\/h2>/,
    );
  });

  it("sin cabecera ni bloque inicial no agrega envoltorios vacíos", () => {
    const html = render({ phase: "intro" });
    expect(html).toMatch(/^<div class="[^"]+" data-phase="intro"><section/);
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

// FEAT-003 (identidad «Mosaico»): marcado presentacional que agrega ui-designer. Las
// teselas y el mural son decorativos (aria-hidden, sin texto propio salvo el puntaje
// gráfico, que repite «Acertaste X de N.»); los estados visuales salen del estado que
// ya existe, sin cambiar el reductor.
describe("FEAT-003 identidad: teselas de progreso", () => {
  // Las teselas, en orden, como "estado" o "estado*" si es la pregunta actual.
  function tiles(html: string): string[] {
    const progress = /<div class="[^"]+" aria-hidden="true">((?:<span [^>]*><\/span>)+)<\/div>/.exec(html)?.[1] ?? "";
    return [...progress.matchAll(/data-state="(\w+)"( data-current="true")?/g)].map(
      ([, state, current]) => `${state}${current ? "*" : ""}`,
    );
  }

  it("una tesela por ítem, oculta al lector de pantalla y sin texto", () => {
    const html = render(atQuestion(0));
    expect(tiles(html)).toEqual(["todo*", "todo"]);
    expect(html).toMatch(/<div class="[^"]+" aria-hidden="true"><span class="[^"]+" data-state="todo" data-current="true"><\/span>/);
  });

  it("refleja las respuestas anteriores y la actual al comprobarla", () => {
    expect(tiles(render(atQuestion(1, { answers: [rightChoice] })))).toEqual(["ok", "todo*"]);
    expect(tiles(render(atQuestion(1, { answers: [wrongChoice], current: wrongText })))).toEqual(["bad", "bad*"]);
    expect(tiles(render(atQuestion(1, { answers: [wrongChoice], current: rightText })))).toEqual(["bad", "ok*"]);
  });

  it("va antes del encabezado de la pregunta, que no cambia", () => {
    const html = render(atQuestion(0));
    expect(html.indexOf('aria-hidden="true"><span')).toBeLessThan(html.indexOf(">Pregunta 1 de 2</h2>"));
    expect(html).toMatch(/<h2 id="[^"]+" tabindex="-1">Pregunta 1 de 2<\/h2>/);
  });

  it("no aparece en la pantalla inicial", () => {
    expect(render({ phase: "intro" })).not.toContain("data-state=");
  });
});

describe("FEAT-003 identidad: mural del resultado", () => {
  it("una tesela por pregunta y el puntaje gráfico, ocultos al lector; el texto no cambia", () => {
    const html = render({ phase: "result", answers: [wrongChoice, rightText] });
    const board = /<div class="[^"]+" aria-hidden="true">([\s\S]*?)<\/span><\/span><\/div>/.exec(html)?.[0] ?? "";
    expect([...board.matchAll(/data-state="(\w+)"/g)].map(([, state]) => state)).toEqual(["bad", "ok"]);
    expect(board).toContain("<b>1</b><span>de 2</span>");
    expect(html).toContain("<p>Acertaste 1 de 2.</p>");
    expect(html.indexOf(board)).toBeLessThan(html.indexOf("<p>Acertaste 1 de 2.</p>"));
  });

  it("sin fallos, la franja de felicitación conserva su texto", () => {
    const html = render({ phase: "result", answers: [rightChoice, rightText] });
    expect(html).toMatch(/<p class="[^"]+">Acertaste todas las preguntas\.<\/p>/);
  });
});

describe("FEAT-003 identidad: estados visuales de la respuesta comprobada", () => {
  function outcomes(html: string): (string | null)[] {
    return (html.match(/<label for="[^"]+-option-\d+"[^>]*>/g) ?? []).map(
      (label) => /data-outcome="(\w+)"/.exec(label)?.[1] ?? null,
    );
  }

  it("opción múltiple: la elegida fallada es wrong y la correcta, correct", () => {
    expect(outcomes(render(atQuestion(0, { draft: { optionIndex: 0, text: "" }, current: wrongChoice })))).toEqual([
      "wrong",
      "correct",
    ]);
  });

  it("opción múltiple acertada: la correcta es correct y las demás, other", () => {
    expect(outcomes(render(atQuestion(0, { draft: { optionIndex: 1, text: "" }, current: rightChoice })))).toEqual([
      "other",
      "correct",
    ]);
  });

  it("antes de comprobar, ninguna opción ni campo lleva estado", () => {
    expect(outcomes(render(atQuestion(0, { draft: { optionIndex: 0, text: "" } })))).toEqual([null, null]);
    expect(render(atQuestion(1, { draft: { optionIndex: null, text: "bigger" } }))).not.toContain("data-outcome");
  });

  it("respuesta escrita: el campo comprobado lleva correct o wrong", () => {
    const right = render(atQuestion(1, { draft: { optionIndex: null, text: "Bigger" }, current: rightText }));
    const wrong = render(atQuestion(1, { draft: { optionIndex: null, text: "biger" }, current: wrongText }));
    expect(/<input [^>]*>/.exec(right)?.[0]).toContain('data-outcome="correct"');
    expect(/<input [^>]*>/.exec(wrong)?.[0]).toContain('data-outcome="wrong"');
  });

  it("la retroalimentación separa la respuesta del alumno y la correcta en filas", () => {
    const choice = render(atQuestion(0, { draft: { optionIndex: 0, text: "" }, current: wrongChoice }));
    expect(choice).toMatch(/<div class="[^"]+" data-row="yours"><p class="[^"]+">Tu respuesta: <span lang="en" translate="no">Fixture wrong<\/span><\/p><p>Distractor/);
    expect(choice).toMatch(/<div class="[^"]+" data-row="right"><p class="[^"]+">Respuesta correcta: <span lang="en" translate="no">Fixture right<\/span><\/p><p>La regla/);
    const text = render(atQuestion(1, { draft: { optionIndex: null, text: "biger" }, current: wrongText }));
    expect(text).toMatch(/data-row="yours"><p class="[^"]+">Tu respuesta: <span lang="en" translate="no">biger<\/span><\/p><\/div>/);
    expect(text).toMatch(/data-row="right"><p class="[^"]+">Respuesta correcta: <span lang="en" translate="no">bigger<\/span><\/p><\/div><p>/);
  });
});

describe("FEAT-003 identidad: texto de apoyo en tarjeta", () => {
  it("la pantalla inicial agrupa el título y el texto de apoyo en una tarjeta antes de Empezar", () => {
    const html = render({ phase: "intro" });
    expect(html).toMatch(/<section [^>]*><div class="[^"]+" data-tile="tomato"><h2 id="[^"]+"><span lang="en" translate="no">Fixture Reading<\/span><\/h2><div class="[^"]+" lang="en" translate="no">/);
    expect(html.indexOf("</div><button")).toBeGreaterThan(-1);
  });
});
