# FEAT-004 — Evidencia de calidad funcional (Entrega 1, ronda 1)

> Lo llena `qa-engineer`, nunca el autor. Sin evidencia, no está done.

- HEAD verificado: `a0b0dde947b1be998ff90737ee8de8fb2b046fa0` (`a0b0dde`) · Fecha: 2026-11-29
- Rama: `feat/FEAT-004-material-didactico-arte`. Base de comparación: `main` @ `03f9867`
  (`origin/main` es `528b7c7`: solo README y un ADR; `git diff --stat 03f9867 528b7c7 -- src content scripts package.json package-lock.json` sale vacío).
- Commits de la entrega sobre `ebcf6ce`: `9a35d47` (E1.1), `b62db21` (E1.2), `cbe80e3` (E1.3), `a0b0dde` (E1.4).
- Autores: `software-engineer` (E1.1, E1.3), `learning-designer` (E1.2), `ui-designer` (E1.4). QA no escribió
  nada de lo verificado; el único archivo que QA escribió en el repo es este reporte.
- Entorno: Node v26.13.0, npm 11.20.0, Firefox 160.0 headless (WebDriver BiDi y Marionette), Linux (Fedora).
  No hay Chromium ni Chrome utilizables en la máquina (la caché de Playwright solo tiene `icudtl.dat`).
- Método: copia limpia de HEAD en el scratchpad (`git archive a0b0dde | tar -x`, 120 archivos = `git ls-tree -r`),
  con su propio `npm ci` y `next start` en el puerto 3974 (`<title>` comprobado antes de confiar en el 200). La
  base `03f9867` se midió en otra copia con los mismos `node_modules` (lockfile idéntico:
  `git diff --quiet 03f9867 a0b0dde -- package.json package-lock.json` sale con 0). Mutaciones solo en carpetas
  aparte. Tras el gate, `diff -r` de `src/`, `content/` y `scripts/` entre la copia y el repo sale vacío, y la copia no se modificó después. En el repo no
  se ejecutó npm ni next. Scripts propios, adaptados de los de QA de FEAT-003.

**Veredicto: verde en los casos de la Entrega 1 que el spec asigna a QA (1, 3, 4 y la parte de E1 de 16 y 17),
más V1-V8 en todas las pantallas. La Entrega 1 todavía no está terminada: faltan dos verificaciones manuales
de Jonattan y la decisión sobre los hallazgos de `07-review.md`.**

1. **Todo lo que QA puede verificar pasa.**
   - Gate con código de salida 0 en sus 8 pasos y 248 tests (piso: 224, medido en `03f9867`).
   - Los ítems de art-1 y art-2 son idénticos a `03f9867`.
   - En el diff de los tests (8 archivos, −172 +386 líneas) cada línea borrada cambia solo el literal o la API
     prevista en §1.8, y ningún archivo pierde tests ni `expect`.
   - El validador rechaza el español sin marcar y las marcas mal puestas, con archivo y campo (21 mutaciones), y
     deja pasar las citas permitidas.
   - Las dos actividades se completan solo con teclado en 6 configuraciones, con 149 de 149 destinos de foco
     visibles en cada recorrido completo.
2. **La regla del traductor resiste la simulación, pero no está probada en Chrome real.** Simulé el mecanismo
   conocido del traductor de Chrome (reemplazar cada nodo de texto por `<font>`) en un recorrido completo:
   - HEAD: 159 de 159 chequeos.
   - Dos mutantes de control fallan (texto viejo en el encabezado, y `NotFoundError` con la página en blanco), así
     que la simulación sí detecta esas fallas.
   - El contenido de aprendizaje nunca se traduce.
   - Que Chrome real se comporte igual sigue siendo hipótesis. Procedimiento manual al final (M1).
3. **Las comillas de la cita no llegan al lector de pantalla.** Lo verifiqué en el árbol de accesibilidad real de
   Firefox:
   - El texto expuesto es "In Spanish you say más grande que, …", sin `«»`, y cada cita lleva `language=es`.
   - En el control con la misma marca sin texto alternativo, Firefox sí expone `«` y `»`.
   - Que la voz cambie a español depende del lector: M2, de Jonattan.
4. **Un hallazgo menor y ninguno bloquea.** H1: la heurística no ve el español escrito con acentos descompuestos
   (Unicode NFD). Hay además cinco observaciones sin severidad (al final de «Hallazgos»).

