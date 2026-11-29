# FEAT-004 — Evidencia de calidad funcional (Entrega 1, rondas 1 y 2)

> Lo llena `qa-engineer`, nunca el autor. Sin evidencia, no está done.

> **Estado vigente: «Ronda 2», al final** (código de `0f08278`; la rama está en `0b617a5`, que solo cambia
> `01-spec.md` y `07-review.md`): verde en lo que verifica QA, con un hallazgo menor nuevo (H2, legibilidad de la explicación
> traducida). M1 queda automatizada con el traductor real; M2 la dio por cubierta Jonattan.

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

## Ronda 2 (correcciones de la ronda 1; M1 automatizada con el traductor real)

- HEAD verificado: `0f082789215d7fad6f11f7d4a5b1e90b09d2cdb3` (`0f08278`) · Fecha: 2026-11-29
- Durante la ronda la rama avanzó dos veces, solo en documentos:
  - `64970ec` agrega a `01-spec.md` las decisiones de Jonattan sobre M1 y M2 (1 archivo, +5). El gate también pasa
    sobre `64970ec` (copia aparte: código 0, `Tests 250 passed (250)`).
  - `0b617a5` agrega las rondas 2 y 2b de `07-review.md`. Ningún paso del gate lee ese archivo (los tests solo leen
    `02-design.md`).
  - `git diff --quiet 0f08278 0b617a5 -- src content scripts package.json package-lock.json eslint.config.mjs next.config.ts tsconfig.json`
    sale con 0, así que lo verificado vale también para `0b617a5`. QA no editó ninguno de los dos documentos.
- Cambio verificado (`git diff --stat 2dee1c7 0f08278`): 16 archivos, +90 −44.
  - 11 hojas de `content/`: art-1 q7; art-2 `instructions`, q3 (3 opciones), q5 (2), q6, q14, q15, el título del
    resumen y su párrafo 3.
  - Textos fijos en los dos `ui-text.ts`.
  - La heurística normaliza a NFC (`inline-text.ts`, 1 línea de código).
  - 2 tests nuevos y literales de 3 archivos de test.
  - Comentarios en `Progress.tsx`, `PromptText.tsx`, `QuizEngine.tsx` y `quiz.module.css`.
  - `02-design.md` y `diseno-visual.md`.
- Método:
  - Copia limpia nueva (`git archive 0f08278`: 122 archivos, igual que `git ls-tree`), con su propio `npm ci` y
    `next start` en `127.0.0.1:3984`. Antes de confiar en el 200, comprobé el `<title>` de las 4 rutas
    («English practice», los dos títulos de actividad y «Page not found», con 404).
  - Dos mutantes de control en los puertos 3985 y 3986.
  - Los tres servidores están detenidos: `ss -ltn` no muestra 3984-3986.
  - `diff -r` de `src/`, `content/` y `scripts/` entre la copia y el repo sale vacío. En el repo no se ejecutó npm ni
    next.
- Herramientas:
  - Firefox 160 headless con los scripts de la ronda 1, a los que solo cambié los literales («Wrong», «(space)»,
    «Questions you got wrong») y sumé el chequeo de los textos nuevos del inicio y la 404.
  - Playwright 1.65.1 con `chrome-headless-shell` 159.0.8154.6 (la instalación del orquestador), con salida a
    `translate.google.com`.
  - Scripts y salidas de QA en `/tmp/claude-1000/-home-jonas-Documentos-Proyectos-english-course/4835e0c7-87b6-48b5-9d03-98f6b3618d0f/scratchpad/qa4e1r2/`
    (`tools/`, `pw/` y `out/`).

**Veredicto de la ronda 2: verde en lo que verifica QA. La parte funcional de M1 queda cerrada con evidencia
automatizada, y aparece un hallazgo menor nuevo (H2) que no bloquea. «Done» lo declara Jonattan.**

1. **Sin regresiones y con H1 cerrado.**
   - El gate sale con 0 y 250 tests (+2, sin aserciones relajadas).
   - Los ítems son idénticos a `03f9867`.
   - Las 21 mutaciones del validador dan lo mismo que en la ronda 1, salvo la de NFD, que ahora se rechaza.
   - Los 6 recorridos con teclado pasan, cada uno con 149 de 149 focos visibles.
   - El auditor de cada estado marca exactamente lo mismo que en la ronda 1.
