# FEAT-004 — Revisión lingüística y pedagógica (Entrega 1, ronda 1)

> Lo llena `language-auditor`, nunca el autor, con la rúbrica de
> `docs/standards/calidad-contenido.md`. Los hallazgos se verifican antes de aplicarse.

- Contenido revisado: `content/art-1-museum-or-murals/activity.json` y
  `content/art-2-comparatives-superlatives/activity.json` (títulos, instrucciones, 4 objetivos,
  52 retroalimentaciones y el resumen de art-2), `src/engines/shared/ui-text.ts` y
  `src/app/_lib/ui-text.ts` · Rama `feat/FEAT-004-material-didactico-arte` @ `a0b0dde` ·
  Fecha: 2026-11-29 · Ronda 1
- Variante de inglés aplicada: americano (ADR-0003)
- Fuera de esta revisión: bloques, tarjetas y art-3 (Entrega 2); estilos, foco y lector de
  pantalla (`qa-engineer`, `ui-designer`).

## Resumen

**Aprobado: 0 bloqueantes, 0 mayores y 12 menores.** El inglés es correcto, americano y
natural. La prosa no usa ninguna palabra fuera de la lista oficial A2 Key, salvo las palabras
de arte que se estudian, el metalenguaje de la lista cerrada, nombres de idiomas o
nacionalidades y `completely`, que es B1 (H5). Cada retroalimentación explica el mismo porqué que la original. Las 8 citas en
español nombran un calco y cumplen la opción B. Los ítems y la lectura no cambiaron (verificado
por script). Los menores se concentran en cuatro puntos: una pista que adelanta la respuesta de
q6 (H1), dos nombres para el hueco (H3), un título que el motor deja con dos signos de dos
puntos seguidos (H4) y unas pocas palabras B1 que son cognados transparentes (H5, H11, H12).

## Método y evidencia

1. **Caso 3, por script** (`python3 -I` contra `git show 03f9867:content/…`): con las
   retroalimentaciones quitadas, `items` es idéntico en las dos actividades (`True`). La lectura
   de art-1 es idéntica (título y párrafos). Solo cambió `supportText.lang` por `kind` (`en` →
   `reading`, `es` → `summary`). `level`, `audience`, `format` y `estimatedMinutes` no cambiaron.
2. **Retroalimentación una por una**: cada texto nuevo, comparado con el original en español
   (tabla «Comparación con la original»).
3. **Nivel.** El English Vocabulary Profile en línea no se pudo consultar desde esta sesión:
   Cambridge Dictionary y Oxford Learner's respondieron 403 y englishprofile.org, 404. Usé las
   listas oficiales de Cambridge English, que se actualizan con el English Vocabulary Profile y
   el Cambridge Learner Corpus: *A2 Key Vocabulary List* (agosto de 2025) y *B1 Preliminary
   Vocabulary List* (agosto de 2025), extraídas con `pdftotext`. La lista B1 repite las palabras
   A2 (`correct (adj)`, `wrong (adj)`), así que una palabra que está en B1 y no en A2 Key la
   trato como B1.
4. **Barrido de la prosa**: comparé con A2 Key toda palabra fuera de las marcas `` `…` `` y
   `«…»` de título, instrucciones, objetivos, resumen y retroalimentaciones. Fuera de la lista
   quedan solo: palabras de arte (`abstract`, `frame`, `mural(s)`, `portraits`, `sculpture`), el
   metalenguaje de la lista cerrada (`comparative`, `superlative`, `consonant`, `vowel`) y nombres
   de idiomas o nacionalidades (`American`, `British`, `English`, `Spanish`). `completely` pasa el
   barrido por `complete (v)`, pero es B1 (H5).
5. `npm run validate:content` → `Contenido válido: 2 archivo(s) de actividad revisado(s).`
6. `grep` de grafías británicas (`colour`, `favourite`, `centre`, `neighbour`, `practis…`, etc.)
   en el contenido y en los dos `ui-text.ts` → ninguna.
7. R2 adelantado al resumen: el resumen, los objetivos y las instrucciones de art-2 no contienen
   `older`, `tallest`, `bigger`, `easiest`, `nicer`, `more colorful` ni `most famous` (0
   apariciones de cada una). Solo coinciden los irregulares (`better`, `worst`, `farther`), que
   el principio 4 del spec permite.

### Criterio de nivel aplicado a palabras fuera de A2 Key