## Resumen por caso

| Caso | Entrega | Estado | Evidencia (detalle abajo) |
|---|---|---|---|
| 1. La app está en inglés | 1 | **PASA** | `<html lang="en">` y `<title>` en inglés en inicio, actividades y 404 (servido y en el DOM). En 25 estados por recorrido, 0 nodos de texto visibles con caracteres o palabras del español fuera de un `lang="es"`. La superficie traducible completa (178 textos únicos) es inglés de interfaz o de explicación. Tests de `<html lang="en">`, `<title>` y descripción |
| 2. Nivel de instrucciones | 1 | No es de QA | `07-review.md` (ronda 1): aprobado, con H1-H4 recomendados antes del merge |
| 3. La migración no toca los ítems | 1 | **PASA** | `jq` sobre `items` sin retroalimentación: hash idéntico en las dos actividades. Las únicas hojas que cambian son título, instrucciones, objetivos, 52 retroalimentaciones y el resumen de art-2, más `supportText.lang` → `kind`. La lectura de art-1 y `estimatedMinutes` no cambian. El "mismo porqué" lo juzga el auditor; el control mecánico de QA no encontró cambios de sentido |
| 4. Marcado de idioma | 1 | **PASA**, con M2 pendiente | 0 `i[lang="en"]` ni `i[lang="es"]` sin `translate="no"` en todos los estados. Las 8 citas de las 5 retroalimentaciones que las llevan salen como `<i lang="es" translate="no">`, con comillas solo por CSS (`"«" / ""`). La forma se distingue en ficha amarilla en negrita y la cita en cursiva gris. El esquema rechaza el español sin marcar (tests y 21 mutaciones). Árbol de accesibilidad con `language=es` en cada cita. La pronunciación real con lector queda en M2 |
| 5-12 y 14 | 2 | Entrega 2 | Bloques, art-3, escritura, foco de bloques y duraciones: no existen en E1 |
| 13. V1-V8 | 2 (pedido ahora) | **PASA** en todas las pantallas de E1 | Ver «V1-V8 medidos». Lo que es de bloques (tarjetas, campo de escritura, lista) queda para E2 |
| 15. Original y repo limpio | 2 (adelantado) | **PASA** sobre los textos de E1 | 0 secuencias de 8 palabras en común entre el `pdftotext` del material y `content/`. `git ls-files materials/` sale vacío. Ninguna URL de Drive ni de video en el árbol |
| 16. Regresión cero | 1 y 2 | **PASA** (parte E1) | Gate 0 con 8 pasos; 248 ≥ 224; aserciones revisadas una por una; la actividad sin bloques se comporta como en FEAT-002 y FEAT-003 (mismos 149 destinos de foco, F1 a 143.6 y 162.9 px); `state.ts`, `answers.ts` y `answer-normalization.ts` con 0 líneas de diff |
| 17. Decisiones registradas | 1 y 2 | **PASA** (parte E1) | ADR-0010 «Aceptado (por Jonattan el 2026-11-29)», reemplaza el punto 2 de ADR-0004. `diseno-visual.md` describe el nuevo papel de la ficha y la cita en español (tabla «Marcas dentro de un texto» y pares medidos). Los componentes de bloque son de E2 |

## Verificaciones