2. **El script M1 del orquestador es válido, y lo confirmé por mi cuenta.**
   - En mi servidor da los mismos resultados que en el suyo.
   - Con el traductor real, los dos mutantes de control fallan, así que el recorrido detecta las dos fallas de
     facebook/react#11538.
   - Le encontré 7 defectos de robustez y cobertura (D1-D7). Ninguno invalida sus conclusiones. Mi copia ampliada
     pasa 239 de 239 y 377 de 377 chequeos en los 4 recorridos.
3. **Nuevo H2 (Menor).** Con el traductor real, se pierde el espacio, y a veces el punto, entre la prosa traducida y
   una forma, una cita o un texto protegido. Ejemplos: «Darker thanes para dos cosas», «aquí«que»no es», «Lee el
   texto de nuevo:Museum or Murals?». El contenido sigue intacto (N4 se cumple), pero la explicación traducida se
   lee peor. La simulación de la ronda 1 no podía detectarlo.
4. **M2: la voz real sigue sin verificar.** Jonattan la dio por cubierta con la evidencia del árbol («dala por
   cubierta», `64970ec`). Sumé el árbol de Chromium. Lo que queda sin verificar va en «M2 tras la ronda 2».

### Estado por caso (ronda 2)

| Caso | Estado | Evidencia |
|---|---|---|
| 1. La app está en inglés | **PASA** | `<html lang="en">` en las 4 rutas (curl) y en los 25 estados de cada recorrido. 0 nodos con español visible fuera de `lang="es"`. Inicio: «Activities to practice English, for adults who speak Spanish. Answer questions, check your answers, and learn why they are right or wrong.», que también es la `<meta name="description">`. 404: «We cannot find this page. Maybe it moved.». Rótulo «Wrong», repaso «Questions you got wrong» y hueco «(space)». Superficie traducible: salen 15 textos y entran 19, todos en inglés, y siguen 0 atributos traducibles |
| 3. Los ítems no cambian | **PASA** | Mismo `jq` de la ronda 1: art-1 `f60ad11a401c16d0…` y art-2 `79fc9d14444d1ac4…`, iguales en `03f9867`, `a0b0dde` y `0f08278`. Ids en el mismo orden. Entre `a0b0dde` y `0f08278` solo cambian 11 hojas de texto, con las mismas rutas de claves. `level`, `audience`, `format`, `estimatedMinutes` e ids de objetivos, iguales a la base |
| 4. Marcado de idioma | **PASA** (M2: ver abajo) | Las marcas siguen como en la ronda 1 en todos los estados. El esquema rechaza la frase NFD de H1. Árbol de Firefox repetido sobre HEAD y árbol de Chromium nuevo: la cita no expone las comillas en ninguno de los dos |
| 13. V1-V8 | **PASA** | Mismos valores que en la ronda 1. Par de texto mínimo, 5.21 (aviso de vacío). Fuente mínima, 16 px. 0 desbordes en 25 estados a 360, 348 y 1280 px. Animaciones: 0 con la preferencia y hasta 16 sin ella. Anillo de foco entre 6.16 y 7.48 (9.4 en `forced-colors`). Red: 108 solicitudes, solo de `127.0.0.1:3984` y `data:` |
| 15. Original y repo limpio | **PASA** sobre los textos nuevos | `ngram8.py` contra el `pdftotext` del material: 1149 8-gramas del material, 1493 de `content/` y 0 en común. `git ls-files materials/` sale vacío. `git grep` de Drive y de video: 2 coincidencias, las mismas que en `a0b0dde`, y son descripciones de patrones en el `05-qa-report.md` de FEAT-002 |
| 16. Regresión cero | **PASA** (parte E1) | Ver «Verificaciones de la ronda 2» |
| 17. Decisiones registradas | **PASA** (parte E1) | `diseno-visual.md` usa «Wrong» y «Questions you got wrong». `02-design.md` §1.7 registra el cambio y declara como fuente los `ui-text.ts`. ADR-0010 no cambió |
| 2 y el "mismo porqué" | No es de QA | `07-review.md`, rondas 2 y 2b (`0b617a5`) |

