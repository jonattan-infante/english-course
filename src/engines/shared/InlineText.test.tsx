import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { InlineText } from "./InlineText.tsx";

// FEAT-003: el sufijo con guion inicial no se corta tras el guion; el marcado de idioma
// (ADR-0004) es el mismo para todos los fragmentos.
describe("InlineText", () => {
  it("marca cada fragmento en inglés y solo el sufijo con guion lleva la clase sin corte", () => {
    const html = renderToStaticMarkup(<InlineText text="Agrega `-er` a `old`: `older than`." />);
    expect(html).toMatch(
      /^Agrega <i lang="en" translate="no" class="[^"]+">-er<\/i> a <i lang="en" translate="no">old<\/i>: <i lang="en" translate="no">older than<\/i>\.$/,
    );
  });

  it("sin fragmentos en inglés deja el texto igual", () => {
    expect(renderToStaticMarkup(<InlineText text="la «y» cambia por «i»" />)).toBe("la «y» cambia por «i»");
  });
});