- **Objeto de estudio** (palabras de O2 que ya están en la lectura, el enunciado o las opciones
  del mismo ítem): no son vocabulario de la instrucción, así que no hay hallazgo (ver «Dudas»,
  punto 1).
- **Cognado transparente para hispanohablantes** (`incorrect`, `exist`, `material`,
  `completely`…): **menor**. El descriptor A2 de comprensión lectora general del MCER admite
  "a proportion of shared international vocabulary items", y el sentido no depende de esa
  palabra. Recomiendo cambiarlo para cumplir el punto 1 del criterio del spec.
- **Palabra no cognada en la prosa de una instrucción**: **mayor** (rúbrica, criterio 4). No
  encontré ninguna.

Para Jonattan: una lectura literal del punto 1 del spec ("Fuera de esa banda solo entra la
lista cerrada de metalenguaje") haría mayores a H3, H5, H11 y H12, y el veredicto pasaría a
rechazado. Los califico como menores por el descriptor citado, porque los textos fijos se leen
(uso receptivo) y porque cada palabra se entiende por su equivalente en español.

## Hallazgos

| # | Ítem/ubicación | Severidad | Problema | Corrección propuesta | Evidencia | Respuesta del autor | Estado |
|---|---|---|---|---|---|---|---|
| H1 | art-2 `q5`, opción `to` (correcta), `feedback`, línea 132 | Menor (prioritario) | La segunda oración, "You can also say `I like murals more than museum paintings`.", reproduce casi literal la opción correcta de q6, "I like murals more than paintings." (línea 163), que es el ítem siguiente. El motor muestra la retroalimentación de la opción correcta con cualquier respuesta, así que todos los alumnos leen la respuesta de q6 justo antes de q6. Así q6 mide si el alumno encuentra el ejemplo, que es el defecto que el spec diagnosticó en el repaso (R2, principio 4). Viene de FEAT-002 ("Con la misma idea también puedes decir…") | Mismo patrón con otros sustantivos, los del resumen: "With `prefer`, the second thing comes after `to`: `I prefer murals to museum paintings`. You can also say `I like parks more than museums`." (o quitar la segunda oración). Conviene corregirlo en esta entrega; como máximo, en la Entrega 2: el script del Caso 8 solo revisa tarjetas y resumen, así que no lo detectaría | `activity.json:132` y `:163`; `src/engines/quiz/Feedback.tsx:24-29` y `:46-55` (la retroalimentación de la opción correcta se muestra siempre); `01-spec.md`, R2 y principio 4 | — | Abierto |
| H2 | art-2 `instructions`, línea 3: "Use the word in ( ) after the space." | Menor | (a) "( )" es un símbolo, no una palabra. Un lector de pantalla con la puntuación por omisión puede no leerlo y anunciar "Use the word in after the space" (hipótesis; la verifica QA con lector, Casos 4 y 12). (b) "Use the word" no dice qué hacer con la palabra: hay que deducirlo de la oración anterior. El punto 3 del criterio del spec pide el ejemplo primero | Cambiar solo esa oración: "In others, you see a word after the space, like `(dark)`. Write its comparative or superlative." La instrucción completa queda: "Read the review. Then answer the questions. In some questions, you choose an answer. In others, you see a word after the space, like `(dark)`. Write its comparative or superlative. Write only what is missing. If `the` is just before the space, do not write it again. Spelling is important, so look at your answer again before you choose Check. You can answer each question only once. You can read the review again at any time." `dark` es el ejemplo del resumen, no la pista de ningún ítem (R2) | `src/engines/quiz/PromptText.tsx:20` (la pista se pinta como `` ` (${hint})` `` después del hueco); `01-spec.md`, criterio de nivel, punto 3 | — | Abierto |
| H3 | `src/engines/shared/ui-text.ts:27`, `blank: "(blank)"`, frente a las instrucciones de art-2: "after the space", "just before the space" | Menor | Dos palabras para lo mismo: quien usa lector oye "the space" en las instrucciones y "(blank)" en cada enunciado (criterio de nivel, punto 5: una palabra para cada cosa). FEAT-002 tuvo el mismo defecto (H9, menor) y se resolvió alineando los textos. Nivel: `space (n)` está en A2 Key, y B1 Preliminary trae justo este uso ("write in the spaces"). `blank` como sustantivo no está en ninguna de las dos listas: B1 solo tiene `blank (adj)`, "a blank piece of paper" | `blank: "(space)"`, y "space" se queda en las instrucciones. Cambia el literal en `QuizView.test.tsx`. Dueños: `software-engineer` y `ui-designer` (texto) | A2 Key 2025: `space (n)`. B1 Preliminary 2025: `space (n)` "• write in the spaces"; `blank (adj)` "• a blank piece of paper". `docs/features/FEAT-002-arte-y-expresion-creativa/07-review.md`, H9 | — | Abierto |
| H4 | art-2 `supportText.title`, línea 20: "Review: Comparatives and Superlatives" | Menor | El motor antepone "Read the text again:" al título, así que el alumno lee "Read the text again: Review: Comparatives and Superlatives": dos signos de dos puntos seguidos y el título de la actividad repetido (el h1 es "Comparatives and Superlatives: Art in the City"). Viene del español ("Releer el texto: Repaso: cómo comparar en inglés") | `"title": "Review"`. Se lee "Read the text again: Review", coincide con "Read the review" de las instrucciones y con la tarjeta de la pantalla inicial. `review (n)` está en A2 Key | `src/engines/quiz/QuizView.tsx:157-160`; `src/engines/shared/ui-text.ts:22`; título del repaso en `03f9867` | — | Abierto |
| H5 | art-2 `feedback`: q3, sus 3 opciones (líneas 86, 91 y 96); q14 (línea 239); q15 (línea 248). Ejemplos: "`Good` changes completely, so do not use `most` with it.", "`Bad` changes completely: …" | Menor | (a) `completely` es B1: está en B1 Preliminary y no en A2 Key. Es cognado (completamente), por eso es menor. (b) En las opciones `the most good` y `the goodest`, "changes completely, so do not use `most`" no dice el porqué, que es que `good` ya tiene su propio superlativo. (c) El resumen llama a estas palabras "different" (línea 26: "These words are different. Learn them: …"), y la retroalimentación usa otra descripción | q3, `the best`: "`Good` is different: `good`, `better`, `the best`. Rosa is better than everyone in her class, so use the superlative `the best`." q3, `the most good`: "`Good` has its own superlative, `the best`, so do not use `most` with it. Say `the best painter`, not `the most good painter`." q3, `the goodest`: "`Good` has its own superlative, `the best`, so it does not add `-est`." q14: "`Good` is different: `good`, `better`, `the best`. There are two exhibitions, so use the comparative: `better than`. Do not say `gooder` or `more good`." q15: ver H10 | A2 Key 2025: sin `completely`; sí `own (adj)` y `different (adj)`. B1 Preliminary 2025: `completely (adv)` | — | Abierto |
| H6 | art-2, resumen, párrafo 2 (línea 24): "Longer words like `expensive`: … Words like `busy` end in `y`." Retroalimentaciones de q12 (línea 221) y q13 (línea 230): "is a long word" | Menor | (a) Dos nombres para el mismo grupo: "longer words" y "long word". (b) Falta un ejemplo de dos sílabas. q13 llama "a long word" a `famous` (dos sílabas, 6 letras), pero el resumen solo muestra `expensive`, y quien cuenta letras no sabe en qué grupo va `famous`. `syllable` no sirve: no está en la lista cerrada ni en A2 Key ni en B1. (c) "Words like `busy` end in `y`." se lee como una afirmación general; el párrafo 1 dice "Some short words, like `hot`, end in …" | "Long words like `modern` and `expensive`: use `more` or `the most` (`more modern`, `the most expensive`). Some words, like `busy`, end in `y`. Change the `y` to `i` and add `-er` or `-est`: `busier`, `the busiest`." `modern` no aparece en ningún ítem, así que R2 se cumple | Líneas 23, 24, 221 y 230; `01-spec.md`, criterio de nivel, puntos 3 y 4; A2 Key 2025: `modern (adj)`; `syllable` no está en ninguna de las dos listas | — | Abierto |
| H7 | art-2 `q5`, opción `than`, línea 137: "It is like Spanish: «prefiero los murales a las pinturas», with «a», not «que»." | Menor (pulido) | Es correcto y se entiende, pero "It is like Spanish" dice que la estructura se parece al idioma. Lo que se quiere decir es que el español hace lo mismo | "It is the same in Spanish: «prefiero los murales a las pinturas», with «a», not «que»." | Juicio de hablante nativo; no es un error | — | Abierto |
| H8 | art-2 `q6`, opción "I like more the murals than the paintings.", línea 155: "This copies the Spanish word by word: «me gustan más los murales»." | Menor (duda de uso) | Con *copy*, la colocación habitual es "word for word" (al pie de la letra). "Word by word" subraya que se va palabra a palabra. La evidencia que encontré es mixta, porque las dos se usan para hablar de traducción literal, así que lo marco como duda y no como error. En cualquier caso, es una expresión idiomática que una oración A2 no necesita | "This sentence copies the Spanish: «me gustan más los murales»." | [italki, "word for word" vs "word by word"](https://www.italki.com/en/post/question-300566); [Wikipedia, *Literal translation*](https://wikipedia.com/wiki/Literal_translation) | — | Abierto |
| H9 | art-1 `q7`, opción correcta, línea 186: "Remember: you `prefer` one thing `to` another." | Menor | "Remember" da por hecho que esto ya se enseñó. En art-1 es la primera vez que se explica `prefer … to`; art-2 q5 lo enseña después. La original decía "Fíjate en la estructura" | "Look: you `prefer` one thing `to` another." | Original en `03f9867`; el inicio ordena las actividades por id, así que art-1 va antes que art-2 (`01-spec.md`, «Secuencia prevista») | — | Abierto |
| H10 | art-2 `q15`, línea 248: "… `The` is already in the sentence." | Menor | Las otras tres retroalimentaciones de superlativo con `the` antes del hueco dicen qué hacer: q8 (línea 185) "so write only `tallest`", q10 (línea 203) "so do not write it again" y q13 (línea 230) "so write `most famous`". En q15 la consecuencia queda implícita | Junto con H5: "`Bad` is different: `bad`, `worse`, `the worst`, not `the most bad`. It is one painting in the whole exhibition, so use the superlative. `The` is already in the sentence, so write only `worst`." | Líneas 185, 203, 230 y 248 | — | Abierto |
| H11 | `src/engines/shared/ui-text.ts:35`, `incorrect: "Incorrect"`, y `:43`, `reviewHeading: "Review these questions"` | Menor | Por encima de las listas A2: `incorrect (adj)` está en B1 Preliminary y no en A2 Key, y `review` solo aparece en las dos listas como sustantivo. Los dos son cognados transparentes (incorrecto, revisar), por eso es menor. Además, las instrucciones de art-1 nombran esa misma lista de otra manera: "the questions you got wrong" | `incorrect: "Wrong"` (A2 Key: `wrong (adj)`; coincide con "the questions you got wrong") y `reviewHeading: "Questions you got wrong"`. Si `ui-designer` prefiere un tono más suave que "Wrong", "Not correct" también es A2. Cambian literales de los tests | A2 Key 2025: `wrong (adj)`, `review (n)`, sin `incorrect`. B1 Preliminary 2025: `incorrect (adj)`, `review (n)`. art-1, `instructions`, línea 3 | — | Abierto |
| H12 | `src/app/_lib/ui-text.ts`: `homeIntro` (línea 20), `noActivities` (22), `notFoundText` (31) y `siteDescription` (16) | Menor | (a) Palabras por encima de A2 Key, todas cognadas: `material` (B1), `audio` (no está en ninguna lista), `appear` (B1) y `exist` (B1). (b) "games, audio and video" va sin coma serial, y todo el contenido la usa ("`mural`, `painting`, and `realistic`"; "a consonant, a vowel, and a consonant"): es puntuación inconsistente, que la rúbrica pone como ejemplo de menor. (c) "Made for adults who speak Spanish." es un participio con sentido pasivo, y el punto 2 del criterio pide evitar la voz pasiva. (d) Fuera de la rúbrica lingüística, para Jonattan: el inicio promete audio y video, que todavía no existen (D2 y D3). El texto en español prometía lo mismo ("juegos, audios y videos") | `homeIntro`: "Games and exercises to practice English, for adults who speak Spanish." Si Jonattan quiere conservar la promesa: "Games, audio, and video with exercises to practice English, for adults who speak Spanish." `noActivities`: "There are no activities here yet." `notFoundText`: "We cannot find this page. Maybe it moved." `siteDescription`, que no se ve en la página: la misma coma serial | A2 Key 2025: sin `material`, `audio`, `appear` ni `exist`; sí `game`, `exercise`, `adult`, `yet`, `find` y `maybe`. B1 Preliminary 2025: `material (n)`, `appear (v)`, `exist (v)`. `git show 03f9867:src/app/page.tsx`, línea 19 | — | Abierto |

Orden sugerido (Pareto): H1, H3, H4 y H2 afectan la medición o la comprensión; después H5,
H6, H11 y H12 (nivel y consistencia); H7 a H10 son pulido.

## Dudas de los makers: resolución

| # | Duda | Resolución | Hallazgo |
|---|---|---|---|
| 1 | `learning-designer`: palabras de arte por encima de A2 en la prosa (`mural`, `portraits`, `abstract`, `sculpture`, `frame`) | **Se aceptan.** (a) Son vocabulario de O2: el Caso 7 del spec lista `mural`, `sculpture`, `portrait` y `abstract`. (b) Cada aparición en la prosa repite una palabra que ya está en pantalla en la lectura, el enunciado o las opciones del mismo ítem: `frame` sale de la opción "A small painting in a frame" (q5); `sculpture`, de la opción de q5 y del enunciado de q8 ("ten sculptures"); `portraits`, de la lectura y del enunciado de q3; `abstract`, de la lectura y de las opciones de q3 y q4; `mural`, del título y la lectura. (c) El punto 1 del criterio regula el idioma de la instrucción, no el objeto de estudio. (d) `mural`, `abstract` y `sculpture` son cognados, y el descriptor A2 los admite. (e) En la Entrega 2, el glosario los presenta antes de la lectura (Caso 7). Condición: si una de estas palabras aparece en un texto nuevo sin estar en el contenido del ítem, se juzga como vocabulario de instrucción | — |
| 2 | Título de art-2, "Comparatives and Superlatives: Art in the City" | **Se acepta.** Es correcto y natural, con mayúsculas de título americanas. El subtítulo describe los ítems: murales, galerías, museos, parque, barrio. Dos términos de la lista cerrada aparecen sin ejemplo, pero el título es un rótulo, no un texto que explique, y el primer texto que explica (O3) trae el ejemplo ("like `hot`, `hotter`, `the hottest`"). Además son cognados. Si Jonattan prefiere aplicar el Caso 2 al pie de la letra, la alternativa opcional es "Bigger, Better, the Best: Art in the City" | — |
| 3 | "short words" y "longer words" en lugar de sílabas | **Se acepta el enfoque.** El punto 3 del criterio del spec, aprobado, prescribe literalmente "Short words like `old` and `dark`: add `-er`". `syllable` no está en la lista cerrada ni en A2 Key ni en B1. Hay que unificar "long" y "longer" y anclar "long" con un ejemplo de dos sílabas | H6 |
| 4 | Se perdió la analogía en q3 (`the most good`) | **No es hallazgo.** La analogía original («bueno» tiene «mejor») era transferencia positiva, añadida en FEAT-002 (H6 de esa revisión), no un calco. La duda 3 B limita las citas a "nombrar el calco", así que quitarla cumple B. El porqué se mantiene (irregular, luego sin `most` ni `-est`), y H5 lo hace más claro ("has its own superlative"). q5 (`than`) sí cumple B con su comparación: nombra el calco «que» junto a la forma correcta «a». Si Jonattan quiere citas de transferencia positiva, eso amplía B y lo decide él | H5 |
| 5 | "the word in ( )" en las instrucciones de art-2 | Se entiende a la vista y es una convención habitual en los enunciados de ejercicios, pero puede perderse con lector de pantalla y no dice qué hacer con la palabra | H2 |
| 6 | Pista heredada en la retroalimentación de q5, justo antes de q6 | Se confirma: adelanta la respuesta de q6 a todos los alumnos | H1 |
| 7 | Terminología: las instrucciones dicen "the space" y el motor anuncia "(blank)" | Una sola palabra: "space", que es la de nivel A2 y la que la lista B1 usa para este caso | H3 |
| 8 | `ui-designer`: "Read the text again: Review: Comparatives and Superlatives" | Se confirma: se corrige con el título del resumen, sin tocar el motor | H4 |

## Citas en español (opción B)

Las 8 citas están en campos de explicación (`feedback`). Ninguna aparece en títulos,
instrucciones, objetivos ni textos fijos, y el validador lo hace cumplir (paso 5 del método).
El español de las 8 es correcto.

| # | Ubicación | Cita | Calco que nombra | ¿Cumple B? |
|---|---|---|---|---|
| 1 | art-1 q6, `painting` (correcta) | «pintura» | Una sola palabra española para `paint` y `painting`, que lleva a elegir `paint` por `painting` | Sí: una palabra, dentro de una explicación en inglés |
| 2 | art-2 q1, `that` | «más grande que» | «que» → `that` en lugar de `than` | Sí |
| 3 | art-2 q1, `that` | «que» | El mismo calco, aislado | Sí |
| 4 | art-2 q4, `of` | «más colorido de la ciudad» | «de» → `of` después de un superlativo con lugar | Sí. La prosa cierra con "not `of`", así que el calco queda nombrado |
| 5 | art-2 q5, `than` | «prefiero los murales a las pinturas» | Contraste con la forma correcta: «a» equivale a `to` | Sí: frase corta (5 palabras), que contrasta con el calco de las citas 6 y 7. Es español normativo (DPD, *preferir*, citado en el 07-review de FEAT-002) |
| 6 | art-2 q5, `than` | «a» | Ídem | Sí |
| 7 | art-2 q5, `than` | «que» | «preferir … que» → `prefer … than` | Sí |
| 8 | art-2 q6, "I like more the murals than the paintings." | «me gustan más los murales» | Orden («más» antes de lo que gusta) y artículo («los») | Sí. Va recortada respecto de la original, pero alcanza para los dos calcos (ver H8 sobre la prosa que la introduce) |

## Comparación con la original (Caso 3)

Cada texto nuevo se comparó con el de `03f9867`. "OK" significa que explica el mismo porqué,
con gramática, ortografía y naturalidad correctas, en 2 o 3 oraciones y sin empezar por
"Correct" ni "Incorrect".

| Actividad | Ítem | Veredicto |
|---|---|---|
| art-1 | q1 (3 opciones) | OK |
| art-1 | q2 (3) | OK. En `Nothing` se pierde el matiz "gratis, no libre", pero el porqué ("does not cost any money") se mantiene |
| art-1 | q3 (3) | OK. Se pierde la glosa de `portraits`, pero el enunciado la da |
| art-1 | q4 (3) | OK. "Lo contrario de" pasa a "very different from" |
| art-1 | q5 (3) | OK |
| art-1 | q6 (3) | OK. Conserva la cita «pintura» |
| art-1 | q7 (3) | OK, salvo H9 |
| art-1 | q8 (3) | OK |
| art-2 | q1 (3) | OK |
| art-2 | q2 (3) | OK. "De una sílaba" pasa a "short word" (ver H6) |
| art-2 | q3 (3) | Mismo porqué; ver H5 y «Dudas», punto 4 |
| art-2 | q4 (3) | OK |
| art-2 | q5 (3) | OK; H1 (`to`) y H7 (`than`) |
| art-2 | q6 (3) | OK; H8 |
| art-2 | q7–q11 | OK. q9 agrega las letras `b`, `i`, `g` |
| art-2 | q12 | OK. Mismo porqué: palabra larga, con `more`; ortografía americana; la británica no es un error. Cumple ADR-0003 |
| art-2 | q13 | OK. "Dos sílabas" pasa a "long word" (ver H6) |
| art-2 | q14, q15 | OK; H5 y, en q15, H10 |
| art-2 | q16 | OK. "Distancias físicas" pasa a "For places"; acepta `farther` y `further` como antes |
| art-2 | Resumen (6 párrafos) | OK. Cubre las mismas 6 reglas que el original, con los ejemplos de R2. Ver H4 y H6 |
| art-1, art-2 | Títulos, instrucciones y 4 objetivos | OK; H2 en las instrucciones de art-2. Los objetivos de art-2 usan ejemplos de R2 (`hot`, `darker than`, `the busiest street in my town`, `I prefer parks to museums`) |

## Textos fijos de la plataforma

Evidencia de nivel: A2 Key 2025 y B1 Preliminary 2025 (método, paso 3).

| Texto | Archivo:línea | Veredicto |
|---|---|---|
| `Start`, `Check`, `Next`, `See your score`, `Try again` | `engines/shared/ui-text.ts:13-17` | OK (A2 Key: `start`, `check (v)`, `next`, `score (n, v)`, `try`) |
| `Question 3 of 16`, `Question 2:` | `:20`, `:45` | OK |
| `Read the text again:` | `:22` | OK; ver H4 por cómo se combina con el título del resumen de art-2 |
| `Your answer`, `Correct answer`, `Your answer:`, `Correct answer:` | `:23`, `:30-31`, `:36-37` | OK |
| `Choose an answer first.`, `Write your answer first.` | `:24-25` | OK |
| `(blank)` | `:27` | H3 |
| `Correct` / `Incorrect` | `:34-35` | `Correct`: OK. `Incorrect`: H11 |
| `Your score`, `You got 6 of 8 right.`, `You got all the questions right.`, `of 8` | `:40-42`, `:47` | OK. "6 of 8" coincide con "Question 3 of 16" |
| `Review these questions` | `:43` | H11 |
| `English practice`, `Activities`, `Back to all activities`, `What to do`, `Page not found` | `app/_lib/ui-text.ts:13`, `:21`, `:25`, `:27`, `:30` | OK. "Page not found" es la fórmula web fija |
| `Goals` | `:26` | OK (A2 Key: `goal (n)`, sin restricción de acepción) |
| `homeIntro`, `noActivities`, `notFoundText`, `siteDescription` | `:16`, `:20`, `:22`, `:31` | H12 |
| `Level A2`, `9 to 11 minutes`, `1 minute`, `8 questions`, `1 question`, `<title> · English practice` | `:35-53` | OK |

## Observaciones sin severidad

1. **Duraciones** (hipótesis, no medida): `estimatedMinutes` sigue en 9-11 y 11-13, y ahora
   la retroalimentación se lee en la segunda lengua. El Caso 14 recalcula en la Entrega 2. Si la
   Entrega 1 se publica sola, la estimación puede quedarse corta. Lo deciden `learning-designer`
   y Jonattan.
2. **Longitud de oración**: cuatro oraciones de prosa tienen 16 o 17 palabras, contando cada
   forma citada como una (art-1 q5, opción correcta; O3 de art-2; párrafo 1 del resumen; q13).
   Son enumeraciones de formas y el límite de 15 es una guía, así que no es hallazgo.
3. **Instrucciones de art-2**: tienen 78 palabras en 10 oraciones (la más larga, de 13). Cumplen
   el criterio, pero en la pantalla inicial van junto al resumen completo. Conviene revisarlas
   cuando la Entrega 2 saque el resumen de la pantalla inicial (`placement: "reference"`).

## No verificado

- El nivel de cada acepción en el English Vocabulary Profile en línea, que no fue accesible.
  En su lugar usé las listas oficiales A2 Key y B1 Preliminary (2025).
- El texto del descriptor A2 del MCER está tomado de reproducciones que coinciden entre sí
  ([CEFR, Consejo de Europa](https://rm.coe.int/168045b15e); [UJI, A2](https://gre-lingua.uji.es/gestio/a2gen-eng.php)).
  El PDF original no se leyó en esta sesión.
- Cómo lee un lector de pantalla "( )" (H2) y si las citas suenan en español: son de QA
  (Casos 4 y 12).

## Cobertura de objetivos

| Objetivo del spec | Ítems que lo cubren |
|---|---|
| O1 (art-1): comprender un texto corto sobre arte | q1, q2, q3, q7, q8 |
| O2 (art-1): vocabulario de arte en contexto | q4, q5, q6 |
| O3 (art-2): comparativo y superlativo con la ortografía correcta | q7–q16 |
| O4 (art-2): elegir la estructura correcta sin calcar el español | q1–q6 |
| O5, O6 (art-3) | Entrega 2; no aplica a esta revisión |

Ningún ítem queda fuera de los objetivos, y cada objetivo de art-1 y art-2 conserva sus ítems,
porque los ítems no cambiaron. Las descripciones nuevas de los objetivos corresponden a sus
ítems: O1 nombra "the facts" (q1-q3) y "what the writer prefers and why" (q7, q8), y O4 nombra
"the right words" (q1, q3, q4, q5) y las oraciones (q2, q6).

## Veredicto

- [x] Aprobado (sin bloqueantes ni mayores abiertos). Recomiendo aplicar H1 a H4 antes del
  merge. Si se aplican, la ronda 2 solo comprueba que el texto aplicado coincide con lo
  propuesto (regla 10).
  Si Jonattan aplica el punto 1 del spec al pie de la letra a los cognados (ver «Criterio de
  nivel aplicado»), H3, H5, H11 y H12 pasan a mayores y el veredicto cambia a rechazado hasta
  corregirlos.
- [ ] Rechazado — corregir: —
