# FEAT-002 — Evidencia de calidad funcional

> Lo llena `qa-engineer`, nunca el autor. Sin evidencia, no está done.

- HEAD verificado: `9b61b3b5b91448deeb6f4e6ac85d70bf462332e1` (`9b61b3b`) · Fecha: 2026-11-29
- Rama: `feat/FEAT-002-arte-y-expresion-creativa`. Commits verificados: `562befb` (brief y spec),
  `06067ac` (motor, esquema, ADR-0004, docs) y `9b61b3b` (las dos actividades). Base de
  comparación para la regresión: `c4dfe8e` (`main` antes de FEAT-002).
- Autores: código de `software-engineer`, contenido de `learning-designer`. QA no escribió
  nada de lo verificado.
- Entorno: Node v26.13.0, npm 11.20.0, Firefox 160.0 (headless), Linux (Fedora).
- Método: todo se ejecutó en una copia limpia de HEAD en el scratchpad de la sesión
  (`git archive 9b61b3b | tar -x`: 90 archivos, igual a `git ls-files`), con `npm ci`
  propio. Las mutaciones, los casos negativos y los builds de borde se hicieron solo en esa
  copia. Al terminar, `diff -r` entre la copia y el repo en `src/`, `scripts/` y `content/`
  salió vacío. En el repo no se ejecutó npm ni next. El único archivo que QA escribió en el
  repo es este reporte.

**Veredicto: rojo (todavía no verde). Ningún caso falla en lo que QA puede verificar, pero
hay dos motivos para no darlo por verde.**

1. **Faltan partes de dos criterios de aceptación** que el spec asigna a este reporte y que
   necesitan una persona: el anuncio con lector de pantalla (Caso 5) y el campo visible con
   el teclado de un móvil real (Caso 8). Abajo está el procedimiento exacto.
2. **H1 (Media), en el Caso 14**: el test de FEAT-001 "objetivos vacíos o solo con
   espacios" ya no prueba esa regla. Las aserciones no cambiaron, pero la entrada nueva
   falla por tipo y no por texto vacío. Hoy la regla se cumple, como muestra un caso
   negativo propio, pero ya ningún test la protege.

Para pasar a verde: un humano completa las verificaciones manuales con resultado favorable,
y H1 se corrige o Jonattan lo acepta de forma explícita. H2, H3 y H4 son de severidad Baja
y no bloquean. Los Casos 2 (variantes), 3 (calidad de la explicación), 10 (progresión) y 11
los dictamina `07-review.md`, no este reporte.

## Resumen por caso

| Caso | Estado | Evidencia (detalle en las secciones siguientes) |
|---|---|---|
| 1. Gate | **Verificado** | `npm run gate`: exit 0, 8 pasos. `jq`: las dos actividades declaran `A2`, objetivos, público e `individual-game` |
| 2. Una sola correcta | **Verificado** (parte de QA) | 7 tests del esquema; 5 mutaciones, las 5 detectadas; 7 casos negativos sobre el contenido real rechazados con archivo y campo. Que ningún distractor sea correcto en otra variante lo dictamina 07-review |
| 3. Retroalimentación | **Verificado** (parte de QA) | 2 tests del esquema; 2 casos negativos rechazados; el gate valida las dos actividades con `feedback` obligatorio y no vacío. Que expliquen el porqué lo dictamina 07-review |
| 4. Normalización | **Verificado** | 12 tests; 9 mutaciones, 8 detectadas (la que sobrevive es H2); 35 casos propios con Unicode, 0 desviaciones de §4.1 del diseño; en Firefox, `  OLDER .` cuenta como correcta |
| 5. Retroalimentación accesible | **Verificado en parte; falta el lector de pantalla** | En Firefox: "Correcto" o "Incorrecto" en texto, la explicación, la respuesta correcta al fallar y la respuesta bloqueada, en los 24 ítems. El foco pasa al encabezado del resultado. Que un lector de pantalla lo anuncie: **No verificado, requiere verificación manual** (M1) |
| 6. Resultado y repetir | **Verificado** | Tests de estado y de vista; 2 mutaciones detectadas; recorrido real: "Acertaste 4 de 8" y "8 de 16", con 4 y 8 ítems en "Para repasar"; "Repetir actividad" deja todo vacío |
| 7. Solo teclado | **Verificado en Firefox** | Las dos actividades de principio a fin solo con teclas (Tab, Mayús+Tab, flechas, Espacio, Enter), con `:focus-visible` de 3 px en cada paso. Chrome y Safari: M3 (opcional) |
| 8. Móvil a 360 px | **Verificado en parte; falta el teclado del móvil** | Viewport de 360x740: sin scroll horizontal en ningún estado; releer conserva la opción elegida y el texto escrito. Que el campo quede visible con el teclado de un móvil real: **No verificado, requiere verificación manual** (M2) |
| 9. Acceso desde el inicio | **Verificado** | Tests; 2 mutaciones detectadas; HTML servido: dos enlaces con título, nivel, duración y número de preguntas; cada enlace da HTTP 200 con su `h1` |
| 10. Cobertura | **Verificado** (parte de QA) | 4 tests; 4 mutaciones detectadas; los conteos con `jq` cumplen todos los mínimos. La progresión pedagógica la dictamina 07-review |
| 11. Inglés americano y A2 | **Lo dictamina 07-review** | Búsqueda mecánica de grafías británicas: solo `colourful` en art-2 q12. Ver "Pregunta abierta" |
| 12. Original y repo limpio | **Verificado** | 0 secuencias compartidas de 8, 7, 6 ni 5 palabras (con control positivo); 0 datos de la organización, de Drive o de YouTube en el árbol, el historial, los mensajes ni el build; `git ls-files materials/` vacío |
| 13. Sin IA ni red | **Verificado** | Los 3 guardrails pasan; no hay dependencias nuevas; el chunk del motor no tiene `fetch`, XHR, WebSocket, `sendBeacon` ni `EventSource`; en Firefox, 0 solicitudes de red durante los dos recorridos completos (más de 24 comprobaciones) |
| 14. Regresión cero | **Verificado en lo que pide el spec, con H1** | Gate con 8 pasos y exit 0; de las 273 líneas de aserción y estructura de los 7 tests de FEAT-001, 272 siguen idénticas y la otra es el `import` de vitest, ampliado; 4 mutaciones que relajan reglas de FEAT-001, las 4 detectadas. Una entrada debilitada: H1 |

## Verificaciones

