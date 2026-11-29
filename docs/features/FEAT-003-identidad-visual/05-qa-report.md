# FEAT-003 — Evidencia de calidad funcional

> Lo llena `qa-engineer`, nunca el autor. Sin evidencia, no está done.

- HEAD verificado: `8effc4895776b8bd377332890ca85415ea4f1598` (`8effc48`) · Fecha: 2026-11-29
- Rama: `feat/FEAT-003-identidad-visual`. Base de comparación: `main` @ `e70c564` (FEAT-002).
- Commits de la feature: `aaf8367` (harness), `9075288` (maquetas y spec), `bd0834b` y `682bb74`
  (aprobaciones), `e029542` (H5), `a4b0aa6` (F1 y D2), `56d1d2a` (capa visual) y `8effc48` (citas
  con «»).
- Mientras se verificaba, la rama avanzó a `9999375` con tres commits: `5c71438` (ronda 2 de
  `07-review.md`, de `language-auditor`), `12b71e7` (agente `game-designer` y ADR-0005) y
  `9999375` (plan). Ninguno toca código ni contenido:
  `git diff --quiet 8effc48 9999375 -- src content scripts package.json package-lock.json eslint.config.mjs`
  sale con 0, y `git diff --stat` solo muestra documentación y harness. Por eso todo lo que
  sigue vale también para `9999375`.
- Autores: F1 y D2 de `software-engineer`, capa visual de `ui-designer` y contenido de
  `learning-designer`. QA no escribió nada de lo verificado.
- Entorno: Node v26.13.0, npm 11.20.0, Firefox 160.0 headless con WebDriver BiDi, Linux (Fedora).
- Método: todo se ejecutó en una copia limpia de HEAD en el scratchpad de la sesión
  (`git archive 8effc48 | tar -x`: 108 archivos, igual que `git ls-tree -r 8effc48`), con su
  propio `npm ci` y `next start` en un puerto propio (3961). Las mutaciones se hicieron solo en
  esa copia y se revirtieron; al final, `diff -r` de `src/`, `content/` y `scripts/` entre la
  copia y el repo sale vacío. En el repo no se ejecutó npm ni next. El servidor de Jonattan
  (puerto 3000) no se tocó. El único archivo que QA escribió en el repo es este reporte.

**Veredicto: verde en los Casos 1 a 10, que el spec asigna a QA. FEAT-003 todavía no está
terminada.**

1. **Todo lo que QA puede verificar pasa.** Gate con código de salida 0 y 224 tests. V1 a V8
   medidos en la página real a 360x740 y a 1280x900. Las dos actividades se recorrieron
   completas solo con teclado: 148 de 148 destinos de foco coinciden con FEAT-002, con
   `:focus-visible` en todos los pasos. Las 14 mutaciones fueron detectadas. En el contenido
   solo cambiaron comillas en campos en español, y los Casos 10 a 12 de FEAT-002 siguen
   vigentes.
2. **Hay tres hallazgos menores y ninguno bloquea.** H1: en modo de alto contraste se pierden
   los íconos de las teselas. H2: en art-1 a 360 px, «Releer el texto» se parte en dos columnas.
   H3: `diseno-visual.md` anuncia 33 pares de contraste, pero la tabla tiene 29.
3. **Queda una pregunta para Jonattan.** El Caso 9 prevé que cambien solo las dos aserciones de
   D2, pero también cambió la de `-er`. QA la juzga equivalente y más estricta, pero la
   aceptación es de Jonattan.
4. **Lo que falta no es de QA.** M1 y M2 (Casos 11 y 12) las hace Jonattan; el procedimiento
   completo está al final. El Caso 13 depende del paso 9 de M1 y de la decisión sobre los
   sufijos.

## Resumen por caso