| Verificación | Comando o método | Resultado |
|---|---|---|
| Gate completo (8 pasos) | En la copia: `npm ci` y `npm run gate` (dos veces; la segunda, tras mover la copia y borrar `.next`) | PASA. `npm ci`: 0, `found 0 vulnerabilities`. Gate: 0, y corre los pasos en orden: (1) `Dependencias: todas las de package.json están aprobadas…`; (2) `Guardrail ADR-0001: sin dependencias ni referencias a la API de Anthropic…`; (3) `Contenido válido: 2 archivo(s) de actividad revisado(s).`; (4) lint sin salida; (5) `✓ Types generated successfully`; (6) `Test Files 15 passed (15)`, `Tests 248 passed (248)`; (7) build con `○ /`, `○ /_not-found`, `● /actividades/art-1-museum-or-murals` y `● /actividades/art-2-comparatives-superlatives`; (8) `Guardrail ADR-0001 (build): sin referencias…` |
| Piso de tests | En la copia de `03f9867`: `npx vitest run` | `Tests 224 passed (224)`. HEAD: 248 (+24 netos), 0 `skip`, `only` ni `todo` |
| Caso 3: ítems intactos | `git show <rev>:content/<id>/activity.json \| jq -S '[.items[] \| del(.feedback) \| (if .options then .options \|= map(del(.feedback)) else . end)]' \| sha256sum` | PASA. art-1: `f60ad11a…` en base y HEAD; art-2: `79fc9d14…` en base y HEAD. Ids `q1`…`q8` y `q1`…`q16` en el mismo orden. `-S` ordena claves, no arreglos: un cambio de orden de ítems u opciones cambiaría el hash |
| Caso 3: qué cambió | Rutas de hojas con `jq paths(scalars)` y `join` de base contra HEAD | art-1: `title`, `instructions`, 2 `objectives[].description` y 24 `options[].feedback`. art-2: lo mismo, más 10 `items[].feedback`, 18 `options[].feedback`, `supportText.title` y 6 párrafos. Única clave renombrada: `supportText.lang` → `kind` (`en` → `reading`, `es` → `summary`). La lectura de art-1 es idéntica salvo esa clave. `estimatedMinutes` igual (9-11 y 11-13) |
| Caso 3: control mecánico del "porqué" | Script: formas marcadas con comillas invertidas en cada retroalimentación, de la versión en español a la de HEAD | De 52 retroalimentaciones, 44 conservan todas sus formas marcadas. En las otras 8 (art-1: q1 op. 0 y 2, q3 op. 2, q8 op. 0; art-2: q3 op. 1, q4 op. 0, q5 op. 1, q6 op. 2) leí las dos versiones: son reformulaciones (prosa en lugar de forma, o sin la glosa española) y explican el mismo porqué. El juicio vinculante es de `07-review.md` |
| Diff de los tests, una por una | `git diff 03f9867 a0b0dde -- '*.test.ts' '*.test.tsx'` (8 archivos, −172 +386), `--word-diff` y conteo de `it`/`expect` por archivo en las dos versiones | PASA. Ningún archivo baja en `it` ni en `expect` (por ejemplo, `QuizView.test.tsx`: 43 → 43 `it`, 120 → 122 `expect`; `activity.test.ts`: 56 → 66 y 81 → 99). Juicio abajo, en «Regresión» |
| Recorrido solo con teclado, 360x740 | Driver BiDi: Tab, Mayús+Tab, flechas, Espacio y Enter, sin ratón. Inicio, 404 y las dos actividades. Se eligen las opciones con cita «» para que aparezcan tras «Check» y en el repaso; el resto alterna fallos y aciertos | PASA: 279 de 279 chequeos y 149 de 149 destinos de foco con `:focus-visible`. Orden: «Back to all activities» → «Start» → `h2` «Question 1 of N» → `summary` → radio o campo → «Check» → `h3` «Correct»/«Incorrect» → «Next»/«See your score» → `h2` «Your score» → «Try again» → `h2` «Question 1 of N». Es el orden de FEAT-002 y FEAT-003. «You got 4 of 8 right.» (4 para repasar) y «You got 6 of 16 right.» (10 para repasar) |
| Partida sin fallos | El mismo driver, art-1 con todo bien | PASA: 99 de 99. «You got 8 of 8 right.», franja «You got all the questions right.», 0 preguntas para repasar, mural de 8 |
| Escritorio, 1280x900 | El mismo recorrido completo | PASA: 279 de 279; 149 de 149 focos; sin desborde (1280 = 1280) |
| Barras de desplazamiento clásicas | `ui.useOverlayScrollbars=0`, 348 px útiles | PASA: 279 de 279; sin desborde en ningún estado |
| Movimiento reducido | `ui.prefersReducedMotion=1` | PASA: `document.getAnimations().length` = 0 en los 25 estados. Control sin la preferencia: hasta 2 al comprobar, 8 en el resultado de art-1 y 16 en el de art-2 |
| Alto contraste (`forced-colors`) | `browser.display.document_color_use=2`, recorrido completo y sonda de marcas | PASA: 279 de 279; 149 de 149 focos (anillo mínimo 9.4:1). La forma lleva `border: 1px solid rgb(0, 0, 0)` (CanvasText), peso 700 y sin cursiva. La cita va en cursiva, con `"«" / ""` en CanvasText. Sin desborde |
| Consola | BiDi `log.entryAdded` en todos los recorridos | PASA: 0 entradas (salvo la variante de traducción temprana, ver «Traductor») |
| Transcripción y subtítulos | — | N/A: E1 no agrega audio ni video |