| Verificación | Comando o método | Resultado |
|---|---|---|
| Gate completo (8 pasos) | En la copia limpia: `npm ci` y `npm run gate` | PASA: `npm ci` exit 0, `found 0 vulnerabilities`. Gate exit 0, con los pasos en orden: (1) `check:deps`: `Dependencias: todas las de package.json están aprobadas en scripts/approved-dependencies.json.`; (2) `check:anthropic`: `Guardrail ADR-0001: sin dependencias ni referencias a la API de Anthropic en package.json, el código del repo ni public/.`; (3) `validate:content`: `Contenido válido: 2 archivo(s) de actividad revisado(s).`; (4) `lint`: sin salida (`--max-warnings=0`); (5) `typecheck`: `✓ Types generated successfully` y `tsc` sin salida; (6) `test`: `Test Files 14 passed (14)`, `Tests 187 passed (187)`; (7) `build`: `○ /`, `○ /_not-found`, `● /actividades/art-1-museum-or-murals`, `● /actividades/art-2-comparatives-superlatives`, y 0 advertencias "Dynamic filesystem"; (8) `check:anthropic:build`: `Guardrail ADR-0001 (build): sin referencias a la API de Anthropic en .next/server, .next/static, public, out (los que existen).` |
| Caso 1: metadatos | `jq '{level, format, audience, objectives: [.objectives[].id]}' content/*/activity.json` | PASA: art-1 tiene `A2`, `individual-game`, objetivos `O1, O2`, público declarado, 8 ítems y 9 a 11 min. art-2 tiene `A2`, `individual-game`, objetivos `O3, O4`, el mismo público, 16 ítems y 11 a 13 min. Total: 24 ítems (el spec pide 24 ±2) |
| Caso 2: tests | Lectura de `src/content-schema/activity.test.ts` (describe "FEAT-002 Caso 2", líneas 275-340) | PASA: afirma el mensaje y el campo exactos de cero correctas, dos correctas, 1 y 5 opciones, opción repetida, `correct` ausente y `answerKey` en opción múltiple; 2 y 4 opciones se aceptan |
| Caso 2: mutaciones | `activity.ts`: `correct === 0` → `=== -1`; `correct > 1` → `> 2`; `MIN_OPTIONS` 2 → 1; `MAX_OPTIONS` 4 → 5; `strictObject` → `looseObject` en opción múltiple. Con `npx vitest run src/content-schema/activity.test.ts` | PASA: las 5 detectadas (`1 failed \| 51 passed`), cada una en el test que le corresponde |
| Caso 2: casos negativos propios | 7 variantes del contenido real con `node scripts/validate-content.ts` | PASA: dos correctas → `items[0].options: hay 2 opciones correctas: debe haber exactamente una`; cero → `ninguna opción es correcta...`; 1 opción → `debe tener al menos 2 opciones`; 5 → `como máximo 4`; `"correct": "true"` → `se esperaba booleano, recibido texto`; `answerKey` en opción múltiple → `campo no reconocido`. Todos con exit 1. La excepción es H3 (opciones que solo difieren en el apóstrofo) |
| Caso 3 | Tests "FEAT-002 Caso 3" (líneas 342-362); casos negativos: `feedback: "   "` en una opción y sin `feedback` en un escrito | PASA: `items[0].options[0].feedback: no puede estar vacío` y `items[8].feedback: falta el campo obligatorio`, ambos con exit 1 |
| Caso 4: tests | Lectura de `src/engines/quiz/answers.test.ts` | PASA: cubre "Bigger", "  bigger " y "bigger." (aceptadas); "biger", "more bigger" y "more big" (rechazadas); `it’s` = `it's` en los dos sentidos; espacio duro (U+00A0, comprobado con `od -c`) y tabulador; "bigger.." y "bigger!" rechazadas; " . " vacía; far con `farther`/`further` |
| Caso 4: mutaciones | 9 mutaciones de `normalizeAnswer` e `isAcceptedAnswer`: sin `toLowerCase`; sin `’`; solo espacios ASCII; quitar `[.!]+`; no quitar el punto; coincidencia aproximada (colapsar letras dobles); `endsWith`; solo `answerKey[0]`; `correctAnswerText` con el último elemento | PASA 8 de 9: cada una hace fallar de 1 a 5 tests. **Sobrevive** `answerKey[0]` → `answerKey[length-1]`, también contra la suite entera (`Tests 187 passed`): H2 |
| Caso 4: casos propios | 35 entradas contra el `answers.ts` real (script en el scratchpad): mayúsculas mezcladas, U+00A0, U+2003, U+3000, BOM, `\n`, U+200B, ancho completo, i cirílica, `bigger,`, `bigger…`, `bigger。`, `.bigger`, comillas, U+00B4, backtick, U+02BC, `more  colorful`, `morecolorful`, `the tallest` (el enunciado ya trae `the`), NFC (`e` + acento combinado) | PASA: 35 de 35 iguales a lo que fija §4.1 del diseño. Cuentan como vacías: `""`, `"   "`, `"."`, `" . "`, `"\t"` y U+00A0. No cuentan como vacías: `".."` y U+200B, que se corrigen como incorrectas (conforme a "solo un punto"); no tienen hallazgo |
| Caso 4: claves reales | Test temporal en la copia: errores típicos por ítem escrito (consonante sin duplicar, `more` + base, `more` + clave, `-er`/`-est` ingenuos, `the` + clave, base sola, `gooder`, `badder`, `farer`, `easyer`, `nicier`, `biger`) | PASA: de 10 a 12 errores por ítem en los 10 ítems escritos; ninguno aceptado |
| Caso 5: lógica y marcado | `state.test.ts` (un intento, bloqueo, doble `check`) y `QuizView.test.tsx` (texto del panel); mutaciones: quitar la guarda de `check`, quitar la de `select`, que el vacío consuma el intento, vaciar "Correcto"/"Incorrecto" | PASA: las 4 detectadas |
| Caso 5 en navegador | Firefox headless con WebDriver BiDi, a 360x740, sobre `next start` de la copia: se comprobaron los 24 ítems, alternando aciertos y fallos | PASA: tras cada Comprobar el foco va a `h3` "Correcto" o "Incorrecto" (24 de 24 coinciden con lo esperado). El panel muestra "Tu respuesta", la explicación de la opción elegida, "Respuesta correcta" y la explicación de la correcta. Las opciones dicen "(tu respuesta)" y "(respuesta correcta)" en texto. `fieldset` queda `disabled`; el campo queda `readOnly`, y al escribir "zz" + Enter el valor no cambia en ninguno de los 10 escritos |
| Caso 6 | Tests; mutaciones: `restart` conserva las respuestas, total `answers.length + 1`; recorrido real | PASA: las 2 mutaciones detectadas. En Firefox: art-1 da "Acertaste 4 de 8." con 4 ítems en "Para repasar"; art-2 da "Acertaste 8 de 16." con 8. En los dos casos coincide con lo esperado. "Repetir actividad" → foco en "Pregunta 1 de N", con 0 radios marcados, 0 `h3` y campos vacíos. Con el contenido real (test temporal): todo mal da "Acertaste 0 de 8/16" con 8/16 ítems en repaso; todo bien da "Acertaste 8 de 8/16 de 16" y "Acertaste todas las preguntas." |
| Caso 7: solo teclado | El mismo recorrido BiDi, sin ratón: Tab, Mayús+Tab, flechas, Espacio y Enter | PASA: orden en la carga: "Volver al inicio" → "Empezar". En cada pregunta: `summary` "Releer el texto" → radio o campo → "Comprobar" → (foco al resultado) → "Siguiente" o "Ver resultado". Al final, "Repetir actividad". Sin `tabindex` positivo. Cada elemento enfocado, también los encabezados que reciben el foco por programa, coincide con `:focus-visible` (`outline: solid 3px rgb(29, 78, 216)`). Las dos actividades se completaron de punta a punta, incluida la repetición |
| Caso 8: 360 px | Viewport de 360x740; en cada estado, `scrollWidth` frente a `clientWidth` y elementos cuyo borde derecho excede el ancho; capturas; CSS de `quiz.module.css` | PASA en lo verificable: 0 desbordes en la carga, con el texto de apoyo abierto, en las 24 retroalimentaciones y en el resultado (`scrollWidth=348=clientWidth`, con barra vertical). Alturas táctiles: opciones de 49 px, botón de 49 px, `summary` de 70 px (≥ 44). CSS: sin `position: fixed`, sin `100vh`, sin anchos fijos; campo con `font-size: 1rem` (16 px) |
| Caso 8: releer sin perder respuestas | Recorrido BiDi: con una opción elegida y sin comprobar, Mayús+Tab al `summary` y Enter; en un escrito, con "draft" escrito, abrir y cerrar | PASA: `details.open=true`, y la opción elegida es la misma antes y después. El campo conserva "draft" tras abrir y cerrar. Al pasar de pregunta, `details` sigue montado y abierto (`open=true`) |
| Caso 9 | Tests (`page.test.tsx`, `actividades/[id]/page.test.tsx`); mutaciones: orden inverso, `href` a `/actividad/`; `curl` al servidor | PASA: las 2 mutaciones detectadas. `/` da HTTP 200 con `<h2>Actividades</h2>` y dos `<li>`: "Lectura: ¿museo o murales?" (Nivel A2, 9 a 11 minutos, 8 preguntas) y "Comparativos y superlativos: comparar arte" (Nivel A2, 11 a 13 minutos, 16 preguntas). Cada `href` da HTTP 200 con un único `h1` igual al título. `/actividades/no-existe` y el id en mayúsculas dan 404 en español con "Volver al inicio" |
| Caso 10: esquema | Tests "FEAT-002 Caso 10"; mutaciones: quitar el chequeo de objetivo no declarado, quitar el de objetivo sin ítems, quitar la guarda del cruce y patrón de id `.+`; casos negativos `O9`, `O3` sin ítems y `o1` | PASA: las 4 mutaciones detectadas (la de la guarda, en el test de FEAT-001 de `validate-content.test.ts`). Casos negativos: `objetivo no declarado en objectives: "O9"`, `ningún ítem trabaja este objetivo: "O3"`, `id de objetivo inválido: usa O1, O2…` |
| Caso 10: mínimos | `jq` por objetivo y tipo, y lectura de las claves | PASA: O1 tiene 5 y O2 tiene 3 (art-1, opción múltiple). O3 tiene 10 escritos: comparativos `older`, `bigger`, `nicer`, `more colorful`, `better`, `farther` (6 ≥ 4); superlativos `tallest`, `easiest`, `most famous`, `worst` (4 ≥ 4); cambio ortográfico `bigger`, `easiest`, `nicer` (3 ≥ 3); irregulares `better`, `worst`, `farther` (3 ≥ 3). O4 tiene 6 de opción múltiple: than frente a that, `more bigger`, `the most good`, superlativo + `of` con lugar (q4), `prefer ... than` (q5) y `like more` (q6). La clasificación como errores de transferencia es lectura de QA; la dictamina 07-review. Orden en art-2: 6 de opción múltiple → 10 escritos (regulares → ortografía → largos → irregulares) |
| Caso 12: originalidad | `pdftotext` (`-layout` y modo simple) de los dos PDF hacia el scratchpad; script de n-gramas con normalización NFKC, minúsculas, apóstrofos y sin puntuación, sobre los 244 campos de texto de `content/` (2465 palabras), campo por campo y con todo unido | PASA: 0 secuencias compartidas de 8 palabras, y también 0 de 7, 6 y 5. Control positivo: al inyectar 8 palabras del material (en mayúsculas y con puntuación) en una copia del contenido, el script las detecta (1 de 8, 2 de 7, 3 de 6, 4 de 5). Límite: la tabla de la pág. 3 es una imagen y no hay OCR (sin `tesseract`); el spec ya dice que sus ejemplos no se usan |
| Caso 12: repo limpio | 16 patrones (nombre de la organización con sus variantes, dominio, redes, correo, teléfono en 3 formatos, `drive.google`, `docs.google`, `goo.gl`, `youtube.com`, `youtu.be`, id del video, código del taller, "whatsapp") en `git grep HEAD`, `git log -p --all`, `git log --all --format=%B`, nombres de ramas y tags, y `.next/` del build | PASA: 0 coincidencias de la organización, de sus contactos, de Drive y de YouTube en el árbol, en los 19 commits de todas las ramas, en los mensajes y en las ramas. Solo aparecen dos falsos positivos: el nombre de archivo del material (`W17_A2...pdf`) en `00-brief.md` y `01-spec.md`, que no identifica a la organización, y la palabra "WhatsApp" en la lista de bots del código de Next dentro de `.next`. `git ls-files materials/` sale vacío (0 líneas); `git check-ignore -v` muestra `.gitignore:23:materials/private/` para los dos PDF. Este reporte no reproduce ningún dato de la organización |
| Caso 13: guardrails y dependencias | Gate (pasos 1, 2 y 8); `git diff c4dfe8e HEAD -- package.json package-lock.json scripts/approved-dependencies.json` | PASA: los tres guardrails pasan (salidas arriba). El diff sale vacío (0 líneas): no hay dependencias nuevas |
| Caso 13: bundle del cliente | `grep` en `.next/static` (12 chunks JS) | PASA: el chunk del motor (el único con "Comprobar", 18 439 bytes) tiene 0 `fetch(`, 0 `XMLHttpRequest`, 0 `WebSocket`, 0 `sendBeacon`, 0 `EventSource`, 0 `import(` y 0 URLs absolutas. El único `fetch(` del bundle está en el runtime de Next (navegación RSC, mismo origen). En el resto solo hay URLs de espacios de nombres (w3.org) y enlaces de documentación de errores. El HTML servido no referencia ningún recurso de otro origen |
| Caso 13: red en el navegador | WebDriver BiDi `network.beforeRequestSent` durante todo el recorrido (equivale al panel de red) | PASA: 65 solicitudes en total. Fase "recorrido" (Empezar → 24 Comprobar → resultados → Repetir): **0 solicitudes** en las dos actividades. El resto son cargas y recargas de la página y de `/_next/static/*`, `favicon.ico` y un prefetch `/?_rsc=...` del enlace "Volver al inicio" al cargar (mismo origen). La única entrada de "otro origen" es un `data:font/woff2` que no sale a la red |
| Caso 14: diff de los tests de FEAT-001 | `git diff c4dfe8e HEAD` de los 7 archivos de test de FEAT-001 y de los fixtures; script que exige que cada línea de aserción y estructura de `c4dfe8e` (`expect`, `toEqual`, `toContain`, `it(`, `describe(`, `field:`, `message:`) siga presente, idéntica, en HEAD | PASA con H1: líneas presentes e idénticas: `activity.test.ts` 88/88, `not-found.test.tsx` 10/10, `validate-content.test.ts` 37/37, `check-dependencies.test.ts` 34/34, `check-no-anthropic.test.ts` 79/79, `gate-workflow.test.ts` 17/17 y `page.test.tsx` 7/8 (la que falta es el `import` de vitest, ampliado con `afterEach` y `vi`). Las líneas borradas son solo entradas (`objectives: [...]`, ítems sin `type`) e imports. Los 7 fixtures migrados conservan su único problema (falta `level`, `objectives: []`, falta `answerKey`, falta `transcript`); el de JSON roto no cambia. **Entrada debilitada: H1** |
| Caso 14: mutaciones de FEAT-001 | `audience` → `.optional()`, `level` → `.optional()`, `transcript` → `.optional()`, `objectives.min(1)` → `min(0)` | PASA: las 4 detectadas (de 1 a 6 tests fallan por mutación, incluidos los de archivo y campo de `validate-content.test.ts`) |
| Contraste | Cálculo WCAG de los colores de `globals.css` y `quiz.module.css` | PASA: texto 17.40:1; metadatos 10.31:1; texto del botón 6.70:1; aviso 6.57:1; texto sobre el panel 16.65:1, sobre la opción elegida 15.99:1 y sobre el campo bloqueado 15.81:1. Bordes e indicadores (mínimo 3:1): opción 4.83, campo 7.56, opción elegida 6.16, foco 6.70 (6.41 sobre el panel), barra de correcto 4.80 y de incorrecto 6.29. El estado también se dice en texto, no solo con color |
| Consola del navegador | BiDi `log.entryAdded` al cargar `/`, las dos actividades y el 404, y al jugar (Empezar + Comprobar) | PASA: 0 entradas, sin errores de hidratación. Control positivo: un `console.error` inyectado sí se captura |
| Transcripción / subtítulos | Esquema (casos negativos con formato `audio` sin `transcript` y `video` sin `subtitles`) | N/A en contenido: no hay audio ni video. El esquema sigue exigiendo los dos: `transcript: falta el campo obligatorio` y `subtitles: falta el campo obligatorio` |
| Idioma marcado | HTML servido; test temporal con el contenido real; búsqueda de palabras inglesas fuera de comillas invertidas en los 67 campos en español | PASA: `<html lang="es">`. El texto de apoyo en inglés y el enunciado, las opciones y la pista van con `lang="en" translate="no"`. art-2 tiene 51 fragmentos `<i lang="en">` en la carga. Búsqueda: 3 coincidencias, las tres por "mural", que también es palabra española (falsos positivos). Que el lector los pronuncie en inglés: M1 |

