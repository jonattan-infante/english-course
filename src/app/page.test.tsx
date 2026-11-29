import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InlineText } from "../engines/shared/InlineText.tsx";
import { formatDuration, listActivities } from "./_lib/activities.ts";
import { type TempProject, syntheticActivity, tempProject } from "./_lib/testing.ts";
import RootLayout from "./layout.tsx";
import Home from "./page.tsx";

describe("página de inicio", () => {
  it("declara el documento en español", () => {
    const html = renderToStaticMarkup(
      <RootLayout params={Promise.resolve({})}>
        <p>contenido</p>
      </RootLayout>,
    );
    expect(html).toMatch(/^<html lang="es">/);
  });

  it("tiene un único encabezado principal dentro de <main>", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toMatch(/^<main>/);
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).toContain("<h1>Práctica de inglés</h1>");
  });
});

// FEAT-002 Caso 9: el inicio lista las actividades publicadas.
describe("lista de actividades (FEAT-002, Caso 9)", () => {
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

  it("lista cada actividad con título, nivel, duración y enlace, en orden natural", () => {
    withContent({
      "art-2-grammar": syntheticActivity({
        title: "Fixture: gramática `bigger`",
        estimatedMinutes: { min: 11, max: 13 },
      }),
      "art-1-reading": syntheticActivity({ title: "Fixture: lectura" }),
    });
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain("<h2>Actividades</h2>");
    expect(html).toContain('<a href="/actividades/art-1-reading">Fixture: lectura</a>');
    expect(html).toContain(
      '<a href="/actividades/art-2-grammar">Fixture: gramática <i lang="en" translate="no">bigger</i></a>',
    );
    expect(html.indexOf("art-1-reading")).toBeLessThan(html.indexOf("art-2-grammar"));
    expect(html).toContain("<li>Nivel A2</li><li>9 a 11 minutos</li><li>1 pregunta</li>");
    expect(html).toContain("<li>11 a 13 minutos</li>");
    expect(html).not.toContain("se publicarán aquí");
  });

  it("sin actividades, mantiene el aviso y no muestra la lista", () => {
    withContent({});
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain("Las actividades se publicarán aquí cuando estén revisadas.");
    expect(html).not.toContain("<h2>Actividades</h2>");
  });

  it("con el contenido real de content/, enlaza cada actividad publicada", () => {
    const html = renderToStaticMarkup(<Home />);
    for (const { id, activity } of listActivities()) {
      const title = renderToStaticMarkup(<InlineText text={activity.title} />);
      expect(html).toContain(`<a href="/actividades/${id}">${title}</a>`);
      expect(html).toContain(`<li>Nivel ${activity.level}</li>`);
      expect(html).toContain(`<li>${formatDuration(activity.estimatedMinutes)}</li>`);
    }
  });
});
