import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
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
