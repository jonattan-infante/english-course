import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InlineText } from "../engines/shared/InlineText.tsx";
import { formatDuration, listActivities } from "./_lib/activities.ts";
import { type TempProject, syntheticActivity, tempProject } from "./_lib/testing.ts";
import RootLayout, { metadata } from "./layout.tsx";
import Home from "./page.tsx";

// FEAT-003: layout.tsx carga las fuentes con next/font/google, que solo existe dentro del
// compilador de Next (el paquete de npm está vacío y el build reemplaza cada llamada).
// Aquí se sustituye por un doble con las mismas claves y valores fijos.
vi.mock("next/font/google", () => {
  const fakeFont =
    (name: string) =>
    (options: { variable?: string } = {}) => ({
      className: `font-${name}`,
      variable: options.variable ? `font-${name}-variable` : "",
      style: { fontFamily: name },
    });
  return { Bricolage_Grotesque: fakeFont("bricolage"), Figtree: fakeFont("figtree") };
});

describe("página de inicio", () => {
  it("declara el documento en inglés (FEAT-004, Caso 1)", () => {
    const html = renderToStaticMarkup(
      <RootLayout params={Promise.resolve({})}>
        <p>contenido</p>
      </RootLayout>,
    );
    expect(html).toMatch(/^<html lang="en">/);
  });

  it("aplica las fuentes de next/font en <body>, no en <html> (FEAT-003)", () => {
    const html = renderToStaticMarkup(
      <RootLayout params={Promise.resolve({})}>
        <p>contenido</p>
      </RootLayout>,
    );
    // El doble de next/font/google (arriba) devuelve estas clases fijas.
    expect(html).toContain('<body class="font-bricolage-variable font-figtree-variable">');
  });

  it("tiene un único encabezado principal dentro de <main>", () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toMatch(/^<main>/);
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).toContain("<h1>English practice</h1>");
  });

  it("el <title>, la descripción y la entrada del inicio están en inglés (FEAT-004, Caso 1)", () => {
    expect(metadata.title).toBe("English practice");
    expect(metadata.description).toBe(
      "Activities to practice English, for adults who speak Spanish. Answer questions, check your answers, and learn why they are right or wrong.",
    );
    const html = renderToStaticMarkup(<Home />);
    expect(html).toMatch(
      /<p class="[^"]+">Activities to practice English, for adults who speak Spanish\. Answer questions, check your answers, and learn why they are right or wrong\.<\/p>/,
    );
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
        title: "Fixture: grammar `bigger`",
        estimatedMinutes: { min: 11, max: 13 },
      }),
      "art-1-reading": syntheticActivity({ title: "Fixture: lectura" }),
    });
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain("<h2>Activities</h2>");
    expect(html).toContain('<a href="/actividades/art-1-reading">Fixture: lectura</a>');
    expect(html).toContain(
      '<a href="/actividades/art-2-grammar">Fixture: grammar <i lang="en" translate="no">bigger</i></a>',
    );
    expect(html.indexOf("art-1-reading")).toBeLessThan(html.indexOf("art-2-grammar"));
    expect(html).toContain("<li>Level A2</li><li>9 to 11 minutes</li><li>1 question</li>");
    expect(html).toContain("<li>11 to 13 minutes</li>");
    expect(html).not.toContain("no activities here yet");
  });

  // FEAT-003: cada tarjeta lleva un mosaico y una flecha decorativos; el enlace no cambia.
  it("las tarjetas agregan solo decoración oculta al lector de pantalla", () => {
    withContent({ "art-1-reading": syntheticActivity({ title: "Fixture: lectura" }) });
    const html = renderToStaticMarkup(<Home />);
    const card = /<li class="[^"]+">([\s\S]*?)<\/li><\/ul><\/div>/.exec(html)?.[1] ?? "";
    expect(card).toMatch(/^<svg [^>]*aria-hidden="true" focusable="false"/);
    expect(card).toContain('<a href="/actividades/art-1-reading">Fixture: lectura</a>');
    expect(card).toMatch(/<span class="[^"]+" aria-hidden="true"><\/span>$/);
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(3);
  });

  it("sin actividades, mantiene el aviso y no muestra la lista", () => {
    withContent({});
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain("There are no activities here yet.");
    expect(html).not.toContain("<h2>Activities</h2>");
  });

  it("con el contenido real de content/, enlaza cada actividad publicada", () => {
    const html = renderToStaticMarkup(<Home />);
    for (const { id, activity } of listActivities()) {
      const title = renderToStaticMarkup(<InlineText text={activity.title} />);
      expect(html).toContain(`<a href="/actividades/${id}">${title}</a>`);
      expect(html).toContain(`<li>Level ${activity.level}</li>`);
      expect(html).toContain(`<li>${formatDuration(activity.estimatedMinutes)}</li>`);
    }
  });
});