### Verificaciones de la ronda 2

| Verificación | Comando o método | Resultado |
|---|---|---|
| Gate completo | En la copia: `npm ci` y `npm run gate` | PASA. `npm ci`: 0, `found 0 vulnerabilities`. Gate: 0, con los 8 pasos en orden: dependencias aprobadas; guardrail de fuente; `Contenido válido: 2 archivo(s)`; lint sin salida; `✓ Types generated successfully`; `Test Files 15 passed (15)` y `Tests 250 passed (250)`; build con `○ /`, `○ /_not-found` y las dos `●`; guardrail de build. Sobre `64970ec`, en otra copia: 0 y 250 |
| Diff de los tests | `git diff 2dee1c7 0f08278 -- '*.test.ts' '*.test.tsx'`, con las líneas borradas una por una y el conteo de `it` y `expect` | PASA. 5 archivos, −12 +37. `it`/`expect`: `not-found` 3/9 → 3/9; `page` 8/24 → 8/24; `QuizView` 43/122 → 43/122; `activity` 66/99 → 67/101; `inline-text` 18/41 → 19/48. Las 12 líneas borradas son 11 cambios de literal y el título de un `it`. Los negativos se conservan: `not.toContain("will appear here")` → `not.toContain("no activities here yet")` (subcadena del aviso nuevo) y `not.toContain("Review these questions")` → `not.toContain("Questions you got wrong")`. 0 `skip`, `only` ni `todo`. 250 ≥ 224 |
| Tests nuevos de H1 | Lectura | `inline-text.test.ts`: la entrada lleva de verdad `a` + U+0301 (`toContain("gramática")` y `not.toContain("á")`), y la heurística devuelve la palabra en NFC; también con `ñ`, `É` y `ü` descompuestas. `activity.test.ts`: la misma frase rechazada por el esquema, con campo y mensaje |
| H1 (QA, ronda 1) | La reproducción de la ronda 1 contra `node scripts/validate-content.ts` de la copia | **Cerrado.** NFD (U+0301 en el archivo y 0 `á` precompuestas): `items[6].feedback: posible español sin marcar ("gramática")`, exit 1, el mismo mensaje que con NFC. Control: una cita NFD bien marcada («más grande que») pasa, exit 0 |
| Las 21 mutaciones del validador | `mutate_content.py` de la ronda 1 sobre el `content/` de HEAD | Las 20 de la ronda 1 dan el mismo resultado y el mismo campo. `feedback-nfd` pasa de «Pasa» a «Rechaza» |
| Lógica que no debía cambiar | `git diff` | 0 líneas en `state.ts`, `answers.ts` y `answer-normalization.ts` respecto de `03f9867`. En `Progress.tsx`, `PromptText.tsx`, `QuizEngine.tsx` y `quiz.module.css` solo cambian comentarios. `package.json`, `package-lock.json`, `scripts/` y `eslint.config.mjs`, sin cambios |
| Recorridos con teclado | `walk_en.mjs` (Firefox headless) en las 6 configuraciones de la ronda 1: 360x740, 1280x900, movimiento reducido, `forced-colors`, barras clásicas (348 px) y partida sin fallos | PASA: 280 de 280 chequeos en las 5 primeras (279 + el de los textos nuevos) y 100 de 100 en la partida sin fallos. 149 de 149 focos visibles por recorrido (56 de 56 sin fallos). «Correct»/«Wrong» reciben el foco; «You got 4 of 8 right.» con 4 para repasar y «You got 6 of 16 right.» con 10, bajo «Questions you got wrong». Consola: 0 entradas. Las marcas del auditor de estados (O1, el nodo «to», las teselas pendientes y las decorativas, los colores del sistema en `forced-colors`) son las mismas categorías y cantidades que en la ronda 1 (`failcats.py`) |
| Adelanto de respuestas (07-review H1) | `jq` sobre las retroalimentaciones de q1-q5 de art-2 | Cerrado en lo mecánico: «murals more than» aparecía 1 vez en `a0b0dde` y 0 en `0f08278`. Las demás coincidencias de respuestas posteriores en retroalimentaciones previas (O4: `bigger`, `more colorful`, `better`) son las mismas 11 que en `a0b0dde`. `dark`, el ejemplo nuevo de las instrucciones, no es pista de ningún ítem. `modern` no aparece en ningún ítem |
| Retroalimentación sin el veredicto | `jq` | 0 de 52 retroalimentaciones empiezan por «Wrong», «Correct», «Incorrect» o «Right» |

