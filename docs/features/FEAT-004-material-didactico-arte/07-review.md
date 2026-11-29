# FEAT-004 — Revisión lingüística y pedagógica (Entrega 1, rondas 1, 2 y 2b)

> Lo llena `language-auditor`, nunca el autor, con la rúbrica de
> `docs/standards/calidad-contenido.md`. Los hallazgos se verifican antes de aplicarse.
>
> Veredicto vigente: ronda 2 (todo menos 15 textos) más «Veredicto (ronda 2b)» (los 15 textos,
> revisión independiente), al final del archivo. Entrega 1 aprobada. H13 y H14 (menores) pasan a
> la Entrega 2.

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

## Veredicto (ronda 1, histórico)

- [x] Aprobado (sin bloqueantes ni mayores abiertos). Recomiendo aplicar H1 a H4 antes del
  merge. Si se aplican, la ronda 2 solo comprueba que el texto aplicado coincide con lo
  propuesto (regla 10).
  Si Jonattan aplica el punto 1 del spec al pie de la letra a los cognados (ver «Criterio de
  nivel aplicado»), H3, H5, H11 y H12 pasan a mayores y el veredicto cambia a rechazado hasta
  corregirlos.
- [ ] Rechazado — corregir: —

## Ronda 2

- Fecha: 2026-11-29 · Rama `feat/FEAT-004-material-didactico-arte` @ `0f08278` · Diff revisado:
  `git diff 2dee1c7 0f08278` (16 archivos). `2dee1c7` no toca `content/` ni `src/` respecto de
  `a0b0dde`, la versión de la ronda 1: `git diff --stat a0b0dde 2dee1c7 -- content/ src/` sale vacío.
- Versión revisada (`git hash-object`, árbol de trabajo limpio):

  | Archivo | Hash |
  |---|---|
  | `content/art-1-museum-or-murals/activity.json` | `86b0deb3c19aafe75bbf72d57e4e7db46f991512` |
  | `content/art-2-comparatives-superlatives/activity.json` | `8742b38d5b124fbf8598e6e63df63bc5e25db168` |
  | `src/engines/shared/ui-text.ts` | `ff3315f20921745a8101b9db7b6d3551023e1dc0` |
  | `src/app/_lib/ui-text.ts` | `0557e74cf440d4f7feaa7202a2c1621dfa148cc4` |

- Leí desde disco: la rúbrica, mi ronda 1, `01-spec.md`, `02-design.md` §1, `PRODUCT.md`,
  ADR-0003, ADR-0008, el diff completo y las dos actividades enteras.

### Resumen

**Aprobado todo lo que no redacté yo. Los 15 textos que son copia literal de mi redacción quedan
pendientes de una revisión independiente.** Hay 0 bloqueantes, 0 mayores y 1 menor nuevo (H13,
preexistente).

1. **H1 a H12 están resueltos** en el texto real (tabla de abajo). Solo cambiaron los campos que
   nombran los hallazgos: 1 en art-1, 11 en art-2 y 7 textos fijos (método, paso 1).
2. **Las tres correcciones con redacción propia son correctas.** H9 mejora mi propuesta, porque
   "Look," puede sonar impaciente, como confirma el Cambridge Dictionary. H12 solo usa palabras de
   A2 Key, y `right (adj)` aparece justo con ese sentido ("That's the right answer."). En H1 la
   conclusión vale, pero el argumento no debe usarse como criterio: chocaría con el Caso 8 de la
   Entrega 2.
3. **Sin regresiones.** Los ítems, las claves, las pistas, el orden y la lectura de art-1 son
   idénticos a `03f9867`. Las 8 citas en español siguen solo en retroalimentación y nombran un
   calco. El resumen sigue cumpliendo R2.