### Validador: heurística de español sin marcar y marcas (Caso 4)

Método: 21 carpetas `content/`, cada una con un solo cambio sobre las dos actividades reales, validadas con
`node scripts/validate-content.ts <carpeta>` desde la copia. El `content/` de la copia no se tocó.

| Mutación (campo) | Resultado | Mensaje (archivo → campo) |
|---|---|---|
| Español con `porque` en `items[0].options[0].feedback` (art-1) | Rechaza, exit 1 | `…/art-1-museum-or-murals/activity.json -> items[0].options[0].feedback: posible español sin marcar ("porque")…` |
| `después` en `instructions` (art-2) | Rechaza | `-> instructions: posible español sin marcar ("después")…` |
| `¿Museo` en `title` (art-1) | Rechaza | `-> title: posible español sin marcar ("¿Museo")…` |
| Cita «que» en `objectives[1].description` | Rechaza | `-> objectives[1].description: aquí no va español: las citas «…» solo van en retroalimentación, reglas, notas y resumen` |
| Cita en `supportText.title` (resumen) | Rechaza | `-> supportText.title: aquí no va español…` |
| `para` y `más` sin marcar en `supportText.paragraphs[0]` | Rechaza | `-> supportText.paragraphs[0]: posible español sin marcar ("para")…` |
| Cita sin cerrar, cita dentro de una forma, `»` suelto (feedback) | Rechaza (3) | `comilla angular sin cerrar, vacía o mezclada con comillas invertidas: cita el español así: «más grande que»` |
| «» en la lectura, el enunciado, la opción y la clave | Rechaza (4) | `este campo no lleva comillas angulares (« »)`, con su campo (`supportText.paragraphs[0]`, `items[0].prompt`, `items[0].options[1].text`, `items[6].answerKey[0]`) |
| Comilla invertida en la lectura | Rechaza | `el texto en inglés no lleva comillas invertidas (`)` |
| `que` en minúscula en feedback | Rechaza | `posible español sin marcar ("que")…` |
| Cita bien cerrada en un párrafo del resumen | **Pasa** (permitida) | — |
| `café` como forma en las instrucciones | **Pasa** (permitida) | — |
| Español sin tildes ni palabras de la lista; `Porque` con mayúscula inicial; `más` en una opción (contenido) | Pasa | Límites declarados en `02-design.md` §1.3 («no es un detector de idioma»; «solo en minúscula»; el contenido no lleva heurística). No son hallazgo |
| **La misma frase en NFD** (`gramática` con acento descompuesto, U+0061 U+0301) | **Pasa** | Con la frase en NFC: `-> items[6].feedback: posible español sin marcar ("gramática")`. Ver H1 |

### Traductor del navegador (§1.9 y N4)

| Verificación | Método | Resultado |
|---|---|---|
| Nada del contenido es traducible | En cada estado: todo nodo de texto sin ancestro `translate="no"`, y el contenido de aprendizaje (enunciados, opciones, pistas, claves, lectura) buscado en esa superficie | PASA. 178 textos traducibles únicos en el recorrido: solo encabezados, botones, rótulos, instrucciones, objetivos y prosa de retroalimentación y del resumen. Antes de responder, lo traducible es «Question k of N», «Read the text again:», «Check», los avisos de vacío, la cabecera y la prosa del resumen (sus formas siguen protegidas). 0 atributos traducibles (`title`, `alt`, `placeholder`, `aria-label`). Coincidencias del buscador de contenido sin protección: el `h1` repite el título de la lectura (O1); el nodo de prosa «to» del resumen (en «Change the `y` to `i`») coincide con la opción «to»; y una retroalimentación tras «Check» repite el texto de una opción. Ninguna revela una respuesta antes de responder |
| Recorrido completo con un traductor simulado | `fake-translator.js`, inyectado tras la carga. Reemplaza cada nodo de texto traducible por `<font style="vertical-align: inherit;"><font …>ES·texto</font></font>` (el mecanismo descrito en facebook/react#11538). Respeta `translate="no"` y `notranslate`, ignora los nodos solo con espacios y traduce lo nuevo con un `MutationObserver`. **No es Chrome** | PASA: 159 de 159. En las 24 preguntas: encabezado «ES·Question k of N» sin texto viejo y con foco, «ES·Correct»/«ES·Incorrect» correcto, un solo botón «ES·Next»/«ES·See your score», rótulos traducidos sin duplicar y opciones intactas. También «ES·You got X of N right.», «ES·Try again» → «ES·Question 1 of N», citas y respuestas del repaso sin traducir, 0 errores de JS y 0 contenido protegido alterado |
| ¿La simulación detecta fallas? | Dos mutantes de control, compilados aparte (puertos 3975 y 3976, ya detenidos). A: encabezado `Question {k} of {N}` en varios nodos y sin `key`. B: `{state.current ? <b>* </b> : null}` antes del nodo de texto suelto del `summary` | Sí. A: 26 fallas, el encabezado queda en «ES·Question ES·1ES· of ES·8» de la pregunta 1 a la 8. B: 86 fallas, `NotFoundError: Node.insertBefore: Child to insert before is not a child of this node` en el primer «Check», y la actividad queda vacía |
| Traducción antes de la hidratación | La misma simulación en `DOMContentLoaded` (preload de BiDi), como con «Traducir siempre del inglés» | Las 133 verificaciones funcionales pasan, pero React registra 2 veces `Minified React error #418` (el texto hidratado no coincide) y vuelve a pintar en el cliente. Ver O3 |
| Textos más largos (el español real ocupa más) | La simulación con +40 % de texto por nodo, a 360 px, en inicio, 404, art-2 (inicio, releer, fallada, acertada, escrita fallada y resultado) | PASA: `scrollWidth` = 360 y 0 elementos fuera del viewport en los 8 estados |