## Casos borde probados

| Caso borde | Método | Resultado |
|---|---|---|
| Mayúsculas, espacios y punto | Navegador: `  OLDER .`, `  BIGGER .`, `  MOST FAMOUS .`, etc.; script: `BIGGER`, `bIgGeR`, `More Colorful.` | Aceptadas (5 de 5 en el navegador) |
| Apóstrofo tipográfico | Script: `it’s`, `IT‘S`; U+00B4, backtick y U+02BC | `’` y `‘` equivalen a `'`; U+00B4, backtick y U+02BC no (no los pide el spec). Ninguna clave real lleva apóstrofo |
| Unicode | U+00A0, U+2003, U+3000, BOM, `\n` | Se tratan como espacio. U+200B, ancho completo y homógrafos cirílicos se rechazan; NFC unifica la tilde combinada |
| Respuesta vacía | Navegador: Comprobar sin elegir; Enter con el campo vacío; `  .  ` + Enter | "Elige una opción antes de comprobar." con el foco en el primer radio; "Escribe tu respuesta antes de comprobar." con el foco en el campo; `  .  ` muestra el mismo aviso y no comprueba (no hay `h3`) |
| Doble envío con teclado | Navegador: Enter de nuevo tras comprobar (el foco está en el `h3`); en los escritos, Mayús+Tab al campo, "zz" + Enter | Sigue habiendo un solo `h3` con el mismo resultado; el campo queda `readOnly` y su valor no cambia (10 de 10) |
| Doble envío con ratón | BiDi: doble clic en Comprobar, doble clic en Siguiente, triple clic en Comprobar | Una sola comprobación; Siguiente avanza una sola pregunta ("Pregunta 2 de 8") y no marca ninguna opción de la nueva; con el triple clic, también una sola comprobación |
| Recarga a mitad de partida | BiDi `browsingContext.reload` en plena actividad | Vuelve a la pantalla inicial ("Empezar" presente, sin pregunta). Es lo que el spec acepta mientras D1 y D4 sigan abiertas |
| `content/` con JSON inválido (copia) | Coma final en art-1: `validate:content`, `npm run build` directo y `npm run gate` | validate da exit 1: `content/art-1-museum-or-murals/activity.json -> (archivo): JSON inválido: ... (line 214 column 2)`. El build directo da exit 1 con el mismo archivo y causa (segunda red). El gate da exit 1 en `validate:content` y no llega a lint ni a build |
| Formato sin motor (copia) | art-1 con `format: "audio"` y `transcript` válido | validate da exit 0 (`1 archivo(s)`); build exit 1: `el formato "audio" todavía no tiene motor; no se puede publicar` |
| Build con `content/` vacío (copia) | `rm -rf content && mkdir content && npm run gate` | Gate exit 0: `Contenido válido: 0 archivo(s)`, `Tests 187 passed`, `● /actividades/[id]` sin páginas y guardrail de build OK |
| Build sin `content/` (copia) | `rm -rf content`; `validate:content` y `npm run build` | Los dos dan exit 0 |
| Archivo fuera de convención (copia) | `content/art-3.json` y `content/Art-1/activity.json` | Los dos dan exit 1: `fuera de la convención content/<id>/activity.json (id: minúsculas, números y guiones)` |
| Id en mayúsculas en la URL | `curl /actividades/ART-1-MUSEUM-OR-MURALS` | 404 en español |
| Ids repetidos en la página | Test temporal: todos los `id=` de cada pregunta | Únicos en las 24 preguntas |
| Opciones que solo difieren en el apóstrofo | Variante de art-2 q1 con `it's` e `it’s` | El esquema la acepta (exit 0): H3 |
| Descripción de objetivo en blanco | Variante de art-1 con `description: "   "` | Rechazada: `objectives[0].description: no puede estar vacío`. Hoy funciona, pero ningún test lo cubre: H1 |

