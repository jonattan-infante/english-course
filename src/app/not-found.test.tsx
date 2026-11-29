import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NotFound, { metadata } from "./not-found.tsx";

// H4 (QA ronda 1): sin este archivo Next servía su 404 genérico. FEAT-004: la app está en
// inglés (ADR-0008); el 404 sigue siendo propio, no el de Next.
describe("página 404", () => {
  it("está en inglés, con un único encabezado y título propio", () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toMatch(/^<main>/);
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).toContain("<h1>Page not found</h1>");
    expect(html).toMatch(/<p class="[^"]+">We cannot find this page\. Maybe it moved\.<\/p>/);
    expect(html).not.toMatch(/could not be found/i);
    expect(metadata.title).toBe("Page not found");
  });

  it("ofrece un enlace de vuelta al inicio, operable con teclado", () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Back to all activities<\/a>/);
  });
});

// FEAT-003: el mosaico es decorativo y no agrega texto ni encabezados.
describe("página 404 con la identidad (FEAT-003)", () => {
  it("el mosaico va oculto al lector de pantalla y no es enfocable", () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toMatch(/^<main><svg [^>]*aria-hidden="true" focusable="false"/);
    expect(html.match(/<h1>/g)).toHaveLength(1);
  });
});