### Lector de pantalla: comillas y lengua de la cita (Caso 4)

Método: Marionette en contexto `chrome` (`MOZ_REMOTE_ALLOW_SYSTEM_ACCESS=1`, solo para el Firefox de prueba con un
perfil desechable). Se usa `nsIAccessibilityService` sobre el documento de la pestaña: `getText` del párrafo, atributo
de texto `language` por tramo e hijos del árbol. Estado: art-2 q1 con «that» comprobada y art-1 q6 acertada.

| Qué | Resultado |
|---|---|
| Estilo computado | `::before` = `"«" / ""` y `::after` = `"»" / ""` en las 3 citas: Firefox aplica la segunda declaración, la del texto alternativo |
| Texto expuesto (art-2 q1, op. «that») | `"In Spanish you say más grande que, but here que is not that. After a comparative like bigger, use than."`: sin `«` ni `»` |
| Idioma por tramo | `es` en «más grande que» y en «que»; el resto hereda `en`. Hojas: `text leaf "más grande que" lang=es`, `text leaf "that" lang=en`, `text leaf "than" lang=en`… |
| art-1 q6 | `"… In Spanish, pintura can mean both, …"`, con `pintura` en `lang=es` y sin comillas |
| Control (misma marca con `content: "\ab"` sin texto alternativo, en la misma página) | `"Control: you say «más grande que» here."`, con `statictext "«"` y `statictext "»"`. Prueba que el método ve las comillas cuando no se silencian |

### V1-V8 medidos

Método: `pagelib.js` inyectado en cada estado (25 por recorrido: inicio, 404, pantalla inicial, pregunta, vacío en
opción múltiple y en escrita, elegida, «Read the text again» abierto, comprobada mal y bien, cada pregunta con cita,
escrita, resultado). Compone colores contra los fondos de sus ancestros y aplica la fórmula WCAG 2.x. No usé las
cifras del diseñador.