| Caso | Estado | Evidencia (detalle en las secciones siguientes) |
|---|---|---|
| 1. Tokens | **Verificado** | `grep` de hexadecimales: 18 líneas, todas entre las líneas 8 y 29 de `globals.css`, dentro de `:root` (líneas 6-75). Ningún `rgb()`, `hsl()` ni color con nombre en los CSS, y ningún hexadecimal en `.tsx`. `layout.tsx` carga Bricolage Grotesque y Figtree con `next/font/google` y pone la clase en `<body>`. `ui.button` lo usan el motor y la 404; `ui.card`, el motor y la página de actividad |
| 2. V1-V8 | **Verificado**, con H1 en `forced-colors` | Detalle en «V1-V8 medidos». Resumen: hay 23 pares de texto distintos y ninguno queda bajo el mínimo (el más bajo es 5.21:1); los controles y estados quedan entre 5.21 y 18.26:1; el foco es visible en 148 de 148 pasos, con el anillo más bajo en 6.16:1; los objetivos táctiles miden 44 px o más; no hay desborde a 360 px, tampoco con barras de desplazamiento clásicas (348 px útiles); el texto mínimo es de 16 px; con movimiento reducido hay 0 animaciones; solo hay solicitudes al mismo origen y a `data:`; todos los recursos gráficos son propios o OFL |
| 3. Jerarquía inicial | **Verificado** | A 360x740, «Objetivos» empieza a 302 px en art-1 y a 338 px en art-2, dentro del primer viewport, con el título, las tres fichas y el encabezado. Objetivos, instrucciones y repaso van en tarjetas. El repaso de art-2 usa `content: counter(rule) / ""`; la lectura de art-1 (`lang="en"`) da `content: none`. Alto del documento: 2114 y 2271 px (límite declarado: no se acorta). Los tests de la fase inicial no cambiaron (ver «Regresión») |
| 4. F1 | **Verificado** | Tras «Empezar», «Pregunta 1 de N» está a **143.6 px** (art-1) y **162.9 px** (art-2) del borde superior del documento a 360x740, y a 143.6 px a 1280x900 (el límite es 260). Hay un `h1` y «Volver al inicio», y no hay metadatos, objetivos ni instrucciones. El foco va al `h2` «Pregunta 1 de N». 8 tests nuevos (7 en `QuizView.test.tsx`, 4 de ellos en un bucle por fase, y 1 en `actividades/[id]/page.test.tsx`); 3 mutaciones de F1 detectadas |
| 5. D2 | **Verificado** | En los 14 ítems de opción múltiple, la opción comprobada lleva «Tu respuesta» con ✗ y tinte rojo, la correcta lleva «Correcta» con ✓ y tinte verde, y si coinciden lleva los dos rótulos. Ningún `label` contiene «(». Los nombres accesibles leídos del DOM son «On a street art tour Tu respuesta», «To the art museum downtown Correcta» y «Nothing Tu respuesta Correcta». La opción atenuada tiene un contraste de 8.45:1 (22 px). 3 mutaciones de D2 detectadas |
| 6. Progreso | **Verificado** | Hay una tesela por ítem, dentro de un contenedor `aria-hidden`. La acertada es un cuadrado (radio de 4 px) con ✓ y la fallada un círculo (50 %) con ✗. «Pregunta k de N» se mantiene. `git diff e70c564 8effc48 -- src/engines/quiz/state.ts`: 0 líneas |
| 7. Retroalimentación y resultado | **Verificado** | El `h3` «Correcto» o «Incorrecto» lleva un ícono en una tesela de 48 px. «Tu respuesta» va tachada (`line-through`) en rojo y «Respuesta correcta», en verde. El mural y el número grande van `aria-hidden`, y `<p>Acertaste X de N.</p>` se mantiene. Cada pregunta para repasar va en su tarjeta. «Repetir actividad» vuelve a «Pregunta 1 de N» con todo vacío |
| 8. El inglés manda | **Verificado** | A 360 px, enunciado de 26 px, opciones de 22 px y campo de 22 px, en Bricolage Grotesque (a 1280 px, el enunciado mide 28 px). Explicaciones de 17 px e instrucciones de 16 px, en Figtree. El inglés dentro del español va en una ficha amarilla y conserva `lang="en" translate="no"`: 0 elementos `<i lang="en">` sin `translate="no"` en las dos actividades |
| 9. Regresión cero | **Verificado**, con una pregunta abierta para Jonattan | Gate con código 0 en los 8 pasos. 224 tests, más que los 195 exigidos. `eslint.config.mjs`, `src/content-schema/`, `scripts/`, `state.ts`, `package.json` y `package-lock.json`: 0 líneas de diff. En los tests solo se borraron 3 líneas: las 2 de D2 y la de `-er` (ver «Regresión»). Mismos destinos de foco que en FEAT-002 |
| 10. Identidad codificada | **Verificado**, con H3 | «Identidad vigente» de `diseno-visual.md` lista los tokens con nombre, valor y uso; la tipografía y la escala; el espaciado, los radios y las sombras; los componentes y sus estados; los contrastes más bajos y el enlace a la tabla completa; las reglas de uso del color y el movimiento. Recalculé los 29 pares de la tabla de `02-design.md` y los 29 coinciden. H3: el estándar dice que son 33 |
| 11. M1 | **No verificado: lo hace Jonattan** | Procedimiento actualizado al final |
| 12. M2 | **No verificado: lo hace Jonattan** | Procedimiento actualizado al final |
| 13. H5 | **Verificado en parte** | La búsqueda devuelve `-er` ×9, `-r` ×2, `-st` ×1, `in` ×5, `of` ×1 y `to` ×3, y ninguna letra suelta (lectura de `07-review.md`). En el HTML servido hay 0 «» dentro de `<i lang="en">`. `07-review.md` aprueba los dos cambios de contenido (blobs `d5bf7b2…` y `52540d9…`, iguales a HEAD). Faltan el paso 9 de M1 y la decisión sobre los sufijos |

## Verificaciones

| Verificación | Comando o método | Resultado |
|---|---|---|
| Gate completo (8 pasos) | En la copia: `npm ci` y `npm run gate` | PASA. `npm ci` sale con 0 y `found 0 vulnerabilities`. El gate sale con 0 y corre los pasos en orden: (1) `Dependencias: todas las de package.json están aprobadas en scripts/approved-dependencies.json.`; (2) `Guardrail ADR-0001: sin dependencias ni referencias a la API de Anthropic en package.json, el código del repo ni public/.`; (3) `Contenido válido: 2 archivo(s) de actividad revisado(s).`; (4) lint sin salida; (5) `✓ Types generated successfully`; (6) `Test Files 15 passed (15)`, `Tests 224 passed (224)`; (7) build con `○ /`, `○ /_not-found`, `● /actividades/art-1-museum-or-murals` y `● /actividades/art-2-comparatives-superlatives`, sin advertencias; (8) `Guardrail ADR-0001 (build): sin referencias a la API de Anthropic en .next/server, .next/static, public, out (los que existen).` |
| Fuentes en el build (V7 y riesgo de peso) | `grep -rl "fonts.googleapis\|fonts.gstatic" .next/static .next/server`; `ls .next/static/media`; `url()` del CSS | PASA. 0 archivos con referencias a Google. 5 `woff2` en `.next/static/media`, 99 040 bytes en total, servidas como `url(../media/…)`. El resto de los `url()` son `data:image/svg+xml`. Las URLs absolutas del bundle son espacios de nombres (w3.org), documentación de errores de Next y React y la licencia de core-js; ninguna se pide |
| Recorrido completo solo con teclado, 360x740 | Driver BiDi en una ventana con foco: Tab, Mayús+Tab, flechas, Espacio y Enter, sin ratón, en las dos actividades. art-1: fallo en las impares y acierto en las pares. art-2: lo mismo, con aciertos escritos en MAYÚSCULAS, con espacios y con punto en q10 y q16 | PASA: 254 de 254 chequeos. 148 destinos de foco esperados: «Volver al inicio» → «Empezar» → `h2` «Pregunta 1 de N» → `summary` → radio o campo → «Comprobar» → `h3` «Correcto» o «Incorrecto» → «Siguiente» o «Ver resultado» → `h2` «Resultado» → «Repetir actividad» → `h2` «Pregunta 1 de N». Es el orden de FEAT-002. «Acertaste 4 de 8.» con 4 preguntas para repasar y «Acertaste 8 de 16.» con 8 |
| Partida sin fallos | El mismo driver, art-1 con todo bien | PASA: 96 de 96. «Acertaste 8 de 8.», franja «Acertaste todas las preguntas.» (15.57:1, borde de 5.88:1 e ícono de 5.31:1), 0 preguntas para repasar y un mural de 8 teselas `ok` |
| Escritorio, 1280x900 | El mismo recorrido completo | PASA: 254 de 254, `scrollWidth` 1280 = `clientWidth`, texto mínimo de 16 px y F1 a 143.6 px. El botón se ajusta al texto (224 x 56 px) |
| Inicio y 404 | Script BiDi: Tab, Enter, clic y hover | PASA. El foco de cada tarjeta se dibuja sobre `a::after`, rodea la tarjeta (sólido de 3 px y 7.06:1) y coincide con `:focus-visible`. Un clic en una zona sin texto (`elementFromPoint` = `A`) y Enter abren `/actividades/art-1-museum-or-murals`. En la 404: un `h1` «Página no encontrada», el enlace a `/` con aspecto de botón (324 x 56 px), foco de 7.06:1 y `title` «Página no encontrada». Sin desborde a 360 ni a 1280 px |
| Consola | BiDi `log.entryAdded` en todos los recorridos y escenarios | PASA: 0 entradas. El falso positivo de FEAT-002 no aparece porque el perfil arranca en `about:blank` |
| Transcripción y subtítulos | — | N/A: FEAT-003 no agrega audio ni video y el esquema no cambió |

### V1-V8 medidos

Método: `pagelib.js`, un script propio que se inyecta en la página. Por cada nodo de texto
visible (también el texto de `::before`, como los números del repaso), toma el color calculado
y lo compone contra los `background-color` de sus ancestros hasta llegar a un fondo opaco.
Aplica la fórmula WCAG 2.x, con el mínimo de 3:1 para texto grande (24 px o más, o 18.66 px en
negrita). Para lo no textual mide cada borde contra el fondo exterior, cada relleno de estado y
cada ícono o forma de un pseudo-elemento contra el fondo que tiene debajo. Se midió en 19
estados por recorrido: inicio, pantalla inicial, pregunta, aviso de vacío en opción múltiple y
en escrita, opción elegida sin comprobar, «Releer» abierto, comprobada mal y bien, escrita
mal, resultado con fallos y sin fallos, y 404. No usé las cifras del diseñador.

| # | Resultado | Evidencia |
|---|---|---|
| V1 texto | **PASA** | Hay 23 pares distintos (color, fondo, mínimo) y ninguno queda bajo el mínimo. No hay gradientes bajo el texto ni opacidades menores que 1. De menor a mayor: 5.21 (`#b32e18` sobre `#fce4de`, aviso de vacío); 5.26, 5.78 y 11.89 (tinta sobre tomate, turquesa y sol, números del repaso); 6.23 (blanco sobre verde, «Correcta», y verde sobre blanco, respuesta correcta en la fila); 6.32 (blanco sobre rojo, «Tu respuesta» fallada, y rojo sobre blanco, tu respuesta tachada); 6.87 (gris sobre ficha amarilla, inglés en las instrucciones); 7.48 (blanco sobre cobalto, botones y regla 4); 7.98 (gris sobre lienzo, entrada del inicio); 8.19 (enlace sobre lienzo); 8.45 (gris sobre blanco, instrucciones y opción atenuada); 14.84 (tinta sobre ficha amarilla); 15.04 y 15.57 (tinta sobre los tintes rojo y verde); 17.24 y 18.26 (tinta sobre lienzo y sobre blanco). Coinciden con la tabla de `02-design.md` |
| V1 no textual | **PASA** | 60 pares distintos de controles y estados. El más bajo es 5.21: radio, rótulo e ícono rojos sobre el tinte rojo, y la tesela de «Incorrecto». Siguen 5.31 (lo mismo en verde), 5.88 y 5.97 (bordes verde y rojo de las opciones, del campo y del aviso, y teselas, sobre el lienzo), 6.23 y 6.32 (íconos blancos sobre verde y rojo), 7.06 (cobalto de la opción elegida y contorno de la tesela actual), 7.98 (borde de la opción atenuada) y 17.24 y 18.26 (bordes de tinta). La tesela pendiente es blanca, pero se delimita por su borde de tinta (17.24). Los cuadrados de color de los números del repaso (sol 1.54, turquesa 3.16 y tomate 3.47 contra blanco) son decorativos, tienen borde de tinta y el número va en texto de 5.26 a 11.89:1 |
| V2 | **PASA** | Correcta: rótulo «Correcta» en texto, ícono ✓, `h3` «Correcto» y cuadrado. Incorrecta: «Tu respuesta» con ✗, `h3` «Incorrecto», tachado y círculo. Elegida antes de comprobar: punto de tinta del radio además del borde cobalto. Deshabilitada: radios `disabled`, campo `readOnly` y el botón «Comprobar» desaparece. Aviso de vacío: texto e ícono de alerta. En el progreso, la acertada es un cuadrado con ✓ y la fallada un círculo con ✗. En `forced-colors` y sin `:has()` se mantiene la distinción por texto, forma y radio (ver H1 sobre los íconos de las teselas) |
| V3 | **PASA** | 148 de 148 pasos de foco coinciden con `:focus-visible` y tienen contorno sólido de 3 px `#2340d9`. Contraste del anillo según el fondo: 7.06 sobre el lienzo (enlace, botones, `h2` y campo), 7.48 sobre blanco (radio y `summary`) y 6.38 y 6.16 sobre los tintes verde y rojo (`h3`). Tarjetas del inicio: 7.06, sobre `a::after`. En `forced-colors`, el anillo pasa a color del sistema (9.4:1) |
| V4 | **PASA** | Alto mínimo a 360 px: opciones de 58 px (324 de ancho), botones de 56 px, «Releer» de 76.7 px, campo de 56 px, «Volver al inicio» de 44 px (138 de ancho), tarjetas del inicio de 249 px y enlace de la 404 de 56 px. A 1280 px: «Releer» de 50.4 px y el resto igual |
| V5 | **PASA** | `scrollWidth` = `clientWidth` = 360 y 0 elementos fuera del viewport en los 19 estados de cada actividad, en el inicio y en la 404. Con barras de desplazamiento clásicas (`ui.useOverlayScrollbars=0`, 348 px útiles): 348/348, también sin desborde. Texto visible mínimo de 16 px: metadatos, rótulos e instrucciones. No hay `position: fixed`, `sticky` ni `100vh` en `src/` (0 coincidencias) |
| V6 | **PASA** | Perfil con `ui.prefersReducedMotion=1` (`matchMedia` verdadero): `document.getAnimations().length` = 0 en los 19 estados de las dos actividades. Tesela actual y tesela del `h3` con `animation-name: none`. Opción, botón y flecha de la tarjeta con `transition-duration: 0s`. El mural se ve: 8 teselas con opacidad 1 y `transform: none`. Control sin la preferencia: 2 animaciones al comprobar (`tile-flip` y `tile-turn`), 1 al abrir «Releer» y hasta 16 en el resultado |
| V7 | **PASA** | BiDi `network.beforeRequestSent` en todos los recorridos (77 solicitudes en el de 360 px). Orígenes: `http://127.0.0.1:3961` y `data:` (origen `null`, no sale a la red). Durante el juego hubo 6 solicitudes: 5 íconos `data:` y 1 `woff2` del mismo origen (Bricolage 700 se carga al usarse por primera vez). 0 solicitudes a `fonts.googleapis.com`, `fonts.gstatic.com` o cualquier otro origen. `/favicon.ico` da 404 en el mismo origen, como en FEAT-002 |
| V8 | **PASA**, con un límite | El árbol no tiene imágenes (`git ls-files` de png, jpg, gif, webp, avif, ico, svg y fuentes: 0) ni carpeta `public/`. El mosaico es un SVG que genera `Mosaic.tsx` con formas geométricas y colores de los tokens. Los íconos son trazos SVG propios en `data:` dentro de `:root`. `src/` no tiene `<img>` ni `url()` externos. Las fuentes las descarga `next/font` en el build y se sirven desde el propio sitio. En la tabla `name` de los `woff2`, descomprimida con `zlib.brotliDecompressSync`: Bricolage trae «Copyright 2022 The Bricolage Grotesque Project Authors» y `https://scripts.sil.org/OFL`; Figtree trae «Copyright 2022 The Figtree Project Authors», pero el subconjunto servido no incluye el campo de licencia. Que Figtree sea OFL se apoya en `layout.tsx` y en `01-spec.md`, no en el archivo |

### Regresión

| Verificación | Comando o método | Resultado |
|---|---|---|
| Archivos que no debían cambiar | `git diff e70c564 8effc48 -- <ruta> \| wc -l` | PASA: 0 líneas en `src/engines/quiz/state.ts`, `src/content-schema/`, `scripts/`, `eslint.config.mjs`, `package.json` y `package-lock.json`. Tampoco cambian `answers.ts`, `PromptText.tsx`, `SupportText.tsx` ni `answer-normalization.ts`. En `QuizEngine.tsx` solo se agregan las props `header` e `intro`; las referencias y el efecto del foco son los mismos |
| Diff de todos los tests | `git diff e70c564 8effc48 -- '*.test.ts' '*.test.tsx'`: 5 archivos, +303 −3. Lista completa de líneas borradas (`git diff -U0 \| grep '^-'`) | PASA, con una pregunta abierta. Las únicas 3 líneas borradas son de `QuizView.test.tsx`: `> (tu respuesta)</span>`, `> (respuesta correcta)</span>` y la de `-er`. Ningún fixture ni otra aserción cambió (no hay más líneas borradas). Juicio abajo |
| Las dos aserciones de D2 (hoy en las líneas 170-171; el comentario nuevo de `-er` las corrió una línea) | Lectura y búsqueda de colisiones en el HTML | **Equivalentes.** `">Tu respuesta</span>"` y `">Correcta</span>"` solo coinciden con los rótulos: «Tu respuesta:» de la retroalimentación lleva dos puntos, la etiqueta del campo cierra con `</label>` y «Respuesta correcta:» va en minúscula. Igual que antes, afirman la presencia del rótulo en un `span`. Los 4 tests nuevos de D2 agregan lo que antes no se comprobaba: que el rótulo va dentro de su `label`, que el texto accesible queda separado («Fixture wrong Tu respuesta»), los dos rótulos al acertar, ningún «(» y ningún rótulo antes de comprobar. **Más fuerte en conjunto** |
| La aserción de `-er` | Lectura y mutaciones | **Equivalente y más estricta.** La regex nueva fija el párrafo completo: el mismo texto, los mismos `lang="en" translate="no"` y `older` sin clase. Además exige la clase en `-er`. Con la clase en todos los fragmentos, fallan 7 tests (la aserción vieja no lo habría detectado); sin la clase, fallan 2. No se relaja nada del marcado de idioma. **Pregunta para Jonattan:** la letra del Caso 9 solo prevé las dos líneas de D2, así que aceptar este cambio te corresponde a ti (`02-design.md` lo declara y justifica, pero la aprobación registrada en `01-spec.md` no lo menciona) |
| `vi.mock("next/font/google")` en `src/app/page.test.tsx` | Lectura y mutación | PASA. El doble solo devuelve clases fijas, y la aserción vieja `^<html lang="es">` sigue igual. Si las fuentes se mueven a `<html>`, fallan 2 tests |
| Mutaciones | 14 cambios en la copia, cada uno contra la suite completa (`npx vitest run`), y vuelta atrás | PASA: 14 de 14 detectadas. D2: sin el espacio antes del rótulo, 2 fallan; el rótulo vuelve a «(tu respuesta)», 4; sin rótulos tras comprobar, 3. F1: el bloque inicial en todas las fases, 5; la cabecera solo en la fase inicial, 5; el `h2` de la pregunta con clase, 3. Sufijo: la clase en todos los fragmentos, 7; sin la clase, 2. Teselas sin `aria-hidden`, 2; mural sin `aria-hidden`, 1; filas `yours` y `right` invertidas, 1; franja sin fallos vacía, 2; fuentes en `<html>`, 2; mosaico de la 404 sin `aria-hidden`, 2 |
| Teclado a 360 px y foco | Ver «Verificaciones» | PASA: las dos actividades completas, 148 de 148 destinos y los mismos que en FEAT-002 |
| «Pregunta 1 de 16» tras «Empezar» | `getBoundingClientRect().top + scrollY` del `h2` | PASA: 162.9 px (art-2) y 143.6 px (art-1), con `scrollY` 0 y el foco en el `h2` |

### Contenido (`e029542` y `8effc48`)

| Verificación | Comando o método | Resultado |
|---|---|---|
| Solo cambian las comillas, solo en español | Script propio sobre el JSON interpretado, de `e70c564` a `8effc48`. Compara la estructura y los valores que no son texto, y en cada campo cambiado aplica al valor anterior `` `x` `` → «x» (letra suelta) y `"…"` → «…» | PASA. Estructura y valores no textuales idénticos (121 hojas en art-1 y 168 en art-2). Cambian 15 campos (1 en art-1 y 14 en art-2), todos en español: 12 `feedback` y `supportText.paragraphs[1]` y `[2]` de art-2, cuyo repaso es `lang: "es"`. Las 15 diferencias se explican exactamente por las dos sustituciones. Ningún enunciado, opción, clave, pista, objetivo ni lectura en inglés cambió. Las comillas rectas en inglés de art-1 (q4 `"realistic"` y q5 `"mural"`) siguen igual |
| Recuento de «» | `grep -o` por actividad | art-2: 26 pares (14 letras y 12 citas, entre ellas la preposición «a» de q5). art-1: 1 par («pintura»). Son los 13 pares de citas de H1 de `07-review.md` y las 14 letras de H5. Coincide con la ronda 2 de `07-review.md` (`5c71438`): mismas rutas (121 y 168), 7 campos en `8effc48` y mismos blobs |
| Caso 10 de FEAT-002 | `node` sobre `content/*/activity.json` | PASA. art-1: A2, `individual-game`, O1 5 y O2 3. art-2: A2, `individual-game`, O4 6 (opción múltiple) y O3 10 (escritos): `older`, `tallest`, `bigger`, `easiest`, `nicer`, `more colorful`, `most famous`, `better`, `worst` y `farther\|further`, igual que en FEAT-002 ronda 3 |
| Caso 11 de FEAT-002 | `grep` de grafías británicas (`colour`, `favour`, `centre`, `theatre`, `grey`, `-ise`, `travelled`, `programme`, `pavement`, `whilst` y otras) | PASA: 0 coincidencias. `far` sigue aceptando `farther` y `further` |
| Caso 12 de FEAT-002: originalidad | `pdftotext` (simple y `-layout`) de los dos PDF de `materials/private/FEAT-002/` hacia el scratchpad; n-gramas con NFKC, minúsculas, apóstrofos unificados y sin puntuación, campo por campo y con todo junto (243 campos, 2523 palabras; material de 1023 palabras) | PASA: 0 secuencias compartidas de 8, 7, 6 ni 5 palabras. Control positivo: 8 palabras del material, inyectadas en mayúsculas y con puntuación, se detectan (1, 2, 3 y 4) |
| Caso 12 de FEAT-002: repo limpio | 8 patrones identificables extraídos del material (correos, URLs y números) y 4 etiquetas de dominio, buscados sin imprimirlos en `git grep 8effc48`, en `git log --all -p -S` (41 commits), en los mensajes y en `.next/`; `git ls-files materials/`; `git check-ignore -v` | PASA. 0 coincidencias de los 12, salvo una etiqueta que sí aparece: es la editorial del texto original de art-1, citada en la nota de derechos de `docs/features/FEAT-002-arte-y-expresion-creativa/01-spec.md:173` desde `562befb`. No es la organización del taller y FEAT-003 no la introduce. Control positivo: el nombre de archivo del material aparece en 2 commits (los conocidos de FEAT-002). `git ls-files materials/` sale vacío; `.gitignore:23:materials/private/` ignora los dos PDF |
| Marcado en la página | `curl` del HTML servido de art-2 | PASA: `<html lang="es">`; 0 «» dentro de `<i lang="en">`; las letras van como texto plano; los 7 sufijos con guion (`-er`, `-r`, `-st`) llevan `lang="en" translate="no"` y la clase sin corte |

## Casos borde probados

| Caso borde | Método | Resultado |
|---|---|---|
| Mayúsculas, espacios y punto | Teclado: `  EASIEST .` (q10) y `  FARTHER .` (q16) | Las dos se aceptan («Correcto»). La normalización no cambió: `answers.ts` y `answer-normalization.ts` tienen 0 líneas de diff |
| Apóstrofo tipográfico | — | No se repitió, porque la normalización y su test no cambiaron (diff vacío). Lo verificó FEAT-002 en las rondas 1 a 3 |
| Respuesta vacía | Teclado: «Comprobar» sin elegir; Enter con el campo vacío; `  .  ` + Enter | Opción múltiple: «Elige una opción antes de comprobar.», `aria-invalid="true"` en el `radiogroup`, el aviso en 3 de 3 radios y el foco en el primero; los bordes de las opciones pasan a rojo (5.97:1) y el aviso tiene 5.21:1 con ícono. Escrita: «Escribe tu respuesta antes de comprobar.», `aria-invalid` y `aria-describedby` hacia el enunciado y el aviso, y el foco en el campo. `  .  `: mismo aviso y sin `h3` |
| Opción elegida sin comprobar | Teclado, medición y captura | Borde y sombra cobalto (7.06:1), punto de tinta en el radio y texto de 18.26:1 |
| «Releer» abierto | Mayús+Tab hasta el `summary` con una opción elegida, Enter, medir y cerrar | `open` verdadero y la opción elegida se conserva. Contrastes del repaso dentro (números, fichas) iguales a la tabla. Al cerrarlo, Tab vuelve al radio y la opción sigue marcada |
| Doble envío | Enter sobre el `h3` en los 24 ítems; en los 10 escritos, Mayús+Tab al campo y «zz» + Enter | Un solo `h3` con el mismo resultado; el campo queda `readOnly` y su valor no cambia (10 de 10) |
| Recarga a mitad de partida | BiDi `browsingContext.reload` | Vuelve a la pantalla inicial (`data-phase="intro"`, con «Empezar») en las dos actividades. Es lo aceptado desde FEAT-002 |
| Resultado sin fallos | art-1 con todo bien | Ver «Partida sin fallos» |
| Hover | Puntero BiDi | Opción: sube 1 px (`translate(-1px, -1px)`), sombra de 4 px y el mismo color de texto y de fondo. Tarjeta del inicio: título subrayado y flecha 3 px a la derecha. «Volver al inicio»: subrayado. Botón: sin cambio de color. Ningún hover cambia un par de colores |
| `forced-colors` | Perfil con `browser.display.document_color_use=2` (`matchMedia('(forced-colors: active)')` verdadero) y capturas | Radios nativos (`appearance: auto`) y selección visible. Rótulos con texto e ícono ✓ o ✗ en `CanvasText`. `h3` con ícono, aviso con ícono, franja sin fallos con ✓, tachado de «Tu respuesta» y foco de color del sistema. **Se pierden los íconos de las teselas** (y el libro de «Releer»): H1 |
| Navegador sin `:has()` | El pref `layout.css.has-selector.enabled=false` no lo desactiva en Firefox 160 (`CSS.supports('selector(:has(a))')` sigue verdadero), así que lo emulé borrando en vivo las reglas con `:has(`, como hace un navegador sin soporte: 2 reglas borradas (`quiz.module.css:368` y `:393`) y 0 restantes | Lo que avisó el diseñador se confirma. La opción elegida no se pinta de cobalto: borde y sombra de tinta, igual que las demás. El radio muestra el punto de tinta (`background` `#151515` con anillo blanco de 4 px). El hover ya no levanta la opción. Los estados comprobados no cambian (rojo, verde y atenuado por `data-outcome`). Un clic en la etiqueta, lejos del radio, selecciona |
| 360 px con barra clásica | Recorrido completo con `ui.useOverlayScrollbars=0` | 348/348 en los estados con barra; sin desborde |
| Rótulos largos a 360 px | Capturas de art-2 q2 (opción de tres líneas con dos rótulos) | Los dos rótulos bajan a su línea, sin partirse (`white-space: nowrap`) y sin desborde |

## Hallazgos

| # | Severidad | Hallazgo | Pasos para reproducir y evidencia |
|---|---|---|---|
| H1 | Menor | **En modo de alto contraste (`forced-colors`), las teselas pierden su ícono ✓ o ✗, y la acertada se ve igual que la pendiente.** Esto contradice `02-design.md:267` («íconos en `CanvasText`») y `diseno-visual.md:130`. Causa raíz, verificada: `src/engines/quiz/quiz.module.css:267-273` (`.tile[data-state="ok"]::before, .tile[data-state="bad"]::before`, especificidad 0,2,1) fija `background-color: var(--color-on-primary)`, y gana a la regla de alto contraste `.tile::before` de `:858` (0,1,1), que solo aporta `forced-color-adjust: none`. Resultado: ícono blanco, sin ajuste, sobre una tesela que el sistema pinta de `Canvas` (blanco). El ícono del libro de «Releer» (`.details > summary::before`, `:206`) tampoco está en la lista y desaparece. Impacto: las teselas son decorativas (`aria-hidden`) y lo que muestran también está en texto («Pregunta k de N», «Correcto» o «Incorrecto», «Acertaste X de N.»). La acertada y la fallada se siguen distinguiendo por la forma (cuadrado o círculo), así que V2 se cumple. Lo que se pierde es la diferencia visual entre acertada y pendiente, y el ✓ y el ✗ | Firefox con «Colores» → «Usar los colores de la página: Nunca» (`browser.display.document_color_use=2`) o contraste alto de Windows. En art-1, responder q1 bien: la tesela actual queda como un cuadrado vacío. Terminar: el mural de 8 aciertos son 8 cuadrados vacíos. Medido: `getComputedStyle(tesela, '::before').backgroundColor` = `rgb(255, 255, 255)`, con `forcedColorAdjust` `none` y el fondo de la tesela `rgb(255, 255, 255)`. Prueba de la causa, solo en el navegador: al agregar `@media (forced-colors: active) { span[data-state][data-state]::before { background-color: CanvasText } }`, el ícono pasa a `rgb(0, 0, 0)`. Capturas: `st-forced-resultado.png` y `nohas-forced-comprobada.png` (scratchpad). Lo corrige `ui-designer`; QA no lo toca |
| H2 | Menor | **En art-1 a 360 px, «Releer el texto: Museum or Murals?» se parte en dos columnas** («Releer el / texto:» a la izquierda y «Museum or / Murals?» a la derecha). Causa: `quiz.module.css:190-193` pone `display: flex` y `gap` en el `summary`, y `SupportText.tsx:9` envuelve el título en inglés en un `<span lang="en">`. El texto «Releer el texto: » y el título quedan como dos ítems flex. En art-2 no pasa, porque su título en español es texto suelto. A 1280 px queda en una línea, con un hueco de 12 px. No cambia el nombre accesible ni el foco (7.48:1) | art-1 a 360x740 → «Empezar». Captura: `m360-art-1-museum-or-murals-q1-mal.png` (scratchpad). El alto del `summary` es de 76.7 px |
| H3 | Menor (documentación) | **`docs/standards/diseno-visual.md:79-80` dice que la tabla completa de contrastes tiene 33 pares, pero la de `02-design.md` (líneas 224-246) tiene 29.** Los 29 son correctos: un script propio que lee `globals.css` da los 29 valores iguales | Contar las filas de la tabla «Pares de tokens» de `02-design.md`, sumando los pares de las filas compuestas (por ejemplo, «focus / bg, surface, ok-tint, bad-tint» son 4): 29 |

Ningún hallazgo incumple V1-V8 ni impide completar una actividad. Los tres son de pulido según
`diseno-visual.md`, «Severidades». Si se corrigen ahora o se registran en el backlog lo decide
Jonattan.

**Pregunta abierta (la decide Jonattan, no QA):** el cambio de la aserción de `-er` en
`QuizView.test.tsx` (ver «Regresión»). QA lo juzga equivalente y más estricto, pero la letra
del Caso 9 no lo prevé.

**Nota de método, sin hallazgo.** El primer recorrido marcó que el foco no era visible y que
Enter no activaba «Empezar». No era la app: la ventana inicial de Firefox headless no tenía el
foco del sistema (`document.hasFocus()` falso), y Firefox ignora así `:focus-visible` y la
activación por teclado (un clic de puntero sí funcionaba, y React estaba hidratado). Con una
ventana creada por BiDi (`browsingContext.create`), `hasFocus` es verdadero, y todos los
resultados de este reporte salen de esa configuración. El recorrido defectuoso se descartó.

## No verificado

### M1 y M2: los hace Jonattan en paralelo sobre esta misma versión

No hay lector de pantalla ni móvil real en este entorno. QA no las da por buenas. Hay que
correrlas sobre `8effc48` o cualquier commit posterior hasta `9999375` (mismo código y contenido). Este procedimiento reúne la
ronda 3 de FEAT-002 y los Casos 11 y 12 de este spec.

**M1. Lector de pantalla (Caso 11; además, H4 de FEAT-002 y el paso 9 para D4 y el Caso 13).**

1. En un clon del HEAD: `npm ci && npm run build && npx next start -p 3941` (cualquier puerto
   libre).
2. Probar al menos una combinación: NVDA con Firefox o Chrome (Windows), VoiceOver con Safari
   (macOS o iOS) o TalkBack con Chrome (Android).
3. **Inicio.** Con Tab, cada tarjeta se anuncia como un enlace con solo su título («Lectura:
   ¿museo o murales?, enlace»). **Esperado:** el mosaico y la flecha no se leen. Con el cursor
   de lectura, los metadatos se leen como una lista («Nivel A2», «9 a 11 minutos», «8
   preguntas»), sin nombrar íconos.
4. **Pantalla inicial de art-2** (`/actividades/art-2-comparatives-superlatives`), con el cursor
   de lectura. **Esperado (b):** la tira de teselas sobre el título no se lee, y en el repaso
   **no se leen los números 1 a 6** de las reglas. Si el navegador no admite el texto
   alternativo vacío de `content`, se oirá el número: anotarlo; es inocuo según `01-spec.md`.
5. Tab hasta «Empezar» y Enter. **Esperado (c):** «Pregunta 1 de 16, encabezado», sin mover
   nada. **Esperado (b):** con flecha arriba desde ahí se oye el título de la actividad
   (encabezado de nivel 1) y «Volver al inicio», sin las teselas de progreso en medio.
6. Tab al `summary` («Releer el texto: Repaso: cómo comparar en inglés», contraído). Tab al
   grupo de opciones. **Esperado:** se anuncia como grupo de botones de opción, con el
   enunciado como nombre, en voz inglesa, y «(espacio en blanco)» en voz española.
7. Tab a «Comprobar» sin elegir y Enter. **Esperado:** el foco va al primer radio y se oye su
   texto, «no marcado, 1 de 3» o equivalente, y «Elige una opción antes de comprobar.»,
   **una sola vez**. Deseable: «no válido» para el grupo; si falta pero se lee el aviso, PASA
   con nota. Desde «Comprobar», Mayús+Tab sin elegir: también se lee el aviso. Al elegir con
   las flechas, el aviso deja de leerse.
8. Elegir una opción incorrecta y comprobar. **Esperado:** «Incorrecto, encabezado» sin mover
   nada. **(a) D2:** al recorrer las opciones (ya deshabilitadas) con el cursor de lectura,
   cada una dice su rótulo **una sola vez** y como parte de la opción: «that, Tu respuesta» y
   «than, Correcta». No se lee el ícono ✓ ni el ✗ («marca de verificación», «signo de
   multiplicación» o similar). En el panel: «Tu respuesta: …», su explicación, «Respuesta
   correcta: …» y la explicación de la correcta, con las palabras en ficha amarilla en voz
   inglesa. Anotar si se dice «tachado» en la respuesta del alumno (es opcional).
9. En otra pregunta, acertar. **Esperado (a):** la opción dice «Tu respuesta, Correcta», cada
   rótulo una vez.
10. Pregunta 7 (escrita): Enter con el campo vacío. **Esperado:** «Tu respuesta, editar, no
    válido», el enunciado y «Escribe tu respuesta antes de comprobar.».
11. **Paso 9 de la ronda 3 de FEAT-002, actualizado (H5, D4 y Caso 13).** En el repaso («Releer
    el texto», reglas 2 y 3) y en la retroalimentación de q2 (opción correcta), q9, q10, q11, q12
    y q13, escuchar y **registrar**:
    - las letras entre «», que ahora son texto en español y deben sonar con voz española como
      letras: «w», «e», «g», «u», «i» e «y»;
    - en particular, «la «y» cambia por «i»» (repaso, regla 3, y q10): si la «y» se lee como
      la conjunción, «la i cambia por i» (hipótesis 1 de `07-review.md`), o como la letra («ye»
      o «i griega»). Antes la voz inglesa decía «why»;
    - cómo se leen las «» en las 27 citas (14 letras y 13 palabras o frases, por ejemplo q1
      «más grande que» y «que», q3 «bueno», «mejor» y «la mejor pintora», q4 «el mural más
      colorido de la ciudad», q5 «prefiero los murales a las pinturas», «a» y «que», q6 «me
      gustan más los murales que las pinturas», y art-1 q6 «pintura»): en silencio, como pausa
      o como «abre comillas» y «cierra comillas». Probar con el nivel de puntuación
      predeterminado y con «todo» (hipótesis 2 de `07-review.md`);
    - los sufijos `-er`, `-r` y `-st` en voz inglesa: si el guion se lee como «minus», «dash» o
      «guion», o no se lee. Esto decide D4 para los sufijos y cierra el Caso 13. Ahora llevan una
      clase de no corte, que no debería cambiar cómo se leen.
12. «Ver resultado». **Esperado:** «Resultado, encabezado» y después «Acertaste X de 16.».
    **(b):** con flecha abajo desde «Resultado», lo siguiente es «Acertaste X de 16.», sin las
    teselas del mural ni el número grande («8», «de 16»). Después viene «Para repasar», con una
    tarjeta por pregunta.
13. 404 (`/actividades/no-existe`): **esperado:** «Página no encontrada» y el enlace «Volver al
    inicio», sin el mosaico.
14. **Criterio de PASA:** los pasos 5, 7, 8, 10 y 12 se anuncian sin buscar con el cursor de
    lectura, y se cumplen (a), (b) y (c). Si falla un anuncio, el plan B de FEAT-002 es una
    región `role="status"`. Lo que se registre en el paso 11 pasa a `learning-designer` y a
    Jonattan para D4.

**M2. Móvil real (Caso 12).**

1. `npx next start -H 0.0.0.0 -p 3941` y abrir `http://<IP-de-la-máquina>:3941` desde un
   Android con Chrome y un iPhone con Safari en la misma red, en vertical (360 a 414 px).
2. **Inicio.** Tocar la tarjeta fuera del título (sobre el mosaico o el espacio en blanco).
   **Esperado:** abre la actividad. Sin scroll horizontal.
3. art-2 → «Empezar». **Esperado:** «Pregunta 1 de 16» queda arriba sin desplazarse. Al
   desplazarse, la cabecera compacta se va con la página (no es fija) y no tapa nada.
4. Pregunta 7: tocar el campo. **Esperado:** el campo y el enunciado quedan visibles sobre el
   teclado mientras se escribe; iOS no hace zoom (la letra del campo mide 22 px); no hay
   autocorrección, mayúscula automática ni sugerencias.
5. Tecla de acción del teclado («Listo» o «Ir»). **Esperado:** comprueba, y «Correcto» o
   «Incorrecto» queda visible o a un desplazamiento.
6. Con texto escrito y sin comprobar, tocar «Releer el texto», desplazarse y cerrarlo.
   **Esperado:** el texto sigue en el campo. En art-1, mirar cómo se ve ese `summary` (H2).
7. Opciones y botones: tocarlos con el pulgar. **Esperado:** se aciertan sin esfuerzo (58 y
   56 px de alto), y el botón se hunde al pulsarlo. Anotar si una opción queda «levantada»
   después del toque: es el hover pegado de los navegadores táctiles; no se probó aquí.
8. Girar a horizontal y volver. **Esperado:** sin scroll horizontal en ninguna de las dos
   orientaciones y sin perder la respuesta.
9. Si el teclado tapa el campo: `viewport.interactiveWidget = "resizes-content"`, el riesgo ya
   previsto en FEAT-002.

### Otros límites de esta verificación

- **Navegador:** solo Firefox 160 headless, con viewport emulado y sin pantalla táctil. Chrome y
  Safari no se probaron (M3 de FEAT-002, opcional).
- **`forced-colors`:** se emuló con el pref de colores de Firefox, no con el contraste alto de
  Windows. **Sin `:has()`:** se emuló borrando las 2 reglas que lo usan, porque el pref de Firefox
  160 no lo desactiva. Un navegador viejo real no se probó.
- **Licencia de Figtree:** no viene embebida en el subconjunto servido (ver V8).
- **Red:** observada con WebDriver BiDi, no con las DevTools de Chrome.
- **Material ajeno:** como en FEAT-002, la tabla en imagen de la pág. 3 no se comparó, por falta
  de OCR.
- **Fuera del alcance de QA:** la calidad lingüística de las comillas, que dictamina
  `07-review.md` (aprobado en `5c71438`, sin hallazgos abiertos), y el gusto visual, que aprueba
  Jonattan (aprobado el 2026-11-29, `682bb74`).

### Lo que queda para Jonattan

1. M1 (Caso 11), con el paso 11 registrado para D4.
2. M2 (Caso 12).
3. D4, sufijos: decidir con la evidencia de M1 para cerrar el Caso 13.
4. Aceptar o no el cambio de la aserción de `-er` (Caso 9).
5. H1, H2 y H3: corregir ahora o registrar en el backlog.
6. Si todo pasa: PR y declarar done.

Artefactos (scratchpad de la sesión, fuera del repo): logs del gate y de los recorridos, los
scripts BiDi (`bidi.mjs`, `pagelib.js`, `walk.mjs`, `states.mjs`, `nohas.mjs`), las mutaciones y
las capturas a 360 y a 1280 px.