Para el auditor (regla 10, no es juicio de QA): el texto aplicado difiere de la corrección propuesta en `07-review.md`
en H9 («This is how `prefer` works:» en lugar de «Look:»), en H12 (`homeIntro` y `siteDescription`: «Activities to
practice English, … learn why they are right or wrong.» en lugar de «Games and exercises…») y en H1, donde se tomó la
alternativa «quitar la segunda oración». Las demás (H2-H8, H10, H11, `noActivities` y `notFoundText`) coinciden
literalmente.

### M1 con el traductor real (Playwright)

Qué hace `m1.mjs` (orquestador): inyecta el widget de sitio de Google Translate
(`translate.google.com/translate_a/element.js`), elige español y juega la actividad entera alternando aciertos y
fallos. Después sigue con «Try again» y 3 preguntas más. En modo `early` retiene los `.js` de la app hasta que la
traducción empezó, para que ocurra antes de la hidratación.

| Recorrido | Script | Resultado |
|---|---|---|
| art-1 y art-2, `after` y `early` | `m1.mjs` sin cambios, contra mi servidor | **4 de 4 pasan, con la misma salida que en el suyo.** «Pregunta k de N» de 1 a N y de nuevo desde 1; rótulos sin cruce; «Has acertado 4 de 8.» y «Has acertado 8 de 16.»; 0 `NotFoundError`; error #418 solo en `early`, una vez por actividad. Una quinta corrida (art-2 `after`) se colgó 60 s esperando que arrancara el traductor (D1); repetida, pasó |
| Los mismos 4 | `m1-qa.mjs`, mi copia ampliada (abajo) | **PASA:** art-1 239 de 239 en `after` y en `early`; art-2 377 de 377 en los dos. En `early`, `hydratedBeforeRelease: false` (React no había hidratado al traducir) y el texto ya traducido antes de hidratar («Volver a todas las actividades … Comparativos y superlativos: El arte en la ciuda…») |
| Mutante A: encabezado en varios nodos y sin `key` (`Question {k} of {N}`) | Los dos scripts | **Detectado.** `m1-qa.mjs`: 9 fallas, porque el encabezado se queda en «Pregunta 1 de 8» de q2 a q8 y otra vez tras «Try again». `m1.mjs`: las mismas 9 en `problems` |
| Mutante B: `{state.current ? <b>* </b> : null}` antes del texto suelto del `summary` | Los dos scripts | **Detectado.** `m1-qa.mjs`: `Failed to execute 'insertBefore' on 'Node': The node before which the new node is to be inserted is not a child of this node`, lanzado desde un chunk de la app en el primer «Check». `main` desaparece y la página queda en blanco. `m1.mjs` se cuelga sin escribir su JSON: detecta por fallo, pero sin diagnóstico |

Qué observé con el traductor real (corridas de `m1-qa.mjs`):

- **Rótulo:** leído apenas aparece el `h3`, siempre está en inglés («Correct» o «Wrong»). Ya estable, a los 0.9-1.1 s,
  dice «Correcto» o «Equivocado» (en otra corrida, «Incorrecto»). Nunca se cruzan. El foco sigue en el `h3` después
  de traducido. Es lo que vio el orquestador a los 400 ms.
- **Botones:** «Comenzar»; «Controlar» (Check); «Próximo» hasta la penúltima y «Consulta tu puntuación» en la última,
  siempre un solo botón.
- **Avisos y resultado:** «Primero, elige una respuesta.», «Escribe tu respuesta primero.», «Tu puntuación» (con el
  foco) y «Preguntas que respondiste incorrectamente», con 4 u 8 tarjetas.