| # | Resultado | Evidencia |
|---|---|---|
| V1 texto | **PASA** | El par más bajo de todo el recorrido es 5.21 (aviso «Choose an answer first.», `#b32e18` sobre `#fce4de`), como en FEAT-003. Marcas, medidas en el DOM: forma en tinta sobre la ficha, 14.84 (también la de 16 px dentro de las instrucciones, que antes iba en gris con 6.87); cita en gris sobre el panel «Incorrect», 6.96 (q1, q4, q5 y q6 de art-2); sobre el panel «Correct», 7.21 (art-1 q6); sobre blanco en el repaso, 8.45. Las comillas `::before` y `::after` dan las mismas razones. Coinciden con la tabla «Pares de las marcas» del estándar |
| V1 no textual | **PASA** | Sin pares nuevos. Lo que el script marca bajo 3:1 es lo ya aceptado en FEAT-003: el relleno blanco de la tesela pendiente (1.06), delimitado por su borde de tinta (17.24), y las teselas de color decorativas del resumen (sol 1.54), con borde de tinta y número en texto. En `forced-colors`, los rellenos bajos son colores del sistema (`ButtonFace` sobre `Canvas`) |
| V2 | **PASA** | Forma frente a cita: negrita en ficha frente a cursiva gris entre comillas; en `forced-colors`, borde frente a cursiva. Rótulos «Your answer» y «Correct answer» en texto con ícono dentro del `label`; `h3` «Correct»/«Incorrect»; tachado y cuadrado frente a círculo, como en FEAT-003 |
| V3 | **PASA** | 149 de 149 pasos de foco por recorrido con `:focus-visible`, contorno sólido de 3 px, entre 6.16 y 7.48:1 (9.4 en `forced-colors`) |
| V4 | **PASA** | A 360 px: «Back to all activities» 180.2 x 44, botones 324 x 56, opciones 324 x 58, «Read the text again» 320 x 76.7, campo 324 x 56, tarjetas del inicio 323 x 249.1. A 1280 px: botón mínimo 224 x 56 y «Read the text again» 600 x 50.4 |
| V5 | **PASA** | `scrollWidth` = `clientWidth` y 0 elementos fuera del viewport en los 25 estados a 360, 348 (barras clásicas) y 1280 px, también con la traducción simulada un 40 % más larga. Texto mínimo de 16 px. «Question 1 of N» a 143.6 px (art-1) y 162.9 px (art-2) del borde superior, igual que en FEAT-003 |
| V6 | **PASA** | 0 animaciones con la preferencia en los 25 estados (control: hasta 16) |
| V7 | **PASA** | BiDi `network.beforeRequestSent`: 108 solicitudes en el recorrido de 360 px, solo de `http://127.0.0.1:3974` y de `data:`. Durante el juego, 5, todas íconos `data:` |
| V8 | **PASA** | `git ls-tree -r a0b0dde`: 0 imágenes, fuentes o medios y sin `public/`. 0 hexadecimales fuera de `:root` en `src/**/*.css`. E1.4 solo cambia CSS en `globals.css` (reglas de `i[lang="en"]` e `i[lang="es"]` y el borde en `forced-colors`); en los demás CSS solo cambian comentarios |

### Regresión

| Verificación | Comando o método | Resultado |
|---|---|---|
| Lógica que no debía cambiar | `git diff 03f9867 a0b0dde -- <ruta>` | 0 líneas en `state.ts`, `answers.ts` y `answer-normalization.ts`. `QuizEngine.tsx` solo cambia comentarios. `package.json`, `package-lock.json`, `approved-dependencies.json` y `eslint.config.mjs` sin cambios |
| Tests de la app (`activities.test.ts`, `[id]/page.test.tsx`, `not-found.test.tsx`, `page.test.tsx`) | `--word-diff` línea por línea | Solo cambia el literal (Empezar → Start, Volver al inicio → Back to all activities, `lang="es"` → `lang="en"`, etc.). Los negativos se conservan traducidos (`not.toContain("will appear here")`, `not.toMatch(/could not be found/i)` sigue). Entradas que el esquema nuevo rechaza: `Fixture: gramática` → `grammar` y las `instructions` sintéticas, como prevé §1.8. Se suman 1 test y 4 aserciones (`title` y descripción del sitio, entrada del inicio y texto de la 404) |
| `QuizView.test.tsx` | `--word-diff` (160 líneas) | Todas las líneas borradas son cambios de literal. El hueco pasa de `class="…" lang="es">\(espacio en blanco\)` a `class="…">\(blank\)`: §1.4 lo pide, y la regex nueva además exige que no haya `lang`. El test del repaso en español pasa a `kind: "summary"`, conserva su aserción y suma 2 (cita `lang="es"` y título traducible) |
| `inline-text.test.ts` e `InlineText.test.tsx` | Diff completo | Cambio de API previsto (`hasBalancedMarks` → `checkInlineMarks`, `parseInlineEnglish` → `parseInlineText`). Los mismos casos se prueban con entradas en inglés y en los dos modos. El caso «sin marcas» cambia de entrada porque `«»` ahora es marca (§1.8). Se suman los casos de citas y de la heurística |
| `activity.test.ts` | Diff completo | Las tres aserciones de FEAT-002 sobre comillas invertidas siguen, con entradas en inglés. `supportText.lang` → `kind` cambia campo y mensaje (contrato nuevo). El test del ejemplo del contrato valida ahora `json entrega-1` de FEAT-004 (§1.8). Se suman 10 tests: 9 del Caso 4 y el rechazo de la forma de FEAT-002 (`lang` sin `kind`) |
| Fixtures y datos sintéticos | `git diff --word-diff` | 7 fixtures: solo títulos e instrucciones con tilde, ahora en inglés. `testing.ts` (2): `instructions` y `lang` → `kind`. `validate-content.test.ts` sin cambios |
| Nombres de test | Lista JSON de `vitest` en base y HEAD | 35 nombres cambian (son renombres: «Empezar» → «Start», «en español» → «en inglés»…) y hay 59 nuevos: neto +24, sin pérdidas por archivo |
| Comportamiento de FEAT-002 y FEAT-003 con textos en inglés | Recorridos | Mismo orden de foco, F1 en la misma posición, rótulos D2 dentro del `label`, teselas y mural sin cambios. Vacío, doble envío y «Try again» como antes (ver «Casos borde») |