## Hallazgos

| # | Severidad | Hallazgo | Pasos para reproducir y evidencia |
|---|---|---|---|
| H1 | Media | **Caso 14: un test de FEAT-001 quedó con la entrada debilitada.** `src/content-schema/activity.test.ts:134` ("rechaza respuestas, textos y objetivos vacíos o solo con espacios") sigue usando `objectives: [""]` (línea 138). En `c4dfe8e` ese `""` caía en la regla de texto no vacío (`z.array(nonEmptyText)`). En HEAD los objetivos son objetos, así que `""` falla por tipo y el test no comprueba ya que una descripción en blanco se rechace. La aserción no cambió (solo afirma los campos), por eso pasa igual. `02-design.md` §1.7 lo anticipó ("ahora por tipo, antes por texto vacío"), pero el efecto es que la regla perdió su test. Comportamiento actual: correcto | En una copia: cambiar `src/content-schema/activity.ts:61` de `description: spanishText,` a `description: z.string(),` y correr `npx vitest run` → `Tests 187 passed (187)`: ningún test detecta que se acepte un objetivo en blanco. Control ejecutado: con los archivos de `c4dfe8e`, cambiar solo `objectives: z.array(nonEmptyText)` por `z.array(z.string())` hace fallar ese mismo test (`1 failed \| 20 passed`). Comportamiento hoy: una variante de art-1 con `"description": "   "` da `objectives[0].description: no puede estar vacío` (exit 1). Corrección sugerida, sin tocar aserciones de FEAT-001: un test nuevo con `{ id: "O1", description: "   " }` que afirme `objectives[0].description: no puede estar vacío` |
| H2 | Baja | **Ningún test protege que se muestre `answerKey[0]` como respuesta correcta.** `src/engines/quiz/answers.ts:57`. Todos los tests que miran "Respuesta correcta" usan una clave de un solo elemento (`answers.test.ts:27-31`, `QuizView.test.tsx`). Impacto si se rompiera: en art-2 q12 el alumno vería `more colourful` (forma británica, contra ADR-0003) y en q16 `further` en lugar de `farther` | En una copia: cambiar la línea 57 a `return item.answerKey[item.answerKey.length - 1] ?? "";` y correr `npx vitest run` → `Tests 187 passed (187)`. Corrección sugerida: un caso con `answerKey: ["farther", "further"]` que afirme `correctAnswerText(item) === "farther"` |
| H3 | Baja | **La detección de opciones repetidas no unifica el apóstrofo tipográfico.** `src/content-schema/activity.ts:82-84` (`optionKey`) solo ignora mayúsculas y espacios, que es lo que dice el diseño (§1.3). Dos opciones que en pantalla se ven iguales, `it's` e `it’s`, pasan el gate como distintas. El spec no lo exige; lo cubriría 07-review | En una copia: en art-2 q1, poner `"text": "it's"` en la opción 0 y `"text": "it’s"` en la 2; `node scripts/validate-content.ts` → `Contenido válido: 1 archivo(s)`, exit 0 |
| H4 | Baja | **Opción múltiple sin respuesta: la implementación no sigue §5 del diseño.** El diseño dice "el campo o el primer radio, con `aria-invalid` y el mensaje vinculado por `aria-describedby`". En `src/engines/quiz/QuizView.tsx:170-173` el `aria-describedby` está en el `fieldset` y los radios (línea 193) no llevan `aria-invalid`; el campo escrito sí lo lleva (línea 260). El aviso es visible y el foco va al primer radio (verificado en Firefox). Si el lector de pantalla lee el aviso al enfocar el radio depende de cada lector: queda en M1 | Leer las líneas citadas. En el navegador: Empezar → Tab hasta "Comprobar" sin elegir → Enter → el foco va al primer radio y "Elige una opción antes de comprobar." aparece; el radio no tiene `aria-invalid`. El test `QuizView.test.tsx:87` afirma el `aria-describedby` del `fieldset`, no el del radio |

**Pregunta abierta (Caso 11, la decide 07-review o Jonattan, no QA):**
`content/art-2-comparatives-superlatives/activity.json:220-221` (q12) acepta
`more colourful` en `answerKey` y menciona `colourful` en el `feedback`. ADR-0003 permite
aceptar la forma británica "cuando la actividad no evalúa ortografía", y art-2 dice "La
ortografía cuenta". El Caso 11 cita `color` como ejemplo de forma británica prohibida.
Según mis pruebas el comportamiento es coherente: la forma británica se acepta y no se
muestra como respuesta correcta mientras H2 no se rompa. Si eso es aceptable o no es
cuestión de la variante, no de funcionamiento. Para cruzar datos: el borrador en curso de
`07-review.md`, que todavía no tiene commit, registra lo mismo como su H1 (Mayor). Ese
borrador declara haber revisado archivos con los mismos `git hash-object` que HEAD
(`5b20124...` y `6254a72...`, verificado con `git rev-parse HEAD:content/...`).

Dato para 07-review, sin hallazgo de QA: la lectura de art-1 tiene 216 palabras (el spec
pide unas 200). El repaso de art-2 tiene 140 palabras en total y 70 fuera de las comillas
invertidas; el spec pide "≤ 120 palabras en español, con ejemplos en inglés".

## No verificado

Requiere verificación manual por una persona. QA no lo da por bueno.

**M1. Caso 5 (y el inglés marcado): anuncio con lector de pantalla.** No hay lector de
pantalla en este entorno. Procedimiento:

1. En un clon de `9b61b3b`: `npm ci && npm run build && npx next start -p 3941`.
2. Probar con al menos una de estas combinaciones: NVDA + Firefox o Chrome (Windows),
   VoiceOver + Safari (macOS o iOS), TalkBack + Chrome (Android).
3. Abrir `http://localhost:3941/actividades/art-2-comparatives-superlatives`. Con Tab, ir a
   "Empezar" y pulsar Enter. **Esperado:** se anuncia "Pregunta 1 de 16, encabezado".
4. Tab al grupo de opciones. **Esperado:** se lee el enunciado (la leyenda del grupo) con
   voz inglesa y "(espacio en blanco)" con voz española.
5. Tab a "Comprobar" sin elegir y pulsar Enter. **Esperado:** el foco va al primer radio y
   se anuncia "Elige una opción antes de comprobar." Si no se anuncia, H4 sube a Media.
