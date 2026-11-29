# FEAT-003 — Diseño

> Solo si hay código nuevo (motor de juego o plataforma). Cómo, y por qué así.
> Decisión que restringe el futuro → ADR numerado en `docs/adr/` y enlazado aquí.

## Decisión

FEAT-003 reutiliza el motor de cuestionario y no agrega lógica ni cambia el esquema. Tiene
dos partes:

- **F1 y D2** (`software-engineer`): estructura de la cabecera compacta y rótulos de
  estado.
- **Capa visual** (`ui-designer`): la identidad «Mosaico» con tokens, `next/font`, CSS
  Modules y marcado presentacional.

Cada parte trae abajo sus alternativas, dónde vive y sus riesgos. Ninguna decisión
restringe el futuro más allá de `docs/standards/diseno-visual.md` («Identidad vigente»),
así que no hace falta un ADR.

## ¿Se puede reutilizar un motor existente?

Sí: `src/engines/quiz/`. La feature cambia cómo se ve, no qué hace; `state.ts` no cambia.

## F1 y D2: estructura (`software-engineer`, 2026-11-29)

> Parte estructural de FEAT-003, sobre `01-spec.md` aprobado (D2 y D3 = sí). Colores,
> tipografía, tokens y CSS de la identidad quedan para `ui-designer`, sobre este marcado.

### F1: cabecera compacta tras «Empezar»

**Decisión.** La página arma dos nodos con el mismo marcado de antes y se los pasa al
motor como `ReactNode`. `header` lleva «Volver al inicio» y el `h1`; `intro` lleva
metadatos, «Objetivos» e «Instrucciones». La vista del motor pinta `header` en todas las
fases e `intro` solo en la fase inicial, dentro de un contenedor que expone la fase:

```text
<main>
  <div class=activity data-phase="intro|question|result">   (QuizView, en el cliente)
    <div class=header>  <p><a>Volver al inicio</a></p> <h1>…</h1>   (siempre)
    <div class=intro>   <ul class=activity-meta>… <h2>Objetivos</h2>… <h2>Instrucciones</h2>…   (solo en intro)
    <section …>         texto de apoyo + Empezar | pregunta | resultado   (como en FEAT-002)
```

| Alternativa | Por qué no |
|---|---|
| Ocultar la cabecera con `:has()` desde el CSS | La descarta el spec: sacaría contenido del árbol de accesibilidad desde la hoja de estilos y ataría la página al marcado interno del motor |
| Dejar la cabecera en `page.tsx` y pasar al motor solo `intro` | Funciona, pero compactar el `h1` durante el juego obligaría a `ui-designer` a usar `main:has([data-phase]) h1` |
| **Pasar `header` e `intro` al motor (elegida)** | El motor sigue sin importar nada de `app/` (recibe nodos ya armados). `ui-designer` compacta con `.activity[data-phase="question"] .header h1`, dentro del CSS Module del motor |

**Restricciones del spec y cómo se cumplen.**

| Restricción | Cumplimiento | Evidencia |
|---|---|---|
| El motor no depende de `app/` | `QuizEngine` y `QuizView` reciben `header?: ReactNode` e `intro?: ReactNode` | `grep` de `_lib`, `_components` y `app` en `src/engines/`: vacío |
| Un solo `h1` en cada fase | El `h1` vive solo en `header`, que se pinta una vez | Tests de F1 (abajo) y medición: `h1Count: 1` antes y después de «Empezar» |
| El foco no cambia | `QuizEngine` conserva las mismas referencias y el mismo efecto | Medición: tras «Empezar», foco en `H2: Pregunta 1 de 16` |
| Nada fijo en pantalla | Sin `position: fixed` ni `sticky` | `grep` en `src/`: vacío |
| `state.ts` no cambia | — | `git diff e70c564 -- src/engines/quiz/state.ts`: vacío |
| Aserciones de la fase inicial de la página sin cambios | Mismo marcado y mismo orden; el servidor pinta la fase inicial | Los 6 tests previos de `src/app/actividades/[id]/page.test.tsx` pasan sin tocarlos |