## Casos borde probados

- **Mayúsculas, espacios y puntuación** en la respuesta escrita: `"  EASIEST ."` (q10) y `"  FURTHER ."` (q16, la
  segunda clave aceptada) cuentan como correctas. También `"more  colorful"` con doble espacio interno (q12).
- **Vacío**: «Check» sin elegir da «Choose an answer first.», con `aria-invalid` en el grupo, el aviso en los 3
  radios y el foco en el primero. En la escrita, «Write your answer first.» y el foco en el campo. `"  .  "` no
  comprueba.
- **Doble envío**: Enter repetido sobre el `h3` en las 14 de opción múltiple, y volver al campo de una escrita ya
  comprobada y escribir: sin efecto (el valor no cambia y sigue un solo `h3`).
- **Recarga a mitad de partida** (tras «Try again» y con una opción elegida): vuelve a la pantalla inicial.
- **360 px** (y 348 con barras clásicas) en los 25 estados de las dos actividades, en el inicio y en la 404. También
  con la traducción simulada más larga.
- **Campo de respuesta**: etiqueta «Your answer», `lang="en"`, `spellcheck=false`, `autocomplete="off"`,
  `autocorrect="off"` y `autocapitalize="none"`.
- **Apóstrofo tipográfico**: no aplica. Ninguna clave de art-2 lleva apóstrofo y `answer-normalization.ts` no
  cambió (0 líneas).
- **Traductor**: recorrido completo con la traducción simulada, la traducción antes de la hidratación y textos un
  40 % más largos.
- **Unicode NFD** en la heurística: ver H1.

## Hallazgos

| Severidad | Hallazgo | Pasos para reproducir |
|---|---|---|
| Menor | **H1. La heurística de español sin marcar no detecta acentos descompuestos (NFD).** `SPANISH_CHARACTER` (`src/content-schema/inline-text.ts`) solo busca caracteres precompuestos. Un texto pegado desde un PDF o desde macOS con `a` + U+0301 se ve igual y pasa el gate. El contenido actual está en NFC (0 caracteres combinantes en los dos JSON): el hueco es latente, y la heurística es una red, no el juez (§1.3). Síntoma: falso negativo del validador. Causa: no se normaliza el texto antes de revisarlo. Corrección sugerida, a decidir por `software-engineer`: normalizar a NFC antes de la heurística (o rechazar texto no NFC) y agregar un test | 1. En una copia, poner en `content/art-2-comparatives-superlatives/activity.json`, `items[6].feedback`, el texto `unicodedata.normalize("NFD", "Use `than` after a comparative. Esto es gramática.")`. 2. `node scripts/validate-content.ts <carpeta>` → `Contenido válido` (exit 0). 3. El mismo texto en NFC → `items[6].feedback: posible español sin marcar ("gramática")` (exit 1) |

Observaciones sin severidad (no son defectos de E1; se registran para decidir):

- **O1. El título de art-1 repite el título de la lectura y es traducible.** `title` es interfaz (ADR-0010), así que
  el traductor puede cambiar «Reading: Museum or Murals?» en el `h1` y en el `<title>`. La tarjeta de la lectura
  sigue protegida. No revela ninguna respuesta.