4. **Independencia.** 15 de los textos aplicados son mi redacción literal (H2 a H8, H10, H11 y dos
   de H12). Por mi regla de auditor y por el límite duro 1 no los apruebo yo, igual que en FEAT-002
   (ronda 2b). Corrijo lo que dije en el veredicto de la ronda 1 ("la ronda 2 solo comprueba que
   el texto aplicado coincide con lo propuesto"): que un texto coincida con mi propuesta no basta
   para aprobarlo.

### Método y evidencia

1. **Script** (`python3 -I verify_r2.py`, en el scratchpad de la sesión), contra
   `git show 03f9867:content/…` y `git show 2dee1c7:content/…`:
   - Caso 3: sin las retroalimentaciones, `items` es idéntico en las dos actividades (`True`), con
     los mismos ids en el mismo orden. `level`, `audience`, `format` y `estimatedMinutes` no
     cambiaron. La lectura de art-1 tiene el mismo título y los mismos 4 párrafos, con
     `kind: reading`.
   - Campos que cambiaron desde `2dee1c7`. art-1: `q7.options[2].feedback`. art-2:
     `instructions`, `supportText.title`, `supportText.paragraphs[2]`, `q3.options[0..2].feedback`,
     `q5.options[0..1].feedback`, `q6.options[0].feedback`, `q14.feedback` y `q15.feedback`.
     Ninguno más.
   - Citas «…»: 8, todas en campos `feedback`.
   - R2: título, instrucciones, objetivos y resumen de art-2 no contienen ninguna vez `older`,
     `tallest`, `bigger`, `easiest`, `nicer`, `more colorful` ni `most famous`. Solo coinciden los
     irregulares (`better`, `worst`, `farther`). Los ejemplos del resumen (`dark`, `hot`, `large`,
     `busy`, `expensive`, `modern`) no aparecen en enunciados, opciones, pistas ni claves.
   - Fugas: busca la respuesta de cada ítem en la retroalimentación de los ítems anteriores que el
     motor muestra siempre, es decir, la de la opción correcta (`Feedback.tsx:24-29` y `:51-55`) y
     la única de cada ítem escrito. La respuesta de q6 ya no aparece. Ver H13.
   - Longitud de lo que cambió: ninguna oración pasa de 13 palabras y ninguna retroalimentación
     pasa de 3 oraciones.
   - Autoría: compara cada oración nueva con la versión de `2dee1c7` y con mi columna "Corrección
     propuesta" de la ronda 1 (ver «Independencia»).
2. `npm run validate:content` → `Contenido válido: 2 archivo(s) de actividad revisado(s).`
3. `npx vitest run` sobre `QuizView.test.tsx`, `page.test.tsx`, `not-found.test.tsx` y
   `src/content-schema` → 6 archivos y 147 tests en verde. Son los que comprueban los literales
   nuevos.
4. `grep -rnE 'Incorrect|Review these questions|\(blank\)|Remember:|completely|word by word|It is like Spanish|Extra material|will appear here|Longer words'`
   sobre `src`, `content`, `scripts` y `docs/standards`: solo quedan la clase CSS
   `feedbackIncorrect`, que no se ve, y el comentario de `ui-text.ts:39`.
5. **Nivel**: las mismas listas de la ronda 1 (*A2 Key Vocabulary List* y *B1 Preliminary
   Vocabulary List*, agosto de 2025). Esta vez el Cambridge Dictionary sí respondió (200), y lo usé
   para `look` y `work`.

### Verificación de H1 a H12 contra el texto

| # | Qué hay ahora (archivo, campo) | Comprobación | Redacción | Estado |
|---|---|---|---|---|
| H1 | art-2 `q5.options[0].feedback`: "With `prefer`, the second thing comes after `to`: `I prefer murals to museum paintings`." | Desapareció la oración que adelantaba la respuesta de q6. Ninguna retroalimentación anterior a q6 contiene "I like murals more than paintings" (método, paso 1, fugas) | Del maker. Quita una oración, que era la segunda opción de mi propuesta. Ver abajo | Cerrado |
| H2 | art-2 `instructions`: "In others, you see a word after the space, like `(dark)`. Write its comparative or superlative." | Los 10 ítems escritos (q7-q16) tienen pista, y el motor la muestra justo después del hueco (`PromptText.tsx`). `dark` no es la pista de ningún ítem (R2). Ahora dice qué hacer con la palabra | Mía, literal | Cerrado, pendiente de revisión independiente |
| H3 | `src/engines/shared/ui-text.ts`, `blank: "(space)"` | Coincide con "after the space" y "just before the space" de las instrucciones. Tests: `QuizView.test.tsx:94` y `:135` | Mía, literal | Cerrado, pendiente |
| H4 | art-2 `supportText.title`: "Review" | Se lee "Read the text again: Review": sin dos signos de dos puntos seguidos y sin repetir el h1. Coincide con "Read the review" | Mía, literal | Cerrado, pendiente |
| H5 | art-2 `q3` (las 3 opciones) y `q14`: "`Good` is different: …", "`Good` has its own superlative, `the best`, …" | `completely` ya no aparece en el contenido (método, paso 4). "different" coincide con el resumen ("These words are different."). A2 Key 2025: `own (adj)`, "They cook their own meals." | Mía, literal | Cerrado, pendiente |
| H6 | art-2 `supportText.paragraphs[2]`: "Long words like `modern` and `expensive`: … Some words, like `busy`, end in `y`. …" | Un solo nombre, "long word", en el resumen, q12 y q13. `modern` (A2 Key) es el ejemplo de dos sílabas y no está en ningún ítem (R2) | Mía, literal (dos de las tres oraciones) | Cerrado, pendiente |
| H7 | art-2 `q5.options[1].feedback`: "It is the same in Spanish: «prefiero los murales a las pinturas», with «a», not «que»." | La cita sigue nombrando el calco: «que» frente a «a» | Mía, literal | Cerrado, pendiente |
| H8 | art-2 `q6.options[0].feedback`: "This sentence copies the Spanish: «me gustan más los murales»." | Desapareció "word by word"; "copies" nombra el calco | Mía, literal | Cerrado, pendiente |
| H9 | art-1 `q7.options[2].feedback`: "… This is how `prefer` works: you `prefer` one thing `to` another." | Ya no da por hecho que la regla se explicó antes. Ver abajo | Del maker | Cerrado |
| H10 | art-2 `q15.feedback`: "… `The` is already in the sentence, so write only `worst`." | Las cuatro retroalimentaciones con `the` antes del hueco (q8, q10, q13 y q15) dicen qué escribir | Mía, literal | Cerrado, pendiente |
| H11 | `src/engines/shared/ui-text.ts`: `incorrect: "Wrong"` y `reviewHeading: "Questions you got wrong"` | A2 Key: `wrong (adj)`. El encabezado repite las palabras de las instrucciones de art-1 ("the questions you got wrong"). Tests: `QuizView.test.tsx:167`, `:195`, `:342` y `:353` | Mía, literal | Cerrado, pendiente |
| H12 | `src/app/_lib/ui-text.ts`: `siteDescription` y `homeIntro` (el mismo texto), `noActivities` y `notFoundText` | (a) Ninguna palabra queda fuera de A2 Key (ver abajo y «Textos fijos nuevos»). (b) Coma serial: "check your answers, and learn". (c) Ya no dice "Made for". (d) Ya no promete audio ni video | `homeIntro` y `siteDescription`: del maker. `noActivities` y `notFoundText`: míos, literales | Cerrado. Los dos textos míos, pendientes |

### Las tres correcciones que no siguen mi propuesta literal

**H1 (art-2 q5, opción `to`): acepto la corrección, pero el argumento solo en parte.**

- Lo que vale: quitar la segunda oración era la alternativa que yo mismo dejé entre paréntesis ("o
  quitar la segunda oración"). La retroalimentación queda en una oración, centrada en la regla de
  q5 (`prefer … to`), y no se pierde nada: `like … more than` se enseña en la retroalimentación de
  la opción correcta de q6, que agrega `I like murals better than paintings`, y en el párrafo 6 del
  resumen.
- Lo que no vale como criterio general es la idea de que "el marco `I like X more than Y` justo
  antes de q6 dejaría copiar el patrón aunque cambien las palabras":
  1. El marco ya está en el resumen con otras palabras ("`I like parks more than museums`",
     párrafo 6), y el alumno puede releerlo en cualquier momento (S7; el `<details>` "Read the text
     again"). Quitarlo de q5 no impide que lo vea antes de q6.
  2. El spec aprobado pide justamente modelar el patrón con otras palabras antes del ítem. El
     principio 4 prohíbe reproducir la respuesta, no el patrón, y el Caso 8 exige un par
     correcto-incorrecto de `like … more than` antes de q6. Si el argumento se aplicara en la
     Entrega 2, la tarjeta de preferencias no podría cumplir el Caso 8.

**H9 (art-1 q7, opción correcta): acepto la corrección. Mejora mi propuesta.**

- El argumento es correcto. El Cambridge Dictionary, en *look* (exclamación, sección American),
  dice: "used to get someone's attention, often to express anger or annoyance: Look, I've already
  told you that I'm not lending you any more money". Su nota de gramática agrega que "look as a
  discourse marker … needs to be used carefully as it is very strong. We use it … especially when
  we are annoyed or speaking very forcefully". Mi "Look: you `prefer` one thing `to` another."
  corría ese riesgo, en un texto que el alumno lee justo después de acertar.
- "This is how `prefer` works: …" es natural en una explicación (equivale a "así funciona
  `prefer`") y es A2. `how (adv)` y `work (n & v)` están en A2 Key, y el Cambridge Dictionary marca
  `work` (OPERATE) como A2 ("Our phone isn't working."). Aplicado a una palabra, es una extensión
  transparente de ese sentido para un hispanohablante ("funcionar"). Son 11 palabras, la
  retroalimentación queda en dos oraciones y no da por hecho que la regla ya se explicó.

**H12 (`homeIntro` y `siteDescription`): acepto la corrección. Las cuatro palabras que el maker no
comprobó son A2.**

Texto: "Activities to practice English, for adults who speak Spanish. Answer questions, check your
answers, and learn why they are right or wrong."

| Palabra | A2 Key 2025 | Nota |
|---|---|---|
| `learn` | `learn (v)` | — |
| `why` | `why (adv)` | Como interrogativo incrustado ("learn why they are…"): el handbook de A2 Key lo usa en una consigna para el candidato, "You will hear a woman talking to her friend about why she's bought a motorbike." (Listening, pregunta 16). El objetivo O1 de art-1 ya usa la misma estructura ("what the writer prefers and why") |
| `answer` (verbo) | `answer (n & v)` | La lista incluye las dos categorías |
| `right` | `right (n, adj & adv)` | Con este sentido: "That's the right answer. (adj)". La interfaz ya lo usa: "You got 6 of 8 right." |
| Las demás | `activity (n)`, `practise (v)`, `adult (adj & n)`, `speak (v)`, `Spain/Spanish`, `question (n)`, `check (v)`, `wrong (adj)` | La lista usa ortografía británica; `practice` como verbo es la grafía americana (ADR-0003) |

- Gramática y estilo: dos oraciones (9 y 14 palabras), con imperativo y presente simple, sin voz
  pasiva y con coma serial. "they" remite sin ambigüedad a "your answers". La coma antes de "for
  adults" evita leer "English for adults" como nombre de un curso.
- Exactitud: describe lo que hay hoy (responder, comprobar y leer el porqué) y usa el mismo verbo
  que el botón `Check` (criterio de nivel, punto 5). "Activities" coincide con el h2 del inicio y
  con el vocabulario de `PRODUCT.md`.
- La premisa del maker ("el juego todavía no existe", según `PRODUCT.md`) es discutible.
  `PRODUCT.md` dice "Juego individual … Por construir", pero art-1 y art-2 declaran
  `format: "individual-game"`, y el catálogo de `EXECUTION-PLAN.md` las lista como "Juego individual
  (quiz)". Aun así la conclusión se sostiene, porque para el alumno "Games" sugiere algo más que un
  cuestionario (FEAT-005 será el primer juego con historia). La incoherencia entre documentos queda
  en «Observaciones».

### Regresiones (punto 3 del encargo)

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Ítems, claves, pistas y orden de art-1 y art-2 frente a `03f9867` | Idénticos | Método, paso 1: `True` en las dos actividades |
| Lectura de art-1 frente a `03f9867` | Idéntica (título y 4 párrafos) | Método, paso 1 |
| Citas en español | 8, todas en `feedback`: art-1 q6 «pintura»; art-2 q1 «más grande que» y «que», q4 «más colorido de la ciudad», q5 «prefiero los murales a las pinturas», «a» y «que», y q6 «me gustan más los murales». Las 8 nombran un calco. H7 y H8 solo cambian la prosa que las presenta | Método, paso 1 |
| R2 en el resumen | Se cumple | Método, paso 1 |
| Resto del contenido | Sin cambios fuera de los 12 campos de contenido y los 7 textos fijos de los hallazgos | Método, paso 1; `git diff 2dee1c7 0f08278` |

### Textos fijos nuevos (punto 4 del encargo)

Los cinco textos son redacción mía literal. Aquí registro solo lo que no depende de mi juicio: el
nivel, según la lista oficial, y la coherencia con el resto de la app.

| Texto | Archivo, campo | Nivel (A2 Key 2025) | Coherencia |
|---|---|---|---|
| `(space)` | `src/engines/shared/ui-text.ts`, `blank` | `space (n)`. B1 Preliminary trae este uso: "write in the spaces" | Es la palabra de las instrucciones de art-2 ("after the space", "just before the space") |
| `Wrong` | ídem, `incorrect` | `wrong (adj)` | Forma pareja con `Correct` y coincide con "the questions you got wrong" (art-1) y con el encabezado del resultado |
| `Questions you got wrong` | ídem, `reviewHeading` | `question (n)`, `get (v)`, `wrong (adj)` | Repite las palabras de las instrucciones de art-1 y ya no compite con "Review", el título del resumen |
| `There are no activities here yet.` | `src/app/_lib/ui-text.ts`, `noActivities` | `activity (n)`, `here (adv)`, `yet (adv)` | "activities", como el h2 del inicio |
| `We cannot find this page. Maybe it moved.` | ídem, `notFoundText` | `find (v)`, `page (n)`, `maybe (adv)`, `move (v)` | Sin contracciones, como el resto de la prosa ("do not write it again") |

### Hallazgos nuevos

| # | Ítem/ubicación | Severidad | Problema | Corrección propuesta | Evidencia | Respuesta del autor | Estado |
|---|---|---|---|---|---|---|---|
| H13 | art-2 `q1.options[1].feedback` (opción `than`, la correcta), línea 45: "After a comparative like `bigger`, `more colorful`, or `better`, use `than`." | Menor | Cita `more colorful`, que es la clave de q12. Es la retroalimentación de la opción correcta, que el motor muestra con cualquier respuesta, así que todos los alumnos la leen en q1. Es el mismo defecto que H1, con menos efecto: q12 está 11 ítems después, y el enunciado de q4 ("the most colorful mural") ya muestra que `colorful` va con `more` o `most`. `bigger` (que ya está en el enunciado de q1) y `better` (irregular, excepción del principio 4) no cuentan. **Es preexistente**: el texto de `03f9867` era igual («Después de un comparativo como `bigger`, `more colorful` o `better`…»). No lo detecté en la ronda 1; QA lo registró como O4 | Cambiar `more colorful` por un comparativo con `more` que no sea clave de ningún ítem, por ejemplo `more expensive`, que ya es el ejemplo del resumen (R2). El autor puede elegir otro. Puede ir en esta entrega o en la Entrega 2, junto con O4 de QA. Conviene que el script del Caso 8 revise también la retroalimentación que el motor muestra siempre | `content/art-2-comparatives-superlatives/activity.json`, q1 (línea 45) y q12; `src/engines/quiz/Feedback.tsx:24-29` y `:51-55`; `05-qa-report.md`, O4; método, paso 1 (fugas) | — | Abierto |

### Independencia: textos que redacté yo

Mi regla como auditor es no aprobar nunca algo que escribí, y el límite duro 1 de `CLAUDE.md` dice
que el autor nunca se aprueba. En esta ronda, `learning-designer` y `software-engineer` adoptaron
literalmente 15 textos de mi columna "Corrección propuesta" (método, paso 1, autoría):

1. art-2 `instructions`: "In others, you see a word after the space, like `(dark)`. Write its
   comparative or superlative." (H2)
2. art-2 `supportText.title`: "Review" (H4)
3. art-2 `supportText.paragraphs[2]`: "Long words like `modern` and `expensive`: use `more` or `the
   most` (`more modern`, `the most expensive`). Some words, like `busy`, end in `y`." (H6)
4. art-2 `q3.options[0].feedback`: "`Good` is different: `good`, `better`, `the best`." (H5)
5. art-2 `q3.options[1].feedback`: "`Good` has its own superlative, `the best`, so do not use
   `most` with it." (H5)
6. art-2 `q3.options[2].feedback`, el texto completo (H5)
7. art-2 `q5.options[1].feedback`: "It is the same in Spanish: «prefiero los murales a las
   pinturas», with «a», not «que»." (H7)
8. art-2 `q6.options[0].feedback`: "This sentence copies the Spanish: «me gustan más los
   murales»." (H8)
9. art-2 `q14.feedback`: "`Good` is different: `good`, `better`, `the best`." (H5)
10. art-2 `q15.feedback`: "`Bad` is different: `bad`, `worse`, `the worst`, not `the most bad`." y
    "`The` is already in the sentence, so write only `worst`." (H5 y H10)
11. `ENGINE_TEXT.blank`: "(space)" (H3)
12. `ENGINE_TEXT.incorrect`: "Wrong" (H11)
13. `ENGINE_TEXT.reviewHeading`: "Questions you got wrong" (H11)
14. `SITE_TEXT.noActivities`: "There are no activities here yet." (H12)
15. `SITE_TEXT.notFoundText`: "We cannot find this page. Maybe it moved." (H12)

Esto sí lo verifiqué, porque no depende de mi criterio:

- Cada texto resuelve el problema de su hallazgo (tabla de arriba).
- No tocan ítems ni claves, y no contradicen ninguno.
- Pasan el esquema y los tests.
- Cumplen R2.
- Toda palabra fuera de las marcas está en A2 Key 2025: `own`, `different`, `same`, `copy`,
  `sentence`, `modern`, `space`, `wrong`, `question`, `get`, `activity`, `here`, `yet`, `find`,
  `page`, `maybe` y `move`.
- Las citas siguen nombrando un calco.

Lo que no puedo juzgar con independencia es si esta redacción es la más clara y natural. Para eso
hace falta que otra instancia de `language-auditor`, sin el contexto de estas rondas, revise solo
estos 15 textos, o que Jonattan los acepte de forma expresa. Dejo tres puntos para esa revisión,
porque al releerlos me generan dudas:

- `(space)`: no verifiqué cómo pronuncia el lector de pantalla "is (space) (old) than" (lo hace
  QA, con el procedimiento M2). "blank" es el término habitual en los ejercicios ("fill in the
  blank"), pero como sustantivo no está en A2 Key ni en B1.
- `Wrong` o `Not correct`: la pareja `Correct`/`Wrong` es común en los cuestionarios, pero es más
  tajante. El tono lo decide `ui-designer`.
- "`Good` is different": se apoya en el resumen ("These words are different."). Fuera de ese
  contexto, "different" no dice diferente de qué.

### Observaciones sin severidad

1. **H1 y la Entrega 2** (para `learning-designer`): el criterio para las tarjetas es R2 (el
   ejemplo no es la respuesta), no "ningún marco antes del ítem". El Caso 8 exige el par de
   `like … more than` antes de q6.
2. **`PRODUCT.md` desactualizado** (para el orquestador): la tabla de formatos dice "Juego
   individual … Por construir", pero el catálogo de `EXECUTION-PLAN.md` tiene dos actividades
   publicadas con ese formato.
3. **Procedimiento M1 de QA** (para `qa-engineer`): el paso 5 espera «Correcto»/«Incorrecto»
   después de traducir la página. Hipótesis: con `Wrong`, el traductor puede dar otra palabra
   («Equivocado», «Mal»), así que conviene describir el rótulo esperado sin fijar la traducción.
4. **Entrada del inicio en la Entrega 2**: "check your answers, and learn why they are right or
   wrong" no describirá el bloque de escritura de art-3, que no se corrige. Conviene revisarla
   cuando llegue art-3.
5. **`(dark)` en las instrucciones** (para `ui-designer`): aparece como forma mencionada, en la
   ficha amarilla, mientras que en el ítem la pista va como texto del enunciado, sin ficha. El
   alumno los relaciona por los paréntesis, así que no es un hallazgo lingüístico.

### No verificado

- El English Vocabulary Profile en línea: no lo consulté. Usé las listas oficiales de 2025 y, para
  `look` y `work`, el Cambridge Dictionary.
- Cómo pronuncian los lectores de pantalla `(space)` y `(dark)`: es de QA (Casos 4 y 12, M2).
- El gate completo: corrí el validador y 6 archivos de tests (147 tests). El gate de 8 pasos lo
  repite QA (O5 de su reporte).

## Veredicto vigente (ronda 2)

- [x] **Aprobado (sin bloqueantes ni mayores abiertos)** para todo lo que no redacté yo: el
  contenido que no cambió (idéntico a la versión de la ronda 1, salvo los campos listados en el
  método), la corrección de H1, el texto del maker en H9 y `homeIntro` y `siteDescription` de H12.
- **Los 15 textos de «Independencia» quedan pendientes** de una revisión independiente: otra
  instancia de `language-auditor` sin este contexto, o Jonattan. Si esa revisión no encuentra
  bloqueantes ni mayores, la Entrega 1 queda aprobada sin otra ronda mía.
- Recomiendo aplicar H13 (menor, preexistente), pero no impide la aprobación.
- [ ] Rechazado — corregir: —

## Ronda 2b (revisión independiente)

- Fecha: 2026-11-29 · Rama `feat/FEAT-004-material-didactico-arte` @ `64970ec` · Revisor: otra
  instancia de `language-auditor`. No redacté ni propuse ninguno de los 15 textos. Para ubicarme y
  numerar leí la tabla de hallazgos de la ronda 1 (H1-H12); no leí las secciones de la ronda 2.
- Versión revisada: `git hash-object` es igual a `git rev-parse HEAD:<archivo>`, y los hashes son
  los mismos de la tabla de la ronda 2: art-2 `8742b38d5b124fbf8598e6e63df63bc5e25db168`,
  `src/engines/shared/ui-text.ts` `ff3315f20921745a8101b9db7b6d3551023e1dc0` y
  `src/app/_lib/ui-text.ts` `0557e74cf440d4f7feaa7202a2c1621dfa148cc4`.
- Leí desde disco: la rúbrica, `PRODUCT.md`, ADR-0003, ADR-0008, `01-spec.md` completo,
  `02-design.md` §1 (incluidos §1.5 y §1.7), art-2 entera, las instrucciones de art-1, los dos
  `ui-text.ts` y los componentes que los muestran: `PromptText.tsx`, `Feedback.tsx`,
  `QuizView.tsx`, `src/app/page.tsx`, `src/app/not-found.tsx` y `src/app/actividades/[id]/page.tsx`.

### Resumen

**Aprobado: los 15 textos, con 0 bloqueantes, 0 mayores y 1 menor (H14).** Los 15 son
correctos, naturales en inglés americano y de nivel A2 o inferior. Fuera de las marcas, todas
sus palabras están en la lista oficial A2 Key (agosto de 2025), salvo el metalenguaje de la
lista cerrada (`comparative`, `superlative`), la palabra de arte que se estudia (`murals`), un
nombre propio y los nombres de idiomas. Cada cosa tiene una sola palabra: el hueco es `space` en
las instrucciones y para el lector de pantalla; el repaso es `review` en las instrucciones, en el
título y en el resumen para releer; el rótulo y la lista del resultado dicen `wrong`, como las
instrucciones de art-1. H14 es pulido: una oración de q3 que, en rigor, compara a Rosa consigo
misma.

Respuestas cortas a las tres preguntas (detalle más abajo): `(space)` le sirve más que `(blank)`
a este público; `Wrong` es el rótulo adecuado junto a `Correct` a nivel A2; "`Good` is
different" se entiende en su lugar.

### Método y evidencia

1. **Cada texto en su lugar real** (orden de pantalla tomado del código):
   - Pantalla inicial: fichas, "Goals", "What to do" (las instrucciones), tarjeta con el título
     del repaso como h2 y `Start` (`src/app/actividades/[id]/page.tsx:56-75`,
     `QuizView.tsx:74-89`). `comparative` y `superlative` aparecen primero en "Goals", con
     ejemplos (O3), antes que en las instrucciones (criterio del spec, punto 4).
   - Pregunta: "Question k of 16"; el resumen plegable "Read the text again: Review"
     (`QuizView.tsx:155-163`); el enunciado, cuyo hueco es una línea que el lector de pantalla
     no lee y reemplaza por `(space)`, seguida de la pista ` (old)` (`PromptText.tsx:17-20`); y,
     tras `Check`, el panel con el h3 `Correct` o `Wrong` (`Feedback.tsx:94-101`). En opción
     múltiple, si la respuesta está mal, el alumno lee dos explicaciones seguidas: la de su
     opción y la de la correcta (`Feedback.tsx:33-57`).
   - Resultado: "Your score", "You got X of 16 right.", el h3 "Questions you got wrong" y la
     lista (`QuizView.tsx:96-124`). Inicio sin actividades (`page.tsx:21-22`) y 404
     (`not-found.tsx:18-24`).
2. **Nivel.** Comparé con *A2 Key Vocabulary List* (Cambridge, agosto de 2025) las 100 palabras
   distintas de prosa de los 15 textos, fuera de `` `…` `` y `«…»`, con `python3 -I` sobre el
   texto del PDF oficial. Quedan fuera solo `comparative`, `superlative`, `murals`, `Rosa`,
   `English` y `Spanish`. Revisé una por una las dudosas, y todas están en A2 Key: `space (n)`,
   `spelling (n)`, `missing (adj)`, `copy (v)`, `own (adj)`, `whole (adj & n)`, `modern (adj)`,
   `exhibition (n)`, `everyone (pron)`, `else (adv)`, `wrong (adj)`, `correct (adj)`,
   `review (n)`, `yet (adv)`, `maybe (adv)`, `find (v)` y `move (v)`. Para juzgar las
   alternativas: `blank` no está como sustantivo ni en A2 Key ni en *B1 Preliminary Vocabulary
   List* (agosto de 2025), que solo trae `blank (adj)`, "a blank piece of paper"; `incorrect`,
   `grammar`, `rule` y `compare` son B1; `irregular` no está en ninguna de las dos.
3. **Longitud.** Ninguna retroalimentación pasa de 3 oraciones. Las instrucciones tienen 10
   oraciones, de 3 a 13 palabras. Solo dos oraciones llegan a 16 palabras, contando las formas
   citadas: la primera de `supportText.paragraphs[2]` y la segunda de q5 `than`. Su prosa suma 6
   y 8 palabras.
4. **Respuestas adelantadas** (R2, principio 4). De las claves de O3, los 15 textos solo
   contienen `better` (q3, opción correcta: un irregular, que el principio permite) y `bigger`
   (q5, opción `than`). `bigger` ya se ve antes de q9, en el enunciado de q1 y en las opciones
   de q2. No adelantan nada nuevo.
5. **Cita en español de q5.** El DPD (RAE y ASALE, "preferir", 2.a): cuando el segundo término
   es un sintagma nominal, "va encabezado por la preposición a, y no por la conjunción que:
   Prefiero la montaña a la playa". "It is the same in Spanish" es exacto.
6. `npm run validate:content` → "Contenido válido: 2 archivo(s) de actividad revisado(s)."
   `git diff --quiet HEAD -- content src` → sin cambios.

### Juicio texto por texto

| # | Campo | Texto | Juicio |
|---|---|---|---|
| 1 | art-2 `instructions` | "Read the review. Then answer the questions. In some questions, you choose an answer. In others, you see a word after the space, like `(dark)`. Write its comparative or superlative. Write only what is missing. If `the` is just before the space, do not write it again. Spelling is important, so look at your answer again before you choose Check. You can answer each question only once. You can read the review again at any time." | Sin hallazgo. Correcto y natural. `(dark)` reproduce lo que el alumno ve ("___ (old)") y no es la pista de ningún ítem. "look at your answer again" evita usar `check` con un sentido distinto del botón. "choose Check" vale para pantalla táctil y teclado, igual que en art-1. "the space" coincide con `(space)`, y "the review", con el título de la tarjeta |
| 2 | art-2 `supportText.title` | "Review" | Sin hallazgo. En inglés americano, *review* es el repaso (en británico, *revision*). Aparece como h2 de la tarjeta y en "Read the text again: Review", y coincide con "Read the review" y "read the review again". El alumno puede conocer *review* como reseña, pero la tarjeta, que va justo debajo de las instrucciones, lo aclara. "Grammar review" lo haría explícito, pero `grammar` es B1 |
| 3 | art-2 `supportText.paragraphs[2]` | "Long words like `modern` and `expensive`: use `more` or `the most` (`more modern`, `the most expensive`). Some words, like `busy`, end in `y`. Change the `y` to `i` and add `-er` or `-est`: `busier`, `the busiest`." | Sin hallazgo. Es paralelo a `paragraphs[1]` ("Short words like `dark`: …"). `modern` aporta el ejemplo de dos sílabas que necesitaba q13 ("`Famous` is a long word"). `busy`, justo después de las palabras largas, refleja la regla real (palabras de dos sílabas terminadas en `y` → `-ier`) y concuerda con q10. No contiene ninguna forma de los ítems (R2) |
| 4 | q3, opción `the best` | "`Good` is different: `good`, `better`, `the best`. Rosa is better than everyone in her class, so use the superlative `the best`." | H14 (menor) |
| 5 | q3, opción `the most good` | "`Good` has its own superlative, `the best`, so do not use `most` with it. Say `the best painter`, not `the most good painter`." | Sin hallazgo. Da el porqué. Se lee junto con el texto 4 (el de la opción correcta), y los dos se complementan |
| 6 | q3, opción `the goodest` | "`Good` has its own superlative, `the best`, so it does not add `-est`." | Sin hallazgo. Usar el adjetivo como sujeto de *add* ("`Good` … does not add `-est`") es lo habitual en las gramáticas para estudiantes, y q16 hace lo mismo ("`Far` does not just add `-er`") |
| 7 | q5, opción `than` | "With `prefer`, use `to`, not `than`. It is the same in Spanish: «prefiero los murales a las pinturas», with «a», not «que». `Than` comes after a comparative, like `bigger than`." | Sin hallazgo. El español citado sigue la norma (método, punto 5) y nombra el calco, como pide la opción B |
| 8 | q6, opción "I like more the murals than the paintings." | "This sentence copies the Spanish: «me gustan más los murales». In English, `more than` comes after the thing you like. To talk about all murals, do not use `the`: `I like murals more than paintings`." | Sin hallazgo. La cita muestra los dos calcos (el orden y el artículo), y cada una de las dos oraciones siguientes explica uno. "the Spanish" (la frase en español) es el uso normal cuando se habla de traducción |
| 9 | q14 `feedback` | "`Good` is different: `good`, `better`, `the best`. There are two exhibitions, so use the comparative: `better than`. Do not say `gooder` or `more good`." | Sin hallazgo |
| 10 | q15 `feedback` | "`Bad` is different: `bad`, `worse`, `the worst`, not `the most bad`. It is one painting in the whole exhibition, so use the superlative. `The` is already in the sentence, so write only `worst`." | Sin hallazgo. Concuerda con q8 ("so write only `tallest`"). Ver la observación 1 |
| 11 | `ENGINE_TEXT.blank` | "(space)" | Sin hallazgo. Ver la pregunta 1 |
| 12 | `ENGINE_TEXT.incorrect` | "Wrong" | Sin hallazgo. Ver la pregunta 2 |
| 13 | `ENGINE_TEXT.reviewHeading` | "Questions you got wrong" | Sin hallazgo. Natural y A2. Va justo debajo de "You got X of 16 right.", que usa la misma construcción (*get* + adjetivo), y coincide con art-1 ("the questions you got wrong") y con el rótulo `Wrong` |
| 14 | `SITE_TEXT.noActivities` | "There are no activities here yet." | Sin hallazgo |
| 15 | `SITE_TEXT.notFoundText` | "We cannot find this page. Maybe it moved." | Sin hallazgo. "cannot" sigue el estilo sin contracciones de la prosa de la interfaz. "Maybe it moved", en pasado simple, es natural en inglés americano; "It may have moved" está por encima de A2. Entre el h1 "Page not found" y el botón "Back to all activities", se entiende |

### Hallazgos

| # | Ítem/ubicación | Severidad | Problema | Corrección propuesta | Evidencia | Respuesta del autor | Estado |
|---|---|---|---|---|---|---|---|
| H14 | art-2 `q3.options[0].feedback` (opción `the best`, la correcta), línea 86: "Rosa is better than everyone in her class, so use the superlative `the best`." | Menor (pulido) | Rosa está en su clase, así que "better than everyone in her class" la compara también consigo misma. En el habla es frecuente y se entiende, pero las guías de redacción corrigen justo esta construcción. Aquí la oración modela la equivalencia entre superlativo y comparativo, y es la retroalimentación que el motor muestra a todos los alumnos | "Rosa is better than everyone else in her class, so use the superlative `the best`." (15 palabras; `else (adv)` está en A2 Key) | [UWF Writing Lab, *Comparisons*](https://uwf.edu/cassh/resources/the-uwf-writing-lab/access-additional-materials-for-self-guided-study/grammar-and-punctuation/introcomparisons/), regla 9: "Do not omit the words other, any, or else when comparing one thing or person with a group of which it/he is a part", con el ejemplo "Joan writes better than any student in her class" → "…any other student in her class". A2 Key 2025: `else (adv)` | — | Abierto |

Si H14 se aplica tal cual, la redacción es mía y no puedo aprobarla: que la confirme Jonattan u
otra instancia del auditor (es una sola palabra). Dejarla sin aplicar no impide la aprobación.

### Las tres preguntas

**1. `(space)` o `(blank)`: conviene `(space)`.**

| Criterio | `(space)` (vigente, recomendado) | `(blank)` |
|---|---|---|
| Nivel | `space (n)` está en A2 Key 2025, y B1 Preliminary trae justo este uso: "write in the spaces" | Como sustantivo no está en ninguna de las dos listas (B1 solo trae `blank (adj)`) |
| Transparencia para un hispanohablante | Cognado directo: *espacio* | Parcial: recuerda a "en blanco", pero `blank` no es *blanco* |
| Una palabra para cada cosa | Coincide con las instrucciones ("after the space", "just before the space"). Quien usa lector de pantalla oye "space" y después la pista, que es exactamente lo que describen las instrucciones | Obliga a cambiar también las instrucciones a "the blank" y mete una palabra fuera de A2 en el texto que más se lee |
| Idiomaticidad en inglés americano | Natural en enunciados de ejercicios ("write in the space") | Es el término escolar más típico ("fill in the blank"; [Wiktionary, *blank*, sentido 5.1](https://en.wiktionary.org/wiki/blank): "Write your answers in the blanks.") |

`(blank)` solo gana en que es la palabra más típica de la escuela americana. Pero `(space)` solo
lo oye quien usa lector de pantalla, y para esa persona pesa más que coincida con las
instrucciones que lo oye a continuación. Sin hallazgo.

**2. `Wrong` junto a `Correct`: es el rótulo adecuado a nivel A2.**

| Opción | Nivel | Juicio |
|---|---|---|
| **`Wrong` (vigente, recomendado)** | `wrong (adj)`, A2 Key | Claro y neutro en un juego de preguntas. Es la palabra de "Questions you got wrong", de las instrucciones de art-1 y de la entrada del inicio ("why they are right or wrong") |
| `Incorrect` | B1 (está en B1 Preliminary y no en A2 Key) | Es la pareja formal de `Correct` y un cognado transparente, pero supera el nivel y rompe la palabra única de la lista del resultado |
| `Not correct` | A2 | Correcto, pero rígido como rótulo: un nativo no lo pondría ahí |
| `Not quite` | A2 (`quite (adv)`) | Es lo más amable, pero el modismo significa "casi": es falso ante una respuesta del todo mal, y un alumno A2 puede no captarlo |
| `Right` / `Wrong` (cambiando también `Correct`) | A2 | Es la pareja más idiomática, pero `Right` solo, como encabezado, es ambiguo para un A2 (*derecha*, *¿verdad?*) y deja de coincidir con "Correct answer", que aparece en los rótulos de opción y en "Correct answer:" |

`Correct` y `Wrong` no son del mismo registro (formal y llano), pero esa pareja es corriente en
los juegos de preguntas (juicio de hablante nativo), y nunca aparecen juntas: el panel muestra
una u otra. El tono es directo, no hiriente, y la explicación sigue justo debajo. Sin hallazgo.

**3. "`Good` is different": se entiende en su lugar.**

- `Good` se ve como forma citada (la ficha, `<i lang="en">`), así que se lee como "la palabra
  *good*", no como un juicio de valor.
- Los dos puntos y las tres formas que siguen muestran en qué es distinta: no hay `gooder` ni
  `goodest`.
- Repite la etiqueta del resumen, que el alumno leyó y puede reabrir: "These words are
  different. Learn them: `good`, `better`, `the best`; …" (`supportText.paragraphs[4]`).
- En q3, quien falla lee antes la explicación de su opción ("`Good` has its own superlative,
  `the best`…"). En q14, la pista "(good)" está en el enunciado.

Punto débil: *different* no dice distinta de qué. Las alternativas que lo dicen se salen del
nivel (`rule` es B1; `irregular` no está en ninguna de las dos listas). "`Good` has its own
forms: …" es A2 y explícito, pero obligaría a cambiar también el resumen para no dar dos nombres
al mismo grupo, y no compensa. Sin hallazgo.

### Observaciones sin severidad

1. q14 pone las formas incorrectas en una oración aparte ("Do not say `gooder` or `more good`."),
   y q15 las agrega a la lista ("…, `the worst`, not `the most bad`."). Las dos formas son
   claras; no hace falta igualarlas.
2. Fuera de los 15 textos, como aviso: q16 (línea 257) describe el tercer irregular de otra
   manera ("`Far` does not just add `-er`"), mientras que el resumen agrupa los tres como
   "different" y q14 y q15 dicen "is different". Es una descripción compatible, no una
   contradicción.

### No verificado

- Cómo pronuncia cada lector de pantalla `(space)` seguido de la pista, y si lee los paréntesis
  (depende del nivel de puntuación). Es de QA; M2 quedó cubierta por decisión de Jonattan
  (`01-spec.md`, «Aprobación»).
- Un buscador resumió reportes de usuarios según los cuales NVDA dice "blank" por su cuenta en
  líneas vacías. No pude abrir las fuentes (403), y la guía de usuario de NVDA no lo dice
  textualmente. No lo usé como argumento.
- El English Vocabulary Profile en línea: no lo consulté. Usé las listas oficiales de 2025
  extraídas de los PDF de Cambridge que ya estaban descargados en esta sesión, porque la descarga
  directa falló (conexión reiniciada).
- El gate completo: solo corrí `validate:content`.

### Veredicto (ronda 2b)

- [x] **Aprobado (sin bloqueantes ni mayores abiertos)** para los 15 textos. Recomiendo aplicar
  H14 (menor), pero no impide la aprobación.
- Con esto se cumple la condición del «Veredicto vigente (ronda 2)»: los 15 textos pendientes
  tienen revisión independiente sin bloqueantes ni mayores. La aceptación y el "done" los declara
  Jonattan.
- [ ] Rechazado. Corregir: —