**Ganchos para `ui-designer`** (CSS Module del motor, `quiz.module.css`):

- `.activity` con `data-phase` (`intro`, `question`, `result`).
- `.header` y `.intro`.

Solo llevan `min-width: 0`, que no cambia nada visible pero garantiza que el módulo
exporte la clase.

### D2: rótulos de estado sin paréntesis

Una opción comprobada lleva sus rótulos dentro del `<label>`, en un contenedor que
empieza con un espacio:

```html
<label …><input …><span><span lang="en" translate="no">than</span><span class="badges"> <span class="badge" data-badge="chosen">Tu respuesta</span></span></span></label>
```

- La elegida lleva «Tu respuesta» (`data-badge="chosen"`); la correcta, «Correcta»
  (`data-badge="correct"`); si coinciden, los dos.
- **El espacio inicial** hace que el nombre accesible del radio sea «than Tu respuesta»
  y no «thanTu respuesta», sin depender del CSS.
- **El contenedor con clase** conserva la aserción `QuizView.test.tsx:168`
  (`"Fixture wrong</span><span class="`), como pide el spec.
- **`data-badge`** permite que el ícono ✗/✓ y el color se agreguen por CSS. El ícono va
  en un pseudo-elemento con texto alternativo vacío (`content: … / ""`), para no cambiar
  el nombre accesible.
- **Estilos mínimos:** `.badges { font-weight: 600 }` (el mismo que tenía `.mark`) y
  `.badge { white-space: nowrap }`, para que un rótulo no se parta en dos líneas a 360 px.

### Tests