- **Contenido protegido:** 0 `<font>` dentro de `translate="no"` en todos los estados. Enunciados idénticos al JSON,
  con «(space)» sin traducir. Todas las opciones intactas. Cada `i[lang="en"]` es una forma del JSON y cada
  `i[lang="es"]` una cita del JSON. La lectura de art-1 queda en inglés; su `h1` se traduce («Lectura: ¿Museo o
  murales?»), que es O1.
- **Rótulo esperado:** el paso 5 del procedimiento manual M1 de la ronda 1 esperaba «Correcto»/«Incorrecto», pero
  el traductor da «Equivocado» o «Incorrecto» para «Wrong». Confirmo así la observación 3 de `07-review.md`
  (ronda 2). `m1-qa.mjs` no fija la palabra: exige un rótulo por resultado y que no se crucen.
- **Errores en `early`:** 13 y 15 `Cannot read properties of null (reading 'setAttribute')` con pila en
  `translate.googleapis.com/…/m=el_main`, es decir, del código del widget, no de la app. Aparecen después de que React
  rehace el árbol por el #418. El traductor integrado de Chrome corre en un mundo aislado; que sus errores no lleguen a
  la consola de la página es hipótesis.

Lo que agrega `m1-qa.mjs`, y los defectos de `m1.mjs` que corrige (ninguno cambia sus conclusiones):

| # | Defecto de `m1.mjs` | En `m1-qa.mjs` |
|---|---|---|
| D1 | Despacha el `change` del selector apenas existe. En 1 de 5 corridas el traductor no arrancó y el script murió a los 60 s (`page.waitForFunction: Timeout 60000ms exceeded`, línea 31). Su `m1-art2-after.err` muestra otra corrida fallida | Espera `option[value="es"]` y reintenta hasta 8 veces; en las 4 corridas finales bastó 1 intento |
| D2 | El puntaje se busca con una regex sobre todo el `main`, que el número decorativo del mural (`aria-hidden`: «4» / «de 8») también satisface | Lee la frase `<p>` fuera de `aria-hidden` («Has acertado 4 de 8.») |
| D3 | Del contenido protegido solo comprueba los primeros 12 caracteres de la opción elegida | 0 `<font>` dentro de `translate="no"`; enunciado exacto; todas las opciones exactas; formas y citas contra el JSON; con la lectura abierta |
| D4 | El encabezado se acepta en inglés o con texto añadido después; el rótulo se lee a los 400 ms y vale cualquier texto que no haya salido con el otro resultado, aunque esté vacío; no mira el foco, ni el cambio del botón en la última pregunta, ni el aviso de vacío, ni la lista de repaso | Encabezado único, con exactamente k y N y traducido; foco en el `h2`, el `h3` y «Tu puntuación»; rótulo inmediato y estabilizado; un solo botón y otro texto en la última pregunta; aviso de vacío en opción múltiple y en escrita; lista de repaso con N − aciertos |
| D5 | El globo del widget con el texto original (`#goog-gt-tt`) puede tapar el botón y colgar el clic (me pasó en art-2 `after`). Chrome no tiene ese globo | Oculta solo el globo con CSS |
| D6 | Guarda los `pageerror` sin pila, así que los errores del widget no se distinguen de los de la app | Guarda las 2 primeras líneas de la pila |
| D7 | Lee el JSON del árbol de trabajo del repo y no del build servido. Si la rama avanza (pasó durante esta ronda), las expectativas pueden no corresponder | Recibe la carpeta `content/` de la copia servida |

Scripts: `/tmp/claude-1000/-home-jonas-Documentos-Proyectos-english-course/4835e0c7-87b6-48b5-9d03-98f6b3618d0f/scratchpad/qa4e1r2/pw/m1-qa.mjs`
(uso: `node m1-qa.mjs <base> <id> after|early <salida> <content>`) y `spaces.mjs` (H2). Salidas en `out/m1final/`,
`out/m1mut/` y `out/spaces/`, con capturas.