6. Elegir con las flechas una opción incorrecta, Tab a "Comprobar" y Enter. **Esperado:**
   se anuncia "Incorrecto, encabezado" sin que el usuario mueva nada. Con flecha abajo: "Tu
   respuesta: ...", la explicación, "Respuesta correcta: ..." y la explicación de la
   correcta. Las palabras entre comillas invertidas (p. ej. *than*) suenan en inglés.
7. Avanzar hasta la pregunta 7 (escrita). Pulsar Enter con el campo vacío. **Esperado:**
   "Tu respuesta, editar, no válido" + el enunciado + "Escribe tu respuesta antes de
   comprobar."
8. Escribir y comprobar. **Esperado:** se anuncia "Correcto" o "Incorrecto". En "Ver
   resultado": se anuncia "Resultado" y luego "Acertaste X de 16."
9. Criterio para PASA: los pasos 3, 6, 7 y 8 se anuncian sin buscar con el cursor de
   lectura. Si alguno falla, aplicar el plan B del diseño (región `role="status"`).

**M2. Caso 8: campo visible con el teclado del móvil.** El viewport emulado no tiene
teclado virtual. Procedimiento:

1. `npx next start -H 0.0.0.0 -p 3941` y abrir `http://<IP-de-la-máquina>:3941` desde un
   Android (Chrome) y un iPhone (Safari) en la misma red, en vertical (360 a 414 px).
2. art-2, pregunta 7. Tocar el campo. **Esperado:** el campo y el enunciado quedan visibles
   sobre el teclado mientras se escribe; iOS no hace zoom al enfocar; no hay
   autocorrección, mayúscula automática ni sugerencias que corrijan la ortografía.
3. Pulsar la tecla de acción del teclado ("Listo" o "Ir"). **Esperado:** se comprueba la
   respuesta y el resultado queda visible o a un desplazamiento.
4. Sin comprobar, con texto escrito, tocar "Releer el texto", desplazarse y cerrarlo.
   **Esperado:** el texto escrito sigue en el campo.
5. Girar a horizontal y volver. **Esperado:** sin scroll horizontal y sin perder la respuesta.
6. Si el teclado tapa el campo, aplicar `viewport.interactiveWidget = "resizes-content"`
   (riesgo ya previsto en `02-design.md`).

**M3 (opcional). Caso 7 en Chrome y Safari.** El recorrido con teclado se verificó en
Firefox 160. En Safari para macOS, Tab no salta a botones ni enlaces salvo que se active
"Usar el teclado para mover el foco" en Ajustes del Sistema y "Pulsar Tab para resaltar
cada ítem" en Safari (o se use Opción+Tab). Repetir los pasos 3 a 8 de M1 sin lector de
pantalla y comprobar que se ve el anillo de foco.

**Fuera del alcance de QA:** Caso 2 (que ningún distractor sea correcto en otra variante),
Caso 3 (que la explicación diga el porqué), Caso 10 (progresión pedagógica) y Caso 11
(inglés americano y nivel A2). Los dictamina `07-review.md`, que `language-auditor` escribe
en paralelo. Al momento de este reporte no tiene commit.

**Límites de lo verificado:** el navegador real fue Firefox headless (viewport emulado,
sin táctil). La red se observó con WebDriver BiDi, no con las DevTools de Chrome. La tabla
de la pág. 3 del material (imagen) no se comparó, por falta de OCR.

Artefactos de la verificación (scratchpad de la sesión, fuera del repo): logs del gate, de
las mutaciones, de los builds de borde y de los recorridos BiDi, los scripts usados y 11
capturas a 360 px.

## Ronda 2

- HEAD verificado: `768500d5fd73ae465f2fc9e356a9437891140b04` (`768500d`) · Fecha: 2026-11-29
- Commits nuevos desde la ronda 1 (`9b61b3b`): `60de9d9` (reportes de la ronda 1),
  `e1c67b7` (contenido: hallazgos de la auditoría lingüística) y `768500d` (código: H1 a H4).
- Método: el mismo de la ronda 1, en una copia limpia nueva (`git archive 768500d`: 91
  archivos, igual a `git ls-tree -r 768500d`) con `npm ci` propio. Las mutaciones se
  restauraron y `diff -r` de `src/` contra el repo salió vacío. En el repo no se ejecutó
  npm ni next.

**Veredicto de la ronda 2: rojo, solo por M1 y M2.** H1 a H4 quedan cerrados con
evidencia, no hay hallazgos nuevos y ningún caso falla en lo que QA puede verificar. Lo
único que impide el verde son las dos verificaciones manuales (lector de pantalla y teclado
del móvil), que hará una persona. Si salen favorables, el reporte pasa a verde.
Nota para Jonattan sobre el Caso 14: la corrección de H1 cambia una línea de aserción de un
test de FEAT-001. QA la juzga equivalente y no relajada (abajo), pero la letra del Caso 14
solo prevé adaptar ejemplos válidos, así que la aceptación es tuya.

### Estado de los hallazgos de la ronda 1

| # | Estado | Evidencia |
|---|---|---|
| H1 | **Cerrado** | Entrada `objectives: [{ id: "O1", description: "" }]` y ruta esperada `objectives[0].description` (`activity.test.ts:134-150`). Dos tests nuevos (`activity.test.ts:468-481`). Mi mutación de la ronda 1 (`description: z.string()`, ahora en `activity.ts:62`) da `2 failed \| 193 passed`: el test de FEAT-001 y el nuevo. Mutación propia adicional, que quita solo el recorte de espacios (`z.string().min(1, ...)`): `1 failed`, en el test nuevo con `"   "`. Juicio sobre el Caso 14 en la sección siguiente |
| H2 | **Cerrado** | Tests con `["farther", "further"]` y `["more colorful", "more colourful"]` (`answers.test.ts`, `QuizView.test.tsx`), en la retroalimentación y en "Para repasar". Mi mutación (`answerKey[length-1]`, ahora en `answers.ts:40`) da `3 failed \| 192 passed`, lo que dice el maker |
| H3 | **Cerrado** | `src/content-schema/answer-normalization.ts` es la única normalización: `answers.ts` la reexporta, y un test afirma que es la misma función. Volver a la clave vieja (`trim` + espacios + minúsculas) da `1 failed`; quitar `’` de la normalización compartida da `3 failed` (corrección y opciones a la vez). Validador real sobre el contenido: `it's`/`it’s` → `items[0].options[2].text: opción repetida: "it’s"`; `THAN` + espacio duro frente a `than` → repetida; efecto aceptado, `Nothing.` frente a `Nothing` (art-1 q2) → repetida; `thann` frente a `than` → válido (no hay coincidencia aproximada) |
| H4 | **Cerrado como desviación justificada** (el anuncio real queda en M1) | La afirmación del maker es cierta: con `aria-invalid` en el radio, `npx eslint --max-warnings=0 src/engines/quiz/QuizView.tsx` sale con exit 1 (`aria-invalid is not supported by the role radio ... jsx-a11y/role-supports-aria-props`). En aria-query 5.3.2, `radio` no admite `aria-invalid` y `radiogroup` sí. DOM en vivo en Firefox tras Comprobar sin elegir, en las dos actividades: `role="radiogroup"`, `aria-invalid="true"`, `aria-labelledby` apunta al `legend` y da como nombre el enunciado ("How much did Sofía pay for the street art tour?", "Which sentence is correct?"), el `fieldset` sin `aria-describedby`, 3 de 3 radios con `aria-describedby` hacia "Elige una opción antes de comprobar.", 0 radios con `aria-invalid` y el foco en el primer radio. Al elegir una opción, `aria-invalid`, el aviso y los `aria-describedby` desaparecen. Mutaciones: quitar el `aria-invalid` del grupo o el `aria-describedby` del radio → la suite falla. **Juicio:** cumple la intención de la §5 (el foco cae en el primer control, el aviso queda vinculado a lo que tiene el foco y el estado inválido se expone en el único lugar que ARIA 1.2 admite, sin leerse dos veces). Si los lectores dicen "no válido" al entrar al grupo no se puede ver sin un lector real: M1 |
| Pregunta abierta de la ronda 1 (q12, `colourful`) | Resuelta en `e1c67b7` (la dictamina 07-review) | `answerKey: ["more colorful"]` y la retroalimentación ya no escribe la forma británica. `grep` de grafías británicas en `content/`: 0. El test temporal confirma que `more colourful` se rechaza. Desde aquí, el riesgo que describía H2 solo aplicaría a q16 (`further`), y queda cubierto por los tests nuevos |