| Qué | Dónde |
|---|---|
| F1: fase inicial con cabecera y bloque inicial, en ese orden y con un solo `h1` | `src/engines/quiz/QuizView.test.tsx`, «FEAT-003 F1» |
| F1: en pregunta, pregunta comprobada, pregunta escrita y resultado queda solo la cabecera, con un `h1`, sin metadatos, objetivos ni instrucciones | Ídem (4 casos) |
| F1: el encabezado que recibe el foco no cambia (`<h2 id tabindex="-1">`, sin clase) | Ídem |
| F1: sin `header` ni `intro` no hay envoltorios vacíos | Ídem |
| F1 con las props reales de la página: tras «Empezar» y en el resultado, un `h1` y «Volver al inicio», sin metadatos, objetivos ni instrucciones | `src/app/actividades/[id]/page.test.tsx`, «tras Empezar, la página deja solo la cabecera compacta (F1)» |
| D2: «Tu respuesta» y «Correcta» en su `label`, con el nombre accesible separado; las dos en la elegida si acierta; ninguna etiqueta con «(»; sin rótulos antes de comprobar | `QuizView.test.tsx`, «FEAT-003 D2» (4 tests) |
| D2: las dos aserciones aceptadas por Jonattan (`:169-170`) | `QuizView.test.tsx`, «la respuesta comprobada queda bloqueada…» |

### Medición a 360x740 (Firefox 160 headless, WebDriver BiDi, `next start` del build)

| Medida | Antes de «Empezar» | Después de «Empezar» | Línea base del spec |
|---|---|---|---|
| Alto del documento | 1814 px | 740 px | 1814 px |
| «Objetivos» / «Empezar» | 279 / 1741 px | no se muestran | 279 / 1741 px |
| «Pregunta 1 de 16», desde el borde superior del documento | — | **217 px** (Caso 4: ≤ 260) | 985 px |
| Enunciado (`legend`) | — | **364 px** | 1132 px |
| Foco | `BODY` | `H2: Pregunta 1 de 16` | — |
| `h1` / «Volver al inicio» | 1 / sí | 1 / sí | — |
| Scroll horizontal (`scrollWidth`) | 348 | 360 | — |

La pantalla inicial queda idéntica a la línea base del spec (1814 / 279 / 1741 px). Las
posiciones de después se midieron con el CSS actual: los estilos de `ui-designer` tienen
que mantener «Pregunta 1 de 16» a 260 px o menos.

### Riesgos

- **La Fase B quita un gancho o fija la cabecera** → los tests de F1 fijan el contenedor
  con `data-phase` y el orden de la cabecera; el spec prohíbe `fixed` y `sticky` (M2).
- **Un ícono por CSS cambia el nombre accesible del radio** → usar `content: url(…) / ""`
  o una máscara en un pseudo-elemento sin texto; lo confirma M1 (Caso 11, punto a).

## Capa visual: identidad «Mosaico» (`ui-designer`, Fase B, 2026-11-29)

> Sobre el marcado de F1 y D2. Identidad codificada en `docs/standards/diseno-visual.md`,
> «Identidad vigente». Reutiliza la maqueta aprobada (`maquetas/direccion-c-mosaico.html`).

### Dónde vive el cambio

| Dominio | Archivo | Naturaleza |
|---|---|---|
| app | `src/app/globals.css` | Tokens en `:root` (único lugar con colores literales), base, fichas de metadatos, inglés en ficha y regla de movimiento reducido |
| app | `src/app/layout.tsx` | Bricolage Grotesque (700, 800) y Figtree (400, 600, 700), subconjunto `latin`, con `next/font/google`; variables en `<body>` |
| app | `src/app/page.tsx` + `page.module.css` | Inicio: mosaico, tarjetas clicables enteras y flecha decorativa |
| app | `src/app/actividades/[id]/page.tsx` + `page.module.css` | Objetivos e instrucciones dentro de tarjetas (envoltorios) |
| app | `src/app/not-found.tsx` + `not-found.module.css` | Mosaico decorativo y enlace con aspecto de botón |
| app | `src/app/_components/Mosaic.tsx` | SVG decorativo determinista (`aria-hidden`, `focusable="false"`) |
| engines/shared | `ui.module.css` | Tarjeta, botón principal y sufijo sin corte: los usan la app y el motor (principio 4) |
| engines/shared | `InlineText.tsx` | Clase de no corte en los fragmentos que empiezan con guion |
| engines/quiz | `Progress.tsx` | Teselas de progreso y mural del resultado, derivados del estado |
| engines/quiz | `QuizView.tsx`, `Feedback.tsx` | Texto de apoyo en tarjeta, teselas, `data-outcome` en opciones y campo, filas `data-row`, caja de puntaje y franja sin fallos |
| engines/quiz | `quiz.module.css` | Reescrito con tokens |
| app (tests) | `src/app/page.test.tsx` | `vi.mock` de `next/font/google` para poder renderizar `layout.tsx` |

Dependencias nuevas: ninguna (`next/font` viene con `next`). La dirección de dependencias
se respeta: `app/` usa `engines/shared` y el motor no importa nada de `app/`.

### Teselas y mural: cómo los oye un lector de pantalla

**Decisión:** son decorativos (`aria-hidden="true"`, sin texto propio). El puntaje grande
del resultado también, porque repite «Acertaste X de N.».

| Alternativa | Por qué no |
|---|---|
| Lista con texto («Pregunta 1: correcta…») | Leería hasta 16 elementos antes de cada pregunta, en cada una. Además repite «Pregunta k de N», que es el destino del foco |
| Un resumen oculto («3 aciertos de 4») | Información nueva que solo oiría el lector de pantalla, y que cambia en cada pregunta. El texto visible no lo tiene, y el `h2` no admite añadidos (lo fijan los tests) |
| **Decorativas (elegida)** | Lo que muestran ya está en texto: la posición en «Pregunta k de N»; cada acierto o fallo, en «Correcto» o «Incorrecto», que recibe el foco al comprobar; el total y las falladas, en el resultado. WCAG 1.3.1 se cumple porque la información existe en texto en el momento en que se produce |

M1, punto (b) del Caso 11, confirma que no se leen.

### Marcado presentacional agregado y sus tests

| Marcado | Test que lo fija |
|---|---|
| Teselas: una por ítem, `aria-hidden`, antes del `h2`, con estado `todo`, `ok` o `bad` y la actual marcada; ausentes en la pantalla inicial | `QuizView.test.tsx`, «FEAT-003 identidad: teselas de progreso» (4 tests) |
| Mural y puntaje `aria-hidden` antes del `<p>Acertaste…</p>`, que no cambia; franja «Acertaste todas…» con su texto | Ídem, «mural del resultado» (2) |
| `data-outcome` (`wrong`, `correct`, `other`) en las opciones comprobadas y en el campo; nada antes de comprobar; filas `data-row` (`yours`, `right`) | Ídem, «estados visuales de la respuesta comprobada» (5) |
| Texto de apoyo dentro de la tarjeta, antes de «Empezar» | Ídem, «texto de apoyo en tarjeta» (1) |
| Fuentes en `<body>` y no en `<html>` | `src/app/page.test.tsx` (1) |
| Tarjetas del inicio: solo decoración oculta y el enlace igual | `src/app/page.test.tsx` (1) |
| Mosaico de la 404 oculto y no enfocable; un solo `h1` | `src/app/not-found.test.tsx` (1) |
| Sufijo con guion: clase sin corte; el resto de los fragmentos, igual | `src/engines/shared/InlineText.test.tsx` (2) |

En total, 17 tests nuevos: de 207 en `a4b0aa6` a 224.

Se probaron tres mutaciones y cada una rompe la suite: quitar el `aria-hidden` de las
teselas, invertir `wrong` y `other`, y quitar el `aria-hidden` de la flecha.

**Una aserción de FEAT-002 cambia, sin relajarse.** En `QuizView.test.tsx`, «un repaso en
español marca sus fragmentos en inglés», `<i lang="en" translate="no">-er</i>` pasa a
`<i lang="en" translate="no" class="…">-er</i>`.

- **Motivo:** a 360 px, Firefox cortaba `-er` entre el guion y la letra, y quedaba una
  ficha con «-» al final de una línea y otra con «er» en la siguiente (captura de la
  primera pasada).
- **Por qué es equivalente y más estricta:** el texto y `lang`/`translate` son los mismos,
  y la aserción además exige la clase. Los demás fragmentos no cambian.
- **No hay alternativa solo con CSS:** no se puede seleccionar por contenido, y
  `white-space: nowrap` en todo el inglés desbordaría frases de hasta 97 caracteres.

**`next/font` en los tests.** El paquete `next/font/google` está vacío
(`node_modules/next/font/google/index.js` mide 0 bytes): el compilador de Next reemplaza
cada llamada en el build. Sin el doble, Vitest falla con
`TypeError: Bricolage_Grotesque is not a function` (verificado). El doble vive en el único
test que renderiza `layout.tsx` (`vi.mock` en `src/app/page.test.tsx`) y no en una
configuración global, para no agregar archivos fuera de `src/`.

### Mediciones (Firefox 160 headless, WebDriver BiDi, `next start` del build)

Barras de desplazamiento superpuestas (`ui.useOverlayScrollbars`), así que 360 px son
360 px útiles, como en un teléfono.

| Medida | 360x740 | 1280x900 |
|---|---|---|
| «Pregunta 1 de 16» tras «Empezar», desde el borde superior del documento (Caso 4: ≤ 260) | **163 px** | 144 px |
| Desborde horizontal (`scrollWidth` / `clientWidth`) en inicio, pantalla inicial, pregunta, retroalimentación, escrita, resultado, art-1 y 404 | 360 / 360 en todas | 1280 / 1280 |
| Texto visible más pequeño | 16 px (metadatos y rótulos) | 16 px |
| Alto mínimo: opciones / botones / «Releer» / «Volver al inicio» / campo / tarjeta del inicio | 58 / 56 / 77 / 44 (138 de ancho) / 56 / 249 px | 58 / 56 / 50 / 44 / 56 / 181 px |
| Foco visible: tarjetas, «Volver al inicio», Empezar, «Releer», radios, Comprobar, «Incorrecto», Siguiente, campo y enlace de la 404 (`focus({ focusVisible: true })`) | Todos con `:focus-visible` y contorno sólido de 3 px `#2340d9`; en las tarjetas, sobre `a::after` | — |
| Foco tras «Empezar» con teclado / tras Comprobar | `H2` «Pregunta 1 de 16» / `H3` «Incorrecto» o «Correcto» | — |
| Solicitudes de red en todo el recorrido (V7) | Solo `http://localhost:3950` (y los `data:` de los íconos, que no salen a la red) | Ídem |
| Referencias a Google en el build | `grep -rl "fonts.googleapis\|fonts.gstatic" .next/static .next/server`: 0 | — |
| Fuentes servidas | 5 `woff2` en `.next/static/media`, 99 KB en total | — |
| Movimiento reducido (perfil con `ui.prefersReducedMotion=1`) | `matchMedia` verdadero; tesela actual, tesela de retroalimentación, mural, botón y opción con `animation-name: none` y `transition-duration: 0s`; el mural se ve (opacidad 1) | — |
| Nombre accesible de las opciones tras comprobar | «that Tu respuesta», «than Correcta», «then» | — |

### Contraste de cada par de colores real (V1)

**Pares de tokens.** Calculados con la fórmula WCAG 2.x por un script que lee
`src/app/globals.css`. Todos pasan.

| Par | Razón | Uso |
|---|---|---|
| ink / bg | 17.24 | Texto sobre el fondo |
| ink / surface | 18.26 | Texto en tarjetas, opciones y campo |
| muted / bg | 7.98 | Entrada del inicio, texto de la 404 |
| muted / surface | 8.45 | Instrucciones, opción atenuada, «de 16» |
| muted / en-bg | 6.87 | Inglés en ficha dentro de las instrucciones |
| link / bg | 8.19 | «Volver al inicio» |
| on-primary / primary | 7.48 | Botones, regla 4 del repaso |
| ink / en-bg | 14.84 | Inglés en ficha |
| on-primary / ok | 6.23 | Rótulo «Correcta», ícono ✓ |
| on-primary / bad | 6.32 | Rótulo «Tu respuesta» al fallar, ícono ✗ |
| ok / surface | 6.23 | Respuesta correcta en las filas |
| bad / surface | 6.32 | Respuesta del alumno en las filas |
| bad / bad-tint | 5.21 | Aviso de vacío; borde rojo contra su relleno |
| ink / ok-tint | 15.57 | Panel, opción y campo correctos; franja sin fallos |
| ink / bad-tint | 15.04 | Panel, opción y campo fallados |
| ink / sun, teal, tomato | 11.89, 5.78, 5.26 | Números del repaso |
| line / bg, line / surface | 17.24, 18.26 | Bordes de controles y teselas (mín. 3) |
| primary / surface, primary / bg | 7.48, 7.06 | Opción elegida, tesela actual (mín. 3) |
| ok / bg, bad / bg | 5.88, 5.97 | Teselas y bordes de estado (mín. 3) |
| ok / ok-tint | 5.31 | Borde verde contra su relleno (mín. 3) |
| focus / bg, surface, ok-tint, bad-tint | 7.06, 7.48, 6.38, 6.16 | Anillo de foco (mín. 3) |

**Pares de texto medidos en el DOM.** Color calculado de cada texto visible contra el
primer fondo opaco de sus ancestros, en las 8 pantallas y en los dos tamaños. Hay 14 pares
distintos; el más bajo es 6.23:1 (blanco sobre verde en «Correcta» y verde sobre blanco en
la respuesta correcta).

### Diferencias con la maqueta aprobada

- La tira de teselas sobre el título de la actividad se dibuja con gradientes, sin borde
  de tinta. Va en un pseudo-elemento del `h1`, porque la cabecera es marcado de la página
  y los tests de F1 fijan su estructura.
- En escritorio (desde 30 rem), el enunciado sube de 26 a 28 px y los botones se ajustan
  al texto (mínimo 14 rem).
- Se agregaron estados que la maqueta no dibujaba:
  - aviso de vacío con bordes rojos;
  - opción elegida antes de comprobar;
  - «Releer» abierto;
  - lectura de art-1;
  - resultado sin fallos;
  - 404;
  - modo de alto contraste del sistema: radios nativos e íconos en `CanvasText`.

### Riesgos

- **El build necesita red para descargar las fuentes.** Mitigación: CI y Vercel ya la
  tienen. Si molesta, `next/font/local` con los archivos OFL y su licencia en el repo.
- **`:has()` para el hover y la selección de opciones.** Firefox 121+, Chrome 105+ y
  Safari 15.4+. Sin soporte, la opción elegida no se pinta de cobalto, pero el punto del
  radio sigue indicando la selección.
- **Texto alternativo vacío en `content`** (números del repaso). Sin soporte, se lee el
  número, lo cual es inocuo. Lo confirma M1.
- **El color fuerte invade el texto en una feature futura.** Guardrail: las reglas de uso
  de «Identidad vigente» y el `grep` de hexadecimales del Caso 1.

### Correcciones tras el reporte de QA (H1, H2 y H3, 2026-11-29)

Pedidas por Jonattan; los procedimientos están en `05-qa-report.md`. Son cambios de CSS y
de documentación, sin cambios de marcado, así que ningún test cambia.

| # | Causa | Corrección | Verificación |
|---|---|---|---|
| H1 | En `forced-colors`, `.tile[data-state="ok"]::before` (especificidad 0,2,1) fijaba el ícono en blanco y le ganaba a `.tile::before` (0,1,1). El libro de «Releer» no estaba en la lista. Además, varios íconos usaban `currentColor` sin un color del sistema explícito; Firefox los resuelve, pero no es robusto | Cada ícono tiene en `forced-colors` su regla, con la misma especificidad que su regla base, `forced-color-adjust: none` y un color del sistema: `CanvasText`, `LinkText` en las flechas de enlace y `ButtonText` en la del botón. Afecta a `quiz.module.css`, `globals.css` (fichas), `ui.module.css` (botón), `page.module.css` del inicio (flecha) y de la actividad (viñeta) | Firefox con `browser.display.document_color_use=2` a 360 px. Color calculado del pseudo-elemento: antes, `rgb(255, 255, 255)` sobre `rgb(255, 255, 255)` en teselas y libro; después, `rgb(0, 0, 0)` sobre blanco en las teselas (acertada y fallada), el libro, el chevron, el rótulo, el `h3`, el aviso, la franja, las fichas y la flecha del botón; `rgb(0, 0, 238)` (`LinkText`) en «Volver al inicio». Capturas antes y después del mural de art-1 y de la pregunta 1 de art-2 |
| H2 | El `summary` era flex, así que «Releer el texto: » y el título en su `<span lang="en">` quedaban como dos ítems | El `summary` pasa a bloque, con el libro y el chevron posicionados en los márgenes; el título fluye en línea y conserva su `lang` | 360 px. art-1: el título empieza en la primera línea, tras «Releer el texto:», y sigue en la segunda (2 rectángulos; antes era una columna en x=155). art-2 queda igual (77 px). A 1280 px: una línea de 50 px, sin hueco. Abierto, el chevron gira |
| H4 (ronda 2) | La corrección de H1 fijó `LinkText` en la flecha de «Volver al inicio» y `LinkText`/`ButtonText` en la del botón. En un enlace visitado, el sistema pinta el texto con `VisitedText` y la flecha quedaba azul | Las dos flechas usan `currentColor` con `forced-color-adjust: none`. El pseudo-elemento hereda el color que el sistema le da al texto (`LinkText`, `VisitedText` o `ButtonText`) y lo sigue. Se quitó la regla `a.button::after`, que ya no hace falta. Las tarjetas del inicio no tienen el patrón: su flecha está en una tesela fuera del enlace, con `CanvasText` como su borde | Firefox, píxeles de las capturas (`getComputedStyle` no expone `:visited`). Con colores forzados, «Volver al inicio» y el enlace de la 404 dan flecha y texto `#0000EE` sin visitar y `#551A8B` visitados; antes, la flecha visitada era `#0000EE`. Sin colores forzados, las capturas de antes y después son idénticas píxel a píxel |
| H3 | `diseno-visual.md` decía 33 pares: son los usos de mi script, en el que 4 pares se repiten (texto y borde o ícono) | Ahora dice 29, los pares distintos de la tabla de arriba | — |
