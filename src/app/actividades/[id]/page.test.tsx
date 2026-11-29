import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QuizEngine, type QuizEngineProps } from "../../../engines/quiz/QuizEngine.tsx";
import { QuizView } from "../../../engines/quiz/QuizView.tsx";
import type { QuizState } from "../../../engines/quiz/state.ts";
import { InlineText } from "../../../engines/shared/InlineText.tsx";
import { listActivities } from "../../_lib/activities.ts";
import { type TempProject, syntheticActivity, tempProject } from "../../_lib/testing.ts";
import ActivityPage, { dynamicParams, generateMetadata, generateStaticParams } from "./page.tsx";

function props(id: string) {
  return { params: Promise.resolve({ id }), searchParams: Promise.resolve({}) };
}

async function renderPage(id: string): Promise<string> {
  return renderToStaticMarkup(await ActivityPage(props(id)));
}

describe("página de actividad (FEAT-002, Caso 9)", () => {
  let project: TempProject | undefined;

  function withContent(activities: Record<string, unknown>) {
    project = tempProject(activities);
    vi.spyOn(process, "cwd").mockReturnValue(project.root);
  }

  afterEach(() => {
    vi.restoreAllMocks();
    project?.cleanup();
    project = undefined;
  });

  it("genera una página estática por actividad y ninguna más", () => {
    withContent({ "art-2-grammar": syntheticActivity(), "art-1-reading": syntheticActivity() });
    expect(generateStaticParams()).toEqual([{ id: "art-1-reading" }, { id: "art-2-grammar" }]);
    expect(dynamicParams).toBe(false);
  });

  it("sin actividades no genera páginas (el build funciona con content/ vacío)", () => {
    withContent({});
    expect(generateStaticParams()).toEqual([]);
  });

  it("muestra la cabecera común y el motor en su pantalla inicial", async () => {
    withContent({
      "art-1-reading": syntheticActivity({
        supportText: { lang: "en", title: "Fixture Reading", paragraphs: ["Fixture paragraph."] },
      }),
    });
    const html = await renderPage("art-1-reading");
    expect(html).toMatch(/^<main>/);
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).toContain('<h1>Fixture: actividad <i lang="en" translate="no">bigger</i></h1>');
    expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Volver al inicio<\/a>/);
    expect(html).toContain("<li>Nivel A2</li><li>9 a 11 minutos</li><li>1 pregunta</li>");
    expect(html).toContain("<h2>Objetivos</h2><ul><li>Fixture objective</li></ul>");
    expect(html).toContain("<h2>Instrucciones</h2><p>Datos sintéticos de prueba. Elige Comprobar.</p>");
    expect(html).toContain('<span lang="en" translate="no">Fixture Reading</span>');
    expect(html).toContain(">Empezar</button>");
  });

  // FEAT-003 F1: lo que la página entrega al motor, pintado en las fases de juego.
  // Las fases viven en el estado del cliente; se reproducen con la vista del motor y
  // las mismas props que recibe QuizEngine.
  it("tras Empezar, la página deja solo la cabecera compacta (F1)", async () => {
    withContent({ "art-1-reading": syntheticActivity() });
    const page = (await ActivityPage(props("art-1-reading"))) as ReactElement<{ children: ReactElement }>;
    const engine = page.props.children as ReactElement<QuizEngineProps>;
    expect(engine.type).toBe(QuizEngine);
    const states: QuizState[] = [
      { phase: "question", index: 0, draft: { optionIndex: null, text: "" }, emptyError: false, current: null, answers: [] },
      { phase: "result", answers: [{ response: { type: "short-answer", text: "biger" }, correct: false }] },
    ];
    for (const state of states) {
      const html = renderToStaticMarkup(<QuizView {...engine.props} state={state} onAction={() => undefined} />);
      expect(html.match(/<h1>/g)).toHaveLength(1);
      expect(html).toContain('<h1>Fixture: actividad <i lang="en" translate="no">bigger</i></h1>');
      expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Volver al inicio<\/a>/);
      for (const hidden of ["Nivel A2", "9 a 11 minutos", "<h2>Objetivos</h2>", "<h2>Instrucciones</h2>"]) {
        expect(html).not.toContain(hidden);
      }
    }
  });

  it("usa el título sin marcas en el <title>", async () => {
    withContent({ "art-1-reading": syntheticActivity() });
    expect((await generateMetadata(props("art-1-reading"))).title).toBe(
      "Fixture: actividad bigger · Práctica de inglés",
    );
  });

  it("un id que no existe da el 404", async () => {
    withContent({ "art-1-reading": syntheticActivity() });
    await expect(ActivityPage(props("no-existe"))).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
  });

  it("con el contenido real de content/, cada actividad abre su página", async () => {
    for (const { id, activity } of listActivities()) {
      const html = await renderPage(id);
      const title = renderToStaticMarkup(<InlineText text={activity.title} />);
      expect(html).toContain(`<h1>${title}</h1>`);
      expect(html).toContain(">Empezar</button>");
    }
  });
});