### Caso 14: ¿el cambio de H1 es equivalente, más fuerte o más débil?

- **Qué cambió.** `git diff c4dfe8e 768500d` de los 7 tests de FEAT-001: la única línea de
  aserción borrada es `"objectives[0]",`, que pasa a `"objectives[0].description",`. Las
  demás líneas borradas son entradas (forma vieja de ítems y objetivos) y dos `import`.
  Nota de método: el chequeo de identidad de la ronda 1 (las líneas con `expect`, `toEqual`,
  `field:` y similares siguen idénticas: `activity.test.ts` 88/88, `not-found` 10/10,
  `validate-content` 37/37, `check-dependencies` 34/34, `check-no-anthropic` 79/79,
  `gate-workflow` 17/17, `page.test.tsx` 7/8 por el `import`) no ve los elementos de una
  lista esperada partida en varias líneas. Por eso en esta ronda lo completé con la lista de
  todas las líneas borradas. En la ronda 1 esa lista no tenía ninguna línea de aserción.
- **Equivalente en la regla.** En `c4dfe8e` el objetivo era un texto, y su ruta,
  `objectives[0]`. Desde ADR-0004 el texto vive en `objectives[0].description`. El test
  sigue comparando la lista exacta de campos (`toEqual`) y la entrada vuelve a caer en la
  regla de texto vacío, como en FEAT-001. Control de la ronda 1: en `c4dfe8e`, la mutación
  `z.array(z.string())` sobre `objectives` hacía fallar este test. En `768500d`, la mutación
  equivalente (`description: z.string()`) lo hace fallar de nuevo. En `9b61b3b` no fallaba.
- **Más fuerte en conjunto.** La ruta exacta `objectives[0].description` ya no acepta un
  rechazo por tipo, como sí pasaba con `objectives[0]` en `9b61b3b`. Además, el test nuevo
  afirma el mensaje (`no puede estar vacío`) para `""`, `"   "` y `" \t"`, y detecta una
  mutación que en `c4dfe8e` tampoco se habría detectado (quitar el recorte de espacios
  solo en el objetivo). El otro test nuevo confirma que la forma vieja (texto suelto) se
  rechaza con su campo.
- **Debilitamiento encontrado:** ninguno.

### Regresión

| Verificación | Comando o método | Resultado |
|---|---|---|
| Gate completo | En la copia: `npm ci` y `npm run gate` | PASA: `npm ci` exit 0, `found 0 vulnerabilities`. Gate exit 0, con los 8 pasos en orden y las mismas salidas de la ronda 1 (`Dependencias: todas... aprobadas`, `Guardrail ADR-0001: sin dependencias ni referencias...`, `Contenido válido: 2 archivo(s)`, lint sin salida, `✓ Types generated successfully`, `Test Files 14 passed (14)`, **`Tests 195 passed (195)`** (8 más que en la ronda 1), build con `● /actividades/art-1-museum-or-murals` y `● /actividades/art-2-comparatives-superlatives`, y `Guardrail ADR-0001 (build): sin referencias...`) |
| Batería de mutaciones de la ronda 1, adaptada al código movido | Las mutaciones de los Casos 2, 4 (ahora sobre `answer-normalization.ts`), 5, 6, 9, 10 y 14, y dos de H4, todas contra la suite completa | PASA: las 30 detectadas. Con las 5 de H1 a H3: 35 de 35 |
| Casos negativos sobre el contenido real | Las 27 variantes de la ronda 1 regeneradas desde el contenido nuevo, más 3 de H3, con `node scripts/validate-content.ts` | PASA: 28 rechazadas con archivo y campo; `content/` vacío y "difiere en una letra" pasan, como se espera |
| Caso 1 | `jq` sobre `content/*/activity.json` | PASA: art-1 tiene `A2`, `individual-game`, `O1, O2`, público, 8 ítems y 9 a 11 min; art-2 tiene `A2`, `individual-game`, `O3, O4`, público, 16 ítems y 11 a 13 min |
| Caso 10 | `jq` por objetivo y lectura de claves y opciones | PASA: O1 5, O2 3, O3 10 y O4 6. Los mínimos de O3 no cambian (6 comparativos, 4 superlativos, 3 con cambio ortográfico, 3 irregulares); q12 queda con `answerKey: ["more colorful"]`. O4 conserva q4 (superlativo + `of`) y q5 (`prefer ... than`) |
| Caso 12 | Script de n-gramas contra el `pdftotext` del material (243 campos, 2496 palabras); los 16 patrones privados sobre el árbol, `git log -p --all` (22 commits), los mensajes y `.next` | PASA: 0 secuencias de 8, 7, 6 ni 5 palabras. 0 coincidencias del nombre de la organización, sus contactos, el enlace de Drive o el id del video. Lo único que aparece son los nombres genéricos de dominio que este mismo reporte lista como patrones buscados (`drive.google`, `youtube.com`...), el nombre de archivo del material y "WhatsApp" en el código de Next. `git ls-files materials/` sale vacío |
| Caso 13 | `grep` del chunk nuevo del motor; `network.beforeRequestSent` en 6 recorridos completos | PASA: el chunk del motor (18 525 bytes) tiene 0 `fetch(`, XHR, WebSocket, `sendBeacon`, `EventSource` y URLs absolutas. En los 6 recorridos, 0 solicitudes en la fase de juego; solo cargas y recargas del mismo origen |
| Casos 5, 6, 7 y 8 en el navegador | Recorrido BiDi solo con teclado a 360x740 de las dos actividades, 6 veces | PASA en las 6: 24 de 24 ítems con el foco en "Correcto" o "Incorrecto" según lo esperado; `:focus-visible` de 3 px en cada paso; "Acertaste 4 de 8" y "8 de 16" con 4 y 8 en repaso; Repetir deja todo vacío; doble Enter y escritura en el campo bloqueado sin efecto; releer conserva la opción y el texto; 0 desbordes horizontales; opciones y botón de 49 px, `summary` de 70 px; recarga → pantalla inicial |
| Aviso de vacío en el escrito | El mismo recorrido, DOM en vivo | PASA: `aria-invalid="true"` y `aria-describedby` que apunta al enunciado y a "Escribe tu respuesta antes de comprobar."; `  .  ` muestra el mismo aviso y no comprueba |
| Contenido real en todas las fases | Test temporal en la copia (borrado después) | PASA, 8 de 8: ids únicos; los 14 ítems de opción múltiple con `radiogroup`, con `aria-invalid` en vacío y con aviso en todos sus radios; todo mal da 0 de N y todo bien (MAYÚSCULAS, espacios y punto) da N de N; de 10 a 13 errores típicos por ítem escrito, ninguno aceptado |
| Inglés sin marcar y grafías británicas | Los mismos scripts de la ronda 1 | PASA: 0 grafías británicas. Las únicas coincidencias de inglés sin marcar son "mural", que también es palabra española |

### Falso positivo descartado: error de hidratación

En el primer recorrido de esta ronda la consola registró
`Hydration completed but contains mismatches.`. No viene de la app:

1. Cargar `/`, las dos actividades y el 404 desde cero, más Empezar y Comprobar: 0 entradas.
   Una secuencia dirigida de 9 pasos (recargas con pregunta abierta, con opción elegida, con
   `details` abierto y con texto escrito): 0 entradas. Cuatro recorridos completos más: 0.
2. Se reproduce solo con un perfil de Firefox nuevo y queda etiquetado en la fase `inicio`,
   antes de la primera navegación a la app.
3. Con otro perfil nuevo y sin visitar la app, `browsingContext.getTree` muestra la página
   de inicio predeterminada del Firefox de Fedora (`https://fedoraproject.org/start/`). La
   entrada `error: Hydration completed but contains mismatches.` llega con el `context` de
   esa página.

Conclusión: lo emite la página de inicio del navegador del entorno de prueba. En la app, 0
errores de consola. Sin hallazgo.

### Hallazgos nuevos (ronda 2)

Ninguno.

### No verificado (ronda 2)

Sigue pendiente; lo hará una persona. QA no lo da por bueno. El procedimiento base es el
de M1 y M2 de la ronda 1, con estas adiciones:

**M1 (Caso 5 e idioma), ahora también lo que depende de H4.** Con NVDA + Firefox o Chrome,
VoiceOver + Safari o TalkBack + Chrome, sobre `next start` de `768500d`:

1. Al entrar con Tab al grupo de opciones de una pregunta de opción múltiple. **Esperado:**
   se anuncia como grupo de botones de opción (*radio group*) y su nombre es el enunciado
   en inglés, leído con voz inglesa.