**¿Alcanza para cerrar M1?** Sí para lo funcional que pedía M1 (pasos 3 a 6: nada del contenido se traduce, el
encabezado avanza, el rótulo corresponde, el botón cambia, no hay duplicados ni página en blanco ni `NotFoundError`,
y en `early` se ve el #418 sin otras consecuencias). La evidencia es fuerte por tres motivos: usa el motor real, cubre
los dos extremos de tiempo y prueba con mutantes que el recorrido detecta las fallas. Jonattan ya registró esta forma
de verificar M1 (`64970ec`). Respecto de Chrome real, faltan:

| Qué | Estado |
|---|---|
| Motor de traducción y reescritura con `<font>` | Cubierto: el de Google, real |
| Traductor integrado de Chrome (barra o menú, script en mundo aislado, sin globo) | No observado. Que reescribe el DOM igual está documentado en facebook/react#11538: es hipótesis, con riesgo bajo |
| Momento de la traducción | Cubiertos «después de cargar» y «antes de hidratar». Que la traducción ocurra en medio de la hidratación no está cubierto; ambos extremos pasan y React se recupera del #418 |
| Navegador y entrada | `chrome-headless-shell` 159 a 360 px, con clics. Chrome de escritorio o Android, y el teclado con el traductor activo, no están cubiertos (el teclado se verificó sin traductor) |
| Otros traductores (Safari en iOS, Edge, Firefox) | No cubiertos. §1.9 habla de Chrome, pero el público usa móvil: es riesgo residual |
| Legibilidad del texto traducido | Hallazgo H2 |

Si Jonattan quiere cerrar la hipótesis del traductor integrado, bastan 2 minutos en Chrome sobre el preview: traducir
art-2, responder q1, «Next» y llegar a la última pregunta. De paso ve H2 en la pantalla. Es opcional.

### M2 tras la ronda 2 (árbol de accesibilidad; no se lanzó Orca)

| Árbol | Resultado sobre HEAD |
|---|---|
| Firefox 160 (`a11y.mjs` de la ronda 1, repetido) | Igual que en la ronda 1. El texto expuesto es «In Spanish you say más grande que, but here que is not that. …», sin «», con `es` en «más grande que» y en «que». art-1 q6: `pintura` con `es`. El control sin texto alternativo expone `«` y `»`. El `h3` expone «Wrong» |
| Chromium 159 (CDP `Accessibility.getFullAXTree`, nuevo; `ax-chromium.mjs`) | Hojas del párrafo: `In Spanish you say ` / `más grande que` / `, but here ` / `que` / …, sin `«` ni `»`. El control expone `«` y `»` como `StaticText`. El `radiogroup` se llama «This mural is bigger (space) the one on Main Street.» y los encabezados, «Question 1 of 16» y «Wrong». Es el árbol que usan NVDA y JAWS con Chrome, y TalkBack. CDP no expone el idioma por tramo, así que en Chromium no lo medí |

Queda sin verificar, y Jonattan lo aceptó como cubierto («dala por cubierta», `01-spec.md` en `64970ec`):

1. Que un lector real cambie a voz española en `lang="es"` (Orca, NVDA, VoiceOver). Depende del lector y de su
   configuración; el árbol solo prueba que el dato está.
2. O2: si el cambio de voz basta para saber dónde empieza y termina la cita, ahora que las comillas no se anuncian.
3. Cómo suenan «(space) (old)» en los enunciados escritos y «like `(dark)`» en las instrucciones, con la puntuación
   por omisión. Lo más probable es «space old» y «like dark». Es la pregunta de `07-review.md` H2 (a) sobre «( )».
4. El árbol de WebKit (VoiceOver en iOS): no lo medí; no hay Safari en la máquina.

### Estado de los hallazgos

| Hallazgo | Estado |
|---|---|
| H1 (ronda 1): la heurística no veía NFD | **Cerrado** (ver «Verificaciones de la ronda 2») |
| O3: #418 si se traduce antes de hidratar | Se mantiene, ahora reproducido con el traductor real: 1 por actividad, y la actividad sigue completa (239 y 377 chequeos) |
| O5: repetir gate, `jq` y validador si se aplicaban los hallazgos del auditor | **Cerrado** con esta ronda |
| O1, O2 y O4 | Sin cambios |
| H2 (nuevo) | Abierto, Menor (abajo) |

### Hallazgo nuevo (ronda 2)

| Severidad | Hallazgo | Pasos para reproducir |
|---|---|---|
| Menor | **H2. Con el traductor de Google, se pierden el espacio y a veces el punto entre la prosa traducida y un fragmento protegido** (forma, cita o texto con `translate="no"`). Medido con `spaces.mjs`, que compara el carácter visible antes y después de cada fragmento protegido en inglés y ya traducido. En art-2 q1 comprobada se pierden 80 espacios alrededor de 72 fragmentos; en art-1 q1 comprobada, 7 de 11. Ejemplos del texto traducido: «Darker thanes para dos cosas. Es un comparativo, conthan.», «Palabras cortas comodark: agregar-ero-est(darker,the darkest)», «En español se dice más grande que, pero aquí«que»no esthatDespués de una comparación…» (falta el punto después de `that`), «…`newer` Palabras como…» (falta el punto después de `newer`) y «Lee el texto de nuevo:Museum or Murals?». En la captura, las fichas amarillas atenúan el efecto porque tienen relleno. En las citas en cursiva, en el título de la lectura y donde falta el punto, el texto queda pegado o las oraciones se juntan. El contenido no cambia, así que N4 se cumple; lo que empeora es la legibilidad del apoyo traducido, que es justo el propósito de N4. Síntoma: espacios y puntos perdidos en el texto traducido. Causa probable (hipótesis, por el resultado observado): el traductor trata cada nodo de texto entre dos fragmentos protegidos como un segmento aparte y descarta los espacios de los bordes y la puntuación con que empieza el segmento. Que el traductor integrado de Chrome haga lo mismo es hipótesis (es el mismo motor). No se ve sin traductor. Qué hacer, o aceptarlo, lo decide Jonattan con `ui-designer` y `software-engineer` | 1. Build de HEAD y `next start`. 2. `node spaces.mjs http://127.0.0.1:<puerto> art-2-comparatives-superlatives <salida>` (carpeta `pw/` de QA): imprime los espacios perdidos y guarda la captura. 3. A mano: en Chrome, traducir art-2 al español, «Comenzar», abrir «Lee el texto de nuevo: Repaso», elegir «that» y «Controlar». Mirar el párrafo 1 del resumen y la retroalimentación. Para art-1: el `summary` muestra «nuevo:Museum or Murals?» |

Observaciones sin severidad (ronda 2):

- **O6.** El traductor traduce «Check» como «Controlar» y «Next» como «Próximo». La calidad de la traducción no depende
  de la app. Solo importaría si Jonattan eligiera el plan B de §1.9 para los controles.
- **O7.** `01-spec.md` todavía nombra los textos anteriores en la tabla de vocabulario (línea 122, «Review these
  questions») y en el Caso 6 de la Entrega 2 (línea 416). La tabla es una propuesta («el texto final lo cierran
  `ui-designer` y `software-engineer`») y `02-design.md` §1.7 declara como fuente los `ui-text.ts`. Lo dejo anotado
  para quien escriba los tests del Caso 6.

### Límites de la ronda 2

- No lancé Orca ni ningún lector con voz (instrucción del coordinador: hablaría en el escritorio de Jonattan).
- El traductor integrado de Chrome, Safari y Edge no están disponibles aquí (ver la tabla de M1).
- El teclado virtual del móvil sigue sin verificar, como en la ronda 1. El campo de escritura es de la Entrega 2.
- El juicio lingüístico de los textos nuevos es de `07-review.md`, ronda 2.

### Lo que queda para Jonattan

1. Decidir H2: aceptarlo, pasarlo al backlog o corregirlo en esta entrega.
2. Si quiere, el chequeo opcional de 2 minutos en Chrome real (M1, traductor integrado).
3. Declarar «done» de la Entrega 1. `07-review.md` (rondas 2 y 2b, `0b617a5`) recomienda aplicar H13 y H14 (menores);
   si se aplican, basta repetir sobre el nuevo HEAD el gate, el `jq` del Caso 3 y el validador.