- **O2. Con las comillas silenciadas, el límite de la cita solo se oye por el cambio de voz.** Si el lector no
  cambia de idioma, «but here que is not that» se oye sin marca. Es la decisión de `ui-designer` (estándar, «Marcas
  dentro de un texto»). Lo confirma M2.
- **O3. Si el traductor actúa antes de la hidratación, React registra el error #418.** Pasa 2 veces (una por
  actividad) y React vuelve a pintar en el cliente. Funcionalmente, 133 de 133 verificaciones pasan. En Chrome real,
  la traducción es asíncrona y suele llegar después; es hipótesis. M1 incluye el caso.
- **O4 (preexistente, para la Entrega 2).** Las retroalimentaciones de q1-q6 de art-2 citan como forma claves de
  ítems posteriores (`bigger` de q9, `more colorful` de q12 y `better` de q14), igual que en `03f9867`. E1 solo suma
  `bigger` en q1 op. 0, palabra que ya está en el enunciado de q1. El resumen mejoró: pasó de contener 9 claves de
  O3 a solo las 3 irregulares (excepción de R2). R2 rige tarjetas y resumen, que son de E2.
- **O5. `07-review.md` (ronda 1) recomienda aplicar H1-H4 antes del merge.** Si se aplican, este reporte vale para
  `a0b0dde` y no para el contenido nuevo. Basta repetir el gate, el `jq` del Caso 3 y el validador sobre el nuevo
  HEAD.

## No verificado

- **Chrome real con «Traducir a español» (§1.9, N4).** No hay Chrome ni Chromium utilizable en la máquina, y la
  simulación reproduce el mecanismo documentado, no el traductor. Procedimiento M1 abajo.
- **Pronunciación real con lector de pantalla (Caso 4).** El árbol de accesibilidad expone `language=es` en cada
  cita y no expone las comillas. Que la voz cambie depende del lector y de su configuración. Procedimiento M2 abajo.
- **Teclado virtual del móvil sobre el campo (V5).** Firefox headless no lo emula. El campo de escritura de E2 es el
  caso que pide el spec.
- **Caso 2 y el "mismo porqué" del Caso 3**: son de `07-review.md`.

### M1. Traductor de Chrome (Jonattan, unos 10 minutos)

1. Chrome de escritorio con el idioma en español. Abrir el despliegue de vista previa del PR, o en local
   `npm run build && npm start` y `http://localhost:3000/actividades/art-2-comparatives-superlatives`. Abrir la
   consola (F12) antes de traducir.
2. Clic derecho → «Traducir al español» (o aceptar la barra «¿Traducir esta página?»).
3. Comprobar que no se traducen el enunciado, las opciones, las fichas amarillas, las citas en cursiva ni la lectura
   de art-1. Los botones y los encabezados sí.
4. Jugar la actividad entera: «Check» sin elegir una vez, una fallada y una acertada en opción múltiple, y escritas
   bien y mal. Luego el resultado, «Try again» y dos preguntas más.
5. En cada paso: el número de «Pregunta k de N» avanza (no se queda en 1); el título «Correcto»/«Incorrecto»
   corresponde a la respuesta; en la última pregunta el botón cambia; no hay textos duplicados; la página no queda
   en blanco; la consola no muestra `NotFoundError` (`insertBefore`/`removeChild`).
6. Repetir con «Traducir siempre del inglés» activado y recargando: anotar si aparece el error #418 o #425 y si
   algo se ve mal.
7. Si algo falla: el plan B de §1.9 (`translate="no"` en controles y encabezados que cambian) lo decide Jonattan.

### M2. Lector de pantalla y cita en español (Jonattan, unos 5 minutos)

1. Orca con Firefox en Fedora (o NVDA con Firefox o Chrome en Windows, o VoiceOver con Safari en iOS), con el cambio
   automático de idioma activado.
2. art-2: «Start», elegir «that» en la pregunta 1 y «Check». Leer el párrafo de la retroalimentación con las
   flechas.
3. Esperado: «más grande que» y «que» con voz española; el resto en inglés; las comillas angulares no se anuncian.
   Repetir en art-1 pregunta 6 (elegir «painting»): «pintura» en español.
4. Si las comillas sí se oyen, o el cambio de voz no basta para entender dónde empieza y termina la cita, es O2:
   lo decide Jonattan con `ui-designer`.