2. Comprobar sin elegir. **Esperado:** el foco va al primer radio y se oye su texto, "botón
   de opción, no marcado, 1 de 3" o equivalente, y "Elige una opción antes de comprobar.",
   **una sola vez**. Deseable: que el grupo se anuncie como "no válido". Si un lector no lo
   dice pero sí lee el aviso, PASA con nota; si no lee el aviso, FALLA.
3. Desde "Comprobar", Mayús+Tab de vuelta al grupo sin elegir (el foco cae en el último
   radio). **Esperado:** también se lee el aviso.
4. Elegir una opción con las flechas. **Esperado:** el aviso ya no se lee.
5. Siguen vigentes los pasos de la ronda 1: "Pregunta k de N" tras Empezar o Siguiente;
   "Correcto" o "Incorrecto" anunciado sin buscarlo tras Comprobar; el aviso de vacío en el
   campo escrito ("no válido" + enunciado + aviso); "Resultado" y "Acertaste X de 16."; los
   fragmentos en inglés con voz inglesa y "(espacio en blanco)" con voz española.

**M2 (Caso 8): sin cambios.** Teclado de un móvil real (Android con Chrome e iPhone con
Safari): el campo queda visible al escribir, sin zoom ni autocorrección; la tecla de acción
comprueba; releer no borra lo escrito; al girar no se pierde nada.

**M3 (opcional): sin cambios.** El recorrido con teclado en Chrome y Safari. En esta ronda
se repitió 6 veces en Firefox 160.

**Fuera del alcance de QA:** Casos 2 (variantes), 3 (calidad de la explicación), 10
(progresión) y 11. Los dictamina `07-review.md`, que `language-auditor` escribe en paralelo.

**Límites:** los mismos de la ronda 1 (Firefox headless con viewport emulado y sin táctil;
red observada con WebDriver BiDi; la tabla en imagen del material no se comparó).

## Ronda 3 (pasada final antes de la PR)

- HEAD verificado: `0595d99ecf55e6c8367c08759d0127b73ebc6af6` (`0595d99`) · Fecha: 2026-11-29
- Commits desde la ronda 2 (`768500d`): `049d446` (reportes de la ronda 2), `4972738` (dos
  textos de art-2 y decisiones en `01-spec.md`), `9c46361` (aprobación final de
  `07-review.md`) y `0595d99` (M1 y M2 aplazadas en `01-spec.md`).
- No hay cambios de código: `git diff --stat 768500d HEAD -- src/ scripts/` sale vacío. En
  `content/` solo cambian dos textos de art-2: la segunda oración de `instructions` y la
  retroalimentación de q12.
- Método: el mismo, en una copia limpia nueva (`git archive 0595d99`: 91 archivos, igual a
  `git ls-tree`) con `npm ci` propio. Al final, `diff -r` de `src/` y `content/` entre la
  copia y el repo sale vacío. En el repo no se ejecutó npm ni next.

