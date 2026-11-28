import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import NotFound, { metadata } from "./not-found.tsx";

// H4 (QA ronda 1): sin este archivo Next servía su 404 en inglés bajo lang="es".
describe("página 404", () => {
  it("está en español, con un único encabezado y título propio", () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toMatch(/^<main>/);
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).toContain("<h1>Página no encontrada</h1>");
    expect(html).not.toMatch(/could not be found/i);
    expect(metadata.title).toBe("Página no encontrada");
  });

  it("ofrece un enlace de vuelta al inicio, operable con teclado", () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toMatch(/<a [^>]*href="\/"[^>]*>Volver al inicio<\/a>/);
  });
});
