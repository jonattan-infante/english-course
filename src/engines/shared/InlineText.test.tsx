import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { InlineText } from "./InlineText.tsx";

// FEAT-003: el sufijo con guion inicial no se corta tras el guion; el marcado de idioma
// es el mismo para todas las formas mencionadas. FEAT-004 (ADR-0010): las citas en
// español entre «…» se muestran como español y sin traducir.
describe("InlineText", () => {
  it("marca cada forma mencionada y solo el sufijo con guion lleva la clase sin corte", () => {
    const html = renderToStaticMarkup(<InlineText text="Add `-er` to `old`: `older than`." />);
    expect(html).toMatch(
      /^Add <i lang="en" translate="no" class="[^"]+">-er<\/i> to <i lang="en" translate="no">old<\/i>: <i lang="en" translate="no">older than<\/i>\.$/,
    );
  });

  it("sin marcas deja el texto igual", () => {
    expect(renderToStaticMarkup(<InlineText text="Change the y to i." />)).toBe("Change the y to i.");
  });

  it("muestra la cita en español con lang=\"es\" translate=\"no\" y sin la clase del sufijo (Caso 4)", () => {
    const html = renderToStaticMarkup(
      <InlineText text="In Spanish you say «más grande que», but in English: `bigger than`." />,
    );
    expect(html).toBe(
      'In Spanish you say <i lang="es" translate="no">más grande que</i>, but in English: <i lang="en" translate="no">bigger than</i>.',
    );
  });

  it("una cita que empieza con guion no lleva la clase del sufijo: la clase es solo para formas en inglés", () => {
    expect(renderToStaticMarkup(<InlineText text="You say «-ito»." />)).toBe(
      'You say <i lang="es" translate="no">-ito</i>.',
    );
  });
});