**Veredicto final de QA: verde con riesgo aceptado.** Todo lo que QA puede verificar pasa
en `0595d99`. **M1 (lector de pantalla) y M2 (teclado de un móvil real) no se hicieron:**
Jonattan las aplazó como riesgo aceptado hasta FEAT-003 (`01-spec.md`, "Decisiones durante
la producción"). Por eso los Casos 5 y 8 quedan verificados solo en parte, y FEAT-002 no
debe desplegarse hasta que M1 y M2 pasen. Hay un hallazgo nuevo de severidad Baja (H5)
que no bloquea y queda abierto.

### Estado de hallazgos y decisiones

| # | Estado |
|---|---|
| H1 a H4 | Cerrados en la ronda 2. Desde entonces no cambió el código |
| Caso 14 (cambio de una línea de aserción de FEAT-001, H1) | Cerrado: Jonattan lo aceptó como equivalente y más estricto (`01-spec.md`, "Decisiones durante la producción") |
| M1 y M2 | No verificado: aplazado por Jonattan (riesgo aceptado, `01-spec.md`). Procedimiento abajo, para FEAT-003 |
| H5 | **Nuevo, Baja, abierto.** Ver "Hallazgo nuevo" |

### Verificaciones de la ronda 3

| Verificación | Comando o método | Resultado |
|---|---|---|
| Gate completo | En la copia: `npm ci` y `npm run gate` | PASA: `npm ci` exit 0, `found 0 vulnerabilities`. Gate exit 0, con los 8 pasos en orden: `Dependencias: todas las de package.json están aprobadas...`; `Guardrail ADR-0001: sin dependencias ni referencias...`; `Contenido válido: 2 archivo(s) de actividad revisado(s).`; lint sin salida; `✓ Types generated successfully`; `Test Files 14 passed (14)`, `Tests 195 passed (195)`; build con `● /actividades/art-1-museum-or-murals` y `● /actividades/art-2-comparatives-superlatives`; `Guardrail ADR-0001 (build): sin referencias...` |
| Caso 1 | `jq` sobre `content/*/activity.json` | PASA: art-1 tiene `A2`, `individual-game`, `O1, O2`, público, 8 ítems y 9 a 11 min. art-2 tiene `A2`, `individual-game`, `O3, O4`, público, 16 ítems y 11 a 13 min |
| Caso 10 | `jq` por objetivo, claves y opciones correctas | PASA: O1 5, O2 3, O3 10 y O4 6. O3: `older`, `tallest`, `bigger`, `easiest`, `nicer`, `more colorful`, `most famous`, `better`, `worst`, `farther/further` (6 comparativos, 4 superlativos, 3 con cambio ortográfico, 3 irregulares). O4 sigue con q4 (`in`, no `of`) y q5 (`to`, no `than`) |
| Caso 11 (búsqueda mecánica; la dictamina 07-review) | `grep` de grafías británicas (`colour`, `favour`, `centre`, `grey`, `-ise`, etc.) sobre `content/` | PASA: 0 coincidencias. La retroalimentación nueva de q12 explica que la ortografía británica "sí lleva `u`", sin escribir la forma británica. `07-review.md` en HEAD: "Aprobado" sobre los mismos blobs (art-1 `3c80881`, art-2 `292da6c`) |
| Caso 12 | Script de n-gramas contra el `pdftotext` del material (243 campos, 2523 palabras); los 16 patrones privados sobre `content/`, `git log -p --all` (26 commits), mensajes y ramas | PASA: 0 secuencias de 8, 7, 6 ni 5 palabras. 0 coincidencias del nombre de la organización, sus contactos, el enlace de Drive o el id del video. En el historial solo aparecen los nombres genéricos de dominio que este reporte lista como patrones buscados (en los commits `60de9d9` y `049d446`, solo en `05-qa-report.md`; 0 URLs con ruta) y el nombre de archivo del material. `git ls-files materials/` sale vacío |
| Instrucción nueva de art-2 | `curl` del HTML servido y DOM en vivo en Firefox | PASA: se muestra completa ("...Escribe en el espacio en blanco únicamente lo que falta; si *the* está inmediatamente antes de ese espacio, no lo vuelvas a escribir...") con `<i lang="en" translate="no">the</i>`, en `<html lang="es">`. A 360 px: `scrollWidth=348=clientWidth` |
| Retroalimentación de q12 | DOM en vivo: una vez con `more colourful` (falla) y otra con `  More Colorful. ` (acierta); captura a 360 px | PASA: el foco va a `h3` "Incorrecto" o "Correcto". Al fallar: "Tu respuesta: `more colourful`" y "Respuesta correcta: `more colorful`" en `<span lang="en" translate="no">`. El texto nuevo se muestra completo; `Colorful`, `more`, `-er`, `more colorful` y la `u` (dos veces) van en `<i lang="en" translate="no">` (sobre la `u`, ver H5). El enunciado va en `<p lang="en">` y el campo con `lang="en"`. Sin desborde |
| Resultado de art-2 | El mismo script: opción 0 en cada opción múltiple (2 de 6 correctas, según `jq`), `zzz` en los escritos y q12 mal o bien | PASA: "Acertaste 2 de 16." con q12 en "Para repasar", y "Acertaste 3 de 16." sin q12. Coincide con lo esperado |
| Recorrido con teclado de art-2 a 360x740 | Driver BiDi de las rondas 1 y 2 | PASA: 16 de 16 ítems con el foco en "Correcto" o "Incorrecto" según lo esperado; `:focus-visible` de 3 px en cada paso. Aviso de vacío en opción múltiple (`radiogroup`, `aria-invalid="true"`, nombre "Which sentence is correct?", aviso en 3 de 3 radios) y en el campo escrito (`aria-invalid="true"` + aviso). `  .  ` no comprueba; releer conserva la opción y el texto; "Acertaste 8 de 16." con 8 en repaso; Repetir deja todo vacío; recarga → inicio. 0 desbordes; opciones y botón de 49 px |
| Caso 13 | `network.beforeRequestSent` durante el recorrido | PASA: 0 solicitudes en la fase de juego; solo carga, recarga y medidas, del mismo origen |
| Contenido final en todas las fases | Test temporal en la copia (borrado después) | PASA, 8 de 8: los 24 ítems se muestran en pregunta, vacío y retroalimentación; todo mal da 0 de N y todo bien da N de N; ningún error típico aceptado (q12: 10 probados, incluido `more colourful`) |
| Consola | `log.entryAdded` | La app no generó ninguna entrada (el script de q12 se suscribió después de navegar). El driver completo registró `[inicio] error: Hydration completed but contains mismatches.`, el mismo falso positivo de la ronda 2: la página de inicio de Fedora en un perfil nuevo, antes de visitar la app |

### Hallazgo nuevo (ronda 3)

| # | Severidad | Hallazgo | Pasos para reproducir y evidencia |
|---|---|---|---|
| H5 | Baja | **Letras sueltas y sufijos marcados como inglés dentro de textos en español.** En `content/art-2-comparatives-superlatives/activity.json` hay letras sueltas entre comillas invertidas: `e`, `w`, `y`, `i` en el repaso (líneas 23-24); `g` (73 y 194); `y`, `i` (203); `e` (212); `u` dos veces (221, q12); `y` (230). También hay sufijos: `-er`, `-r`, `-st` (líneas 23-25, 63, 68, 73, 176, 194, 212 y 221). El motor los muestra como `<i lang="en" translate="no">` (verificado en vivo en q12: `i:u` dos veces). Un lector de pantalla con voz inglesa nombraría las letras en inglés dentro de una oración en español (`u` como "you", `y` como "why", `i` como "eye", `w` como "double u"). Además, podría leer el guion de `-er` como "minus" o "dash", duda que `language-auditor` dejó abierta para QA en `07-review.md` ("Dudas que no pude resolver", punto 4). En pantalla no afecta: la cursiva es correcta. **No verificado con un lector real** (M1 aplazada). **Corrección de QA:** las letras `e`, `g`, `i`, `u` e `y` ya estaban marcadas en `9b61b3b`; no lo señalé en las rondas 1 ni 2 | ``grep -n -o -E '`-?[A-Za-z]{1,2}`' content/art-2-comparatives-superlatives/activity.json``. En el navegador: art-2, pregunta 12, escribir `more colourful`, Comprobar e inspeccionar el panel; aparece `<i lang="en" translate="no">u</i>`. Sugerencia, que decide `learning-designer` con 07-review: dejar sin marcar las letras que se nombran en español ("sin u", "la y cambia por i") o escribir "la letra u", y confirmar en M1 cómo se leen los sufijos. No bloquea |

### No verificado: aplazado por Jonattan (riesgo aceptado, 01-spec)

M1 y M2 no se hicieron. Jonattan las aplazó hasta FEAT-003 (identidad visual), porque el
rediseño cambia el layout y obligaría a repetirlas. FEAT-002 no se despliega mientras
tanto. Este es el procedimiento completo, que reúne las rondas 1 a 3. Hay que correrlo
sobre el HEAD de FEAT-003, no sobre `0595d99`.

**M1. Lector de pantalla (Casos 5 y 7, idioma marcado, H4 y H5).**

1. En un clon del HEAD a verificar: `npm ci && npm run build && npx next start -p 3941`.
2. Probar con al menos una de estas combinaciones: NVDA + Firefox o Chrome (Windows),
   VoiceOver + Safari (macOS o iOS), TalkBack + Chrome (Android).
3. Abrir `http://localhost:3941/actividades/art-2-comparatives-superlatives`. Tab hasta
   "Empezar" y Enter. **Esperado:** "Pregunta 1 de 16, encabezado".
4. Tab al grupo de opciones. **Esperado:** se anuncia como grupo de botones de opción y su
   nombre es el enunciado, con voz inglesa. "(espacio en blanco)" se lee con voz española.
5. Tab a "Comprobar" sin elegir y Enter. **Esperado:** el foco va al primer radio y se oye
   su texto, "no marcado, 1 de 3" o equivalente, y "Elige una opción antes de comprobar.",
   una sola vez. Deseable: "no válido" para el grupo. Si el lector no dice "no válido" pero
   sí el aviso, PASA con nota; si no lee el aviso, FALLA.
6. Desde "Comprobar", Mayús+Tab sin elegir (cae en el último radio). **Esperado:** también
   se lee el aviso. Al elegir con las flechas, el aviso deja de leerse.
7. Elegir una opción incorrecta, Tab a "Comprobar" y Enter. **Esperado:** "Incorrecto,
   encabezado", sin mover nada. Con flecha abajo: "Tu respuesta: ...", su explicación,
   "Respuesta correcta: ..." y la explicación de la correcta. Las palabras en cursiva suenan
   con voz inglesa.
8. Pregunta 7 (escrita): Enter con el campo vacío. **Esperado:** "Tu respuesta, editar, no
   válido" + el enunciado + "Escribe tu respuesta antes de comprobar."
9. H5: en el repaso ("Releer el texto") y en la retroalimentación de q9, q10, q11 y q12,
   escuchar cómo se leen `-er`, `-r` y `-st` y las letras `e`, `w`, `y`, `i`, `g` y `u`.
   **Registrar** si suenan como letras inglesas o si el guion se lee como "minus"/"dash", y
   pasarlo a `learning-designer`.
10. "Ver resultado". **Esperado:** "Resultado" y después "Acertaste X de 16."
11. Criterio de PASA: los pasos 3, 5, 7, 8 y 10 se anuncian sin buscar con el cursor de
    lectura. Si alguno falla, el plan B del diseño es una región `role="status"`.

**M2. Móvil real (Caso 8).**

1. `npx next start -H 0.0.0.0 -p 3941` y abrir `http://<IP-de-la-máquina>:3941` desde un
   Android (Chrome) y un iPhone (Safari) en la misma red, en vertical (360 a 414 px).
2. art-2, pregunta 7: tocar el campo. **Esperado:** el campo y el enunciado quedan visibles
   sobre el teclado mientras se escribe; iOS no hace zoom al enfocar; no hay
   autocorrección, mayúscula automática ni sugerencias que corrijan la ortografía.
3. Tecla de acción del teclado ("Listo" o "Ir"). **Esperado:** comprueba, y el resultado
   queda visible o a un desplazamiento.
4. Con texto escrito y sin comprobar: tocar "Releer el texto", desplazarse y cerrarlo.
   **Esperado:** el texto sigue en el campo.
5. Girar a horizontal y volver. **Esperado:** sin scroll horizontal y sin perder la respuesta.
6. Si el teclado tapa el campo: `viewport.interactiveWidget = "resizes-content"`.

**M3 (opcional).** El recorrido con teclado en Chrome y Safari (en Safari, activar la
navegación con Tab). En Firefox 160 se hizo en las tres rondas.

### Resumen final por caso (HEAD `0595d99`)

| Caso | Estado final |
|---|---|
| 1 | Verificado |
| 2 | Verificado (parte de QA); variantes: 07-review aprobado |
| 3 | Verificado (parte de QA); calidad de la explicación: 07-review aprobado |
| 4 | Verificado |
| 5 | Verificado en parte (texto, explicación, respuesta correcta, bloqueo, foco). **Anuncio con lector: No verificado, aplazado por Jonattan (M1)** |
| 6 | Verificado |
| 7 | Verificado en Firefox (teclado y foco visible). Lector y otros navegadores: M1 y M3 |
| 8 | Verificado en parte (360 px sin desborde, releer sin perder respuestas). **Teclado del móvil: No verificado, aplazado por Jonattan (M2)** |
| 9 | Verificado |
| 10 | Verificado (parte de QA); progresión: 07-review aprobado |
| 11 | Búsqueda mecánica limpia; lo dictamina 07-review (aprobado) |
| 12 | Verificado |
| 13 | Verificado |
| 14 | Verificado; el cambio de aserción lo aceptó Jonattan |

**Límites:** los de las rondas anteriores (Firefox headless con viewport emulado y sin
táctil; red observada con WebDriver BiDi; la tabla en imagen del material no se comparó).
