# FEAT-002 — Revisión lingüística y pedagógica

> Lo llena `language-auditor`, nunca el autor, con la rúbrica de
> `docs/standards/calidad-contenido.md`. Los hallazgos se verifican antes de aplicarse.

- Ronda 1 · Contenido revisado · Fecha: 2026-11-29 · Rama `feat/FEAT-002-arte-y-expresion-creativa`, HEAD `562befb` (archivos sin commit; después entraron en el commit `9b61b3b` con los mismos blobs)

  | Archivo | `git hash-object` |
  |---|---|
  | `content/art-1-museum-or-murals/activity.json` | `5b20124b742bbb35f1536e23ab63398dbf0f9ff2` |
  | `content/art-2-comparatives-superlatives/activity.json` | `6254a72b1018699d30d6a71ef3ea079f10e210dd` |

- Autor: `learning-designer`. Revisor: `language-auditor`, distinto del autor. En la ronda 1 el revisor no había escrito nada de este contenido; en la ronda 2 el autor adoptó 7 textos redactados por el revisor (ver "Ronda 2" → "Independencia").
- Variante de inglés aplicada: americano (ADR-0003)
- Ronda 2 (vigente): versión `e1c67b7`, art-1 `3c808813e049347216540ee070c7330b60c0c06a`, art-2 `90d881829edfa50b9e59ef862e47ca1ef1b3e50e`. Ver la sección "Ronda 2" y el "Veredicto vigente" al final.
- Alcance: los 24 ítems (8 de art-1, 16 de art-2), las 52 retroalimentaciones (42 por opción en los 14 ítems de opción múltiple y 10 de ítems escritos), los dos textos de apoyo, los títulos, las instrucciones y los objetivos. Se revisaron todos, no una muestra, con los criterios 1 a 7 de la rúbrica y sabiendo cómo muestra el motor cada texto (`02-design.md` §1.4 y §1.5).
- Validación de esquema: `npm run validate:content` → `Contenido válido: 2 archivo(s) de actividad revisado(s).`

## Hallazgos

| # | Ítem/ubicación | Severidad | Problema | Corrección propuesta | Evidencia | Respuesta del autor | Estado |
|---|---|---|---|---|---|---|---|
| H1 | art-2 q12 (`answerKey` y `feedback`) | Mayor | La clave acepta `more colourful` y la retroalimentación, que ven todos los alumnos, escribe la forma británica `colourful`. No cumple ADR-0003 ni el Caso 11 (detalle en "Puntos abiertos", 1) | **Opción A (recomendada, cumple sin decisiones nuevas):** `"answerKey": ["more colorful"]` y `feedback`: "`Colorful` es un adjetivo largo, de tres sílabas: no lleva `-er`, sino `more` delante: `more colorful`. En inglés americano, la variante de este curso, se escribe sin `u`." **Opción B:** aceptar la variante sin mostrarla, solo si Jonattan registra esa excepción en `01-spec.md` o en un ADR nuevo. El auditor no puede concederla | ADR-0003, "Consecuencias": la clave puede aceptar la forma británica "cuando la actividad no evalúa ortografía". Las instrucciones de art-2 dicen "La ortografía cuenta" y O3 en el spec dice "la ortografía cuenta". El Caso 11 cita `color` como forma británica prohibida. La pista ya muestra `(colorful)` con ortografía americana | Aplicado (opción A): `answerKey` queda en `["more colorful"]` y la retroalimentación es la propuesta, literal; ya no menciona la forma británica. | Cerrado (ronda 2, `e1c67b7`): sin forma británica en `content/` |
| H2 | art-2 `instructions` (afecta a q8, q13 y, en menor medida, q10) | Mayor | La instrucción pide "la forma correcta de la palabra que aparece entre paréntesis", sin decir comparativo o superlativo. Con la palabra de la pista sin cambiar, algunas oraciones quedan gramaticales y con sentido, y el motor las marca "Incorrecto": q8 "The **tall** one is 30 feet high", q13 "this is the **famous** mural in the neighborhood", q10 "Drawing with a pencil is the **easy** one" (q10 es menos natural, pero posible). Eso choca con el criterio 3 (una sola respuesta correcta) y con el 4 (instrucción sin ambigüedad) | En `instructions`: "Lee el repaso de reglas. Después responde cada pregunta: en unas eliges una opción y en otras escribes el comparativo o el superlativo de la palabra entre paréntesis. Escribe solo lo que falta en el hueco: si la oración ya trae `the`, no lo repitas. La ortografía cuenta, así que revisa antes de elegir Comprobar. Tienes un solo intento por pregunta y puedes releer el repaso cuando quieras." No da la respuesta: el alumno sigue eligiendo entre comparativo y superlativo y la forma. También resuelve H3 | Rúbrica, criterio 3: "Cada ítem tiene exactamente una respuesta correcta"; criterio 4: "Claras, breves, sin ambigüedad". Tabla de severidades: "instrucción ambigua" es Mayor. En q7, q9, q11, q12, q14 y q16 no pasa porque `than` obliga al comparativo. En q15 tampoco ("the bad painting in the whole exhibition" no es natural) | Aplicado: `instructions` de art-2 con el texto propuesto, literal ("escribes el comparativo o el superlativo de la palabra entre paréntesis. Escribe solo lo que falta en el hueco: si la oración ya trae `the`, no lo repitas."). | Cerrado (ronda 2, `e1c67b7`): la instrucción pide comparativo o superlativo |
| H3 | art-2 q8, q10, q13 y q15 (`the` en el enunciado) | Menor | Es justo no aceptar "the tallest", porque la oración quedaría "The the tallest one". La retroalimentación de los cuatro ítems lo explica, pero la instrucción no lo anticipa. El repaso enseña "El superlativo [...] lleva `the`", así que en q8, el primer superlativo escrito, un alumno que sabe la forma puede perder el punto por repetir `the` (detalle en "Puntos abiertos", 4) | La segunda oración que propone H2 ("Escribe solo lo que falta en el hueco: si la oración ya trae `the`, no lo repitas."). La clave no se cambia: aceptar "the tallest" validaría un artículo repetido | `02-design.md` §1.5: "si el enunciado ya trae `the`, la clave es 'biggest'". En un ítem escrito fallado el motor muestra "Tu respuesta" y "Respuesta correcta", así que el alumno lo aprende en q8 y no lo repite en q10, q13 ni q15 | Aplicado con H2: es la segunda oración de la nueva instrucción. De acuerdo en no tocar la clave. | Cerrado (ronda 2, `e1c67b7`): anticipado en la instrucción |
| H4 | art-1 q7 (`prompt`) | Menor | "Which **place** does Sofía prefer, and why?" no encaja con la respuesta correcta, "The murals": un mural no es un lugar. El texto compara `murals` con `museum paintings` | `prompt`: "What does Sofía prefer, and why?". En la retroalimentación de la opción "Both", cambiar "compara los dos lugares" por "compara las dos cosas" | Texto: "I prefer murals to museum paintings" | Aplicado: `prompt` = "What does Sofía prefer, and why?". En la retroalimentación de "Both" puse "compara los murales con las pinturas del museo y elige" en vez de "compara las dos cosas": nombra lo que se compara, con las palabras del texto. | Cerrado (ronda 2, `e1c67b7`) |
| H5 | art-1 q2 (opción correcta) | Menor | "Nothing. The tour was free." es la única opción con dos oraciones y punto final (las otras son "$25" y "$20"), y es mucho más larga que los distractores: el alumno puede acertar solo por la forma | Texto de la opción: "Nothing". La retroalimentación de esa opción ya explica `free` | Rúbrica, severidades: "Puntuación inconsistente" es Menor | Aplicado: la opción dice "Nothing". Su retroalimentación suma "no pagó nada" para unir la opción con `free`. La posición de la correcta no cambia (C). | Cerrado (ronda 2, `e1c67b7`) |
| H6 | art-2 q3, retroalimentación de "the most good" | Menor | "Aunque en español pienses 'la más buena', en inglés se dice `the best`" parte de una premisa floja: para hablar de habilidad, en español se dice "la mejor pintora". "Más bueno" se prefiere solo en el sentido de "bondadoso". El error \*the most good viene de generalizar la regla de `most`, no de calcar el español | "`Good` es irregular, como "bueno" en español, que tiene "mejor": su superlativo no se forma con `most`. Se dice `the best`, igual que decimos "la mejor pintora"." Así se aprovecha que el español también es irregular en este punto | RAE, DPD, s. v. *bueno*: *mejor* "se usa en todos los significados de bueno", pero "en los sentidos de 'bondadoso' y de 'gustoso o apetecible' se emplea con preferencia más bueno" (texto tomado del buscador; rae.es respondió 403) | Aplicado con el texto propuesto, literal. Cobertura: si q3 deja de contarse como transferencia, O4 conserva 5 ítems de transferencia (q1, q2, q4, q5, q6) y sigue cumpliendo el Caso 10. | Cerrado (ronda 2, `e1c67b7`) |
| H7 | art-2 `supportText`, párrafo 2 | Menor | "Si terminan en consonante, vocal y consonante, duplican la última letra" generaliza de más: aplicada a adjetivos A1-A2 que terminan en `w` produce \*newwer, \*slowwer o \*lowwer. Ningún ítem lo evalúa, pero el alumno se lleva la regla | "...duplican la última letra (`big`, `bigger`), salvo si terminan en `w` (`new`, `newer`)." Son 5 palabras más en español (de 70 a 75) | El Cambridge Dictionary blog formula la regla por sonido: "when one-syllable adjectives end with a single short vowel and a consonant, you need to double the consonant". Las formas estándar son newer, slower y lower | Aplicado con el texto propuesto: "duplican la última letra (`big`, `bigger`), salvo si terminan en `w` (`new`, `newer`)". | Cerrado (ronda 2, `e1c67b7`) |
| H8 | art-2 q5, retroalimentación de "than" | Menor | Es correcta, pero desperdicia la transferencia positiva: en el español normativo el segundo término de *preferir* va con *a* ("prefiero los murales a las pinturas"), justo como `to` en inglés | "En inglés `prefer` va con `to`, no con `than`, igual que en español lo normal es "prefiero los murales a las pinturas". `Than` acompaña a comparativos como `more` o `bigger`." | RAE, DPD, s. v. *preferir*: el segundo término va normalmente introducido por la preposición *a* (texto tomado del buscador; rae.es respondió 403). Rúbrica, criterio 5: considerar los errores típicos de hispanohablantes | Aplicado con un ajuste: añadí "con 'a' y no con 'que'" al final de la comparación con el español. Así la explicación nombra también el calco que lleva a elegir `than`, no solo la transferencia positiva. | Cerrado (ronda 2, `e1c67b7`): añadido del autor verificado |

## Puntos abiertos que dejó el autor (decisión con evidencia)

1. **q12 de art-2, `more colourful`: no cumple ADR-0003 ni el Caso 11** (→ H1, Mayor).
   - ADR-0003 permite que una clave abierta acepte la forma británica solo "cuando la actividad no evalúa ortografía". Art-2 declara lo contrario en sus instrucciones ("La ortografía cuenta"), y en el spec la columna de O3 dice "Escribe la forma en un hueco; la ortografía cuenta".
   - La excepción de "enseñar explícitamente la diferencia entre variantes" no se cumple. Ningún objetivo trata las variantes, y una línea de retroalimentación no es el "tema puntual" del que habla el ADR. Además, esa línea pone `colourful` a la vista de todos los alumnos, y el Caso 11 cita `color` como ejemplo de forma prohibida.
   - Rechazar la forma británica casi no cuesta nada: la pista ya muestra `(colorful)` con ortografía americana. Lo que O3 mide en este ítem es poner `more` delante; para fallar por la `u`, el alumno tendría que cambiar la palabra que se le dio. Con la retroalimentación de la opción A ("la variante de este curso"), el alumno no aprende que `colourful` sea un error del inglés, solo que este curso usa la forma americana. Eso respeta el espíritu de ADR-0003 ("el alumno no debe aprender que algo válido en otra variante es un error").

2. **Repaso de art-2 frente a "≤ 120 palabras en español, con ejemplos en inglés": cumple con la lectura literal del spec.**
   - Conteo (palabras separadas por espacios, sin título): 140 en total. De ellas, 70 son ejemplos en inglés entre comillas invertidas y 70 son la explicación en español. El título suma 5.
   - El spec cuenta "palabras en español" y añade aparte "con ejemplos en inglés". Contando así, son 70 palabras, el 58 % del máximo. Si se contara todo, serían 140 (17 % por encima). Con cualquiera de las dos cuentas, la lectura toma alrededor de un minuto y cabe en los 11 a 13 minutos estimados.
   - No es un hallazgo. Si Jonattan quiso decir "120 palabras en total", pasaría a ser Menor (ver Dudas, 1).

3. **Lectura de art-1 (216 palabras frente a "~200"): adecuada.**
   - Son 216 palabras en 4 párrafos de 43, 59, 55 y 59, un 8 % por encima: entra en la tolerancia habitual de "~". Tiene 21 oraciones, con 10,3 palabras de media y 18 como máximo, y 119 palabras distintas.
   - Referencia: el texto de muestra de Reading Part 3 del manual de A2 Key (2020), "A family of dancers", tiene 251 palabras y 5 preguntas de 3 opciones (conteo propio sobre el texto extraído del PDF). La lectura de art-1 es más corta y más simple, y sus 8 preguntas también tienen 3 opciones.
   - Tiempo: 216 palabras a 80-100 por minuto, más una relectura, dan unos 5 minutos; con 8 preguntas de unos 30 segundos, el total es de unos 9 minutos, dentro de los 9 a 11 estimados. No es un hallazgo.

4. **`the` en el enunciado de q8, q10, q13 y q15: es justo, la retroalimentación lo aclara y la instrucción no** (→ H3, Menor, que se resuelve con el texto de H2).
   - Es justo porque "the tallest" dejaría la oración en "The the tallest one", que no es gramatical. Aceptarlo enseñaría algo incorrecto. La convención está en `02-design.md` §1.5.
   - La retroalimentación de los cuatro ítems lo dice ("Como `the` ya está en la oración, solo se escribe `tallest`"), y en un ítem escrito fallado el motor muestra la respuesta del alumno junto a la correcta.
   - La instrucción no lo anticipa, y el repaso dice que el superlativo "lleva `the`". El riesgo se concentra en q8: un alumno que sabe la forma puede perder ese punto. Después de q8 ya no hace falta corregir nada más.

## Revisión ítem por ítem

| Actividad | Ítem | Objetivo | Clave | Resultado | Nota |
|---|---|---|---|---|---|
| art-1 | Texto de apoyo | O1, O2 | — | OK | Inglés americano natural (downtown, neighborhood, favorite, colorful, grocery store, $25). Modela la gramática de la feature: bigger, brighter, more colorful, more relaxing, more exciting, the most famous, the best, prefer … to, my favorite. Sin datos de personas reales |
| art-1 | Instrucciones y objetivos | — | — | OK | Claras; español neutro |
| art-1 | q1 | O1 | To the art museum downtown | OK | Distractores tomados del propio texto (la tarde, la tienda). "go on a tour" y "go to" son paralelos y gramaticales |
| art-1 | q2 | O1 | Nothing. The tour was free. | H5 | El distractor "$20" (los veinte murales) es una buena trampa; la retroalimentación aclara que `free` es gratis, no libre |
| art-1 | q3 | O1 | Small, dark, and realistic | OK | Coma serial (convención americana); distractores plausibles |
| art-1 | q4 | O2 | Showing people and things the way they really look | OK | `realistic` está por encima de A2; justificado en "Ítems por encima de A2". La retroalimentación lleva a la pista de contexto ("They looked almost like photos") |
| art-1 | q5 | O2 | A large painting on a wall | OK | Clave inequívoca; el distractor trae `sculpture` (vocabulario de O2) |
| art-1 | q6 | O2 | painting | OK | Trata la ambigüedad de "pintura" (`painting` / `paint`), como pide R4 |
| art-1 | q7 | O1 | The murals, because everyone in the city can see them | H4 | La clave es única y bien argumentada; el problema es la palabra `place` |
| art-1 | q8 | O1 | It is free for everyone | OK | Distractores verdaderos en el texto pero que no responden a la pregunta: buena discriminación |
| art-2 | Texto de apoyo | O3, O4 | — | H7 | Reglas correctas para el nivel salvo la duplicación; longitud: punto abierto 2 |
| art-2 | Instrucciones | — | — | H2, H3 | — |
| art-2 | q1 | O4 | than | OK | `that` (calco de "que") y `then` (confusión ortográfica) son distractores plausibles |
| art-2 | q2 | O4 | The new gallery is bigger than the old one. | OK | \*more big y \*more bigger, ambos explicados |
| art-2 | q3 | O4 | the best | H6 | Clave única |
| art-2 | q4 | O4 | in | OK | Murphy, unidad 107: "What's the longest river in the world? (not of the world)". "Lugares y grupos" coincide con Murphy ("organisations and groups of people (a class / a company etc.)") |
| art-2 | q5 | O4 | to | H8 | Clave única |
| art-2 | q6 | O4 | I like murals more than paintings. | OK | No enfrenta `more than` con `better than` (R5); la retroalimentación menciona `better than` como alternativa válida |
| art-2 | q7 | O3 | older | OK | Trata old como regular (corrige P4 del material base) |
| art-2 | q8 | O3 | tallest | H2, H3 | "ten sculptures" descarta `taller`; las unidades americanas (feet) son correctas |
| art-2 | q9 | O3 | bigger | OK | Duplicación explicada |
| art-2 | q10 | O3 | easiest | H2 (débil), H3 | y → i explicado |
| art-2 | q11 | O3 | nicer | OK | — |
| art-2 | q12 | O3 | more colorful, more colourful | H1 | — |
| art-2 | q13 | O3 | most famous | H2, H3 | Retoma a Marcus, de art-1: buena continuidad |
| art-2 | q14 | O3 | better | OK | — |
| art-2 | q15 | O3 | worst | H3 | — |
| art-2 | q16 | O3 | farther, further | OK | La clave tiene la forma americana primero y acepta las dos (Caso 11, P7); ningún ítem de opción múltiple las enfrenta |

Comprobaciones transversales:

- Ninguna retroalimentación empieza con "Correcto", "Incorrecto", "Sí" ni "No" (§1.5).
- La posición de la opción correcta varía. En art-1: 2, 3, 1, 3, 2, 1, 3, 2. En art-2: 2, 3, 1, 2, 1, 3.
- Ningún distractor es correcto en otra variante del inglés (Caso 2).
- La retroalimentación de cada distractor nombra su error concreto y la de cada opción correcta explica la regla por sí sola, como pide §1.5.

## Cobertura de objetivos

| Objetivo del spec | Ítems que lo cubren | Mínimo del Caso 10 | ¿Cumple? |
|---|---|---|---|
| O1 Comprender un texto corto sobre arte | art-1 q1, q2, q3, q7, q8 (5) | 5 | Sí |
| O2 Vocabulario para describir arte, en contexto | art-1 q4, q5, q6 (3) | 3 | Sí |
| O3 Escribir comparativo y superlativo | art-2 q7-q16 (10). Comparativos: q7, q9, q11, q12, q14, q16 (6). Superlativos: q8, q10, q13, q15 (4). Con cambio ortográfico: q9, q10, q11 (3). Irregulares: q14, q15, q16 (3) | 10 (≥ 4 comparativos, ≥ 4 superlativos, ≥ 3 con cambio ortográfico, ≥ 3 irregulares) | Sí |
| O4 Elegir la estructura correcta y evitar la transferencia | art-2 q1-q6 (6). Transferencia del español: q1 (\*that, de "que"), q2 (\*more bigger / \*more big), q3 (\*the most good), q4 (\*of con lugares), q5 (\*prefer … than), q6 (\*like more the …) | 6 (≥ 5 de transferencia, incluidos \*prefer … than y \*of con lugares) | Sí |

- Ningún ítem queda fuera de los objetivos: los 24 declaran un objetivo del spec y sirven a él.
- Progresión. En art-1, los ítems siguen el orden del texto: datos literales (q1-q3), vocabulario (q4-q6) y, al final, preferencia y razones (q7, q8), lo más inferencial. En art-2 se pasa de reconocimiento (opción múltiple, O4) a producción (escritos, O3), y dentro de O3 se sigue el orden del spec: regulares cortos → cambios ortográficos → largos → irregulares.

## Ítems por encima de A2 (Caso 11, criterio 2)

| Palabra | Dónde | Nivel de referencia | Justificación |
|---|---|---|---|
| `realistic` | art-1 texto, q3, q4 (clave) | B2 en la lista temática "art" de Oxford Learner's Dictionaries (según el buscador; la página respondió 403) | Es vocabulario objetivo de O2 en el spec aprobado. Es un cognado transparente (*realista*) y el texto da la pista ("They looked almost like photos"). El descriptor A1 del MCER ya prevé esta estrategia: "Can guess the probable meaning of an unknown word/sign that is similar to one in the language they normally use" (escala "Identifying cues and inferring"). La tarea, por tanto, es de A2 aunque la palabra sea B2 |
| `abstract` | art-1 texto, q3 y q4 (solo en distractores) | B2 en la misma lista (según el buscador) | Vocabulario de O2 en el spec; cognado (*abstracto*); no es clave de ningún ítem. La retroalimentación de q4 lo explica |
| `portrait`, `exhibition` | art-1 texto | B1 en la misma lista (según el buscador) | Vocabulario de O2 en el spec; no se evalúan como clave |

No hace falta cambiar nada: quedan marcados y justificados aquí, como pide el Caso 11. Las estructuras son de A2: pasado simple, there was/were, comparativos y superlativos.

## Originalidad y repo limpio (criterio 6, Caso 12)

- Método: texto de los dos PDF del material base ajeno extraído con `pdftotext -layout` al scratchpad, fuera del repo. Los ejemplos de la tabla de la página 3, que es una imagen, se transcribieron desde el render de esa página. Después se compararon todos los textos de los dos `activity.json` (enunciados, opciones, retroalimentación, textos de apoyo, títulos e instrucciones), tokenizados en minúsculas, contra todos los 8-gramas del material.
- Resultado: **0 secuencias de 8 palabras en común en ambas actividades.** La secuencia compartida más larga es "a street art" (3 palabras) en art-1 y "old older the oldest" (4 palabras, el paradigma gramatical) en art-2.
- La lectura de art-1 tiene otro enfoque: narradora ficticia, museo frente a murales. No parafrasea la lectura del material ni usa los ejemplos de su tabla.
- En `content/` no aparecen el nombre ni los datos de contacto de la organización del taller, ni enlaces de ningún tipo (`grep` sin coincidencias; código de salida 1).
- `git ls-files materials/` → 0 archivos.
- Contenido adecuado para adultos, sin estereotipos. Sin imágenes, audio ni video; el significado no depende del color (criterio 7).

## Dudas que no pude resolver con evidencia

1. **Cómo cuenta el spec las "≤ 120 palabras en español".** Decidí con la lectura literal (70 palabras en español: cumple). Si Jonattan quiso decir el total (140, o 145 si H7 se aplica), sería un hallazgo Menor. Conviene precisarlo en la plantilla de spec para próximas features.
2. **Niveles de vocabulario.** Los de `realistic`, `abstract`, `portrait` y `exhibition` salen de la lista temática de Oxford, vista en el resultado del buscador: la página respondió 403 a la consulta directa. No pude consultar el English Vocabulary Profile. Ninguna de las dos fuentes cambiaría el veredicto, porque el spec ya justifica ese vocabulario en O2.
3. **Fuentes leídas solo en el buscador.** El DPD de la RAE (*bueno*, *preferir*) y las páginas de Cambridge Dictionary y Merriam-Webster respondieron 403; su contenido se tomó del buscador (2026-11-29). Las afirmaciones de H6 y H8 se apoyan en esa lectura secundaria. Sí verifiqué sobre el texto extraído de cada PDF la regla de Murphy, unidad 107, y el texto de muestra de A2 Key.
4. **Para `qa-engineer`, fuera del alcance lingüístico.** El repaso marca sufijos como `-er`, `-r` y `-st` con `lang="en"`; no comprobé si un lector de pantalla lee el guion como "minus" o "dash". El §1.5 del diseño pide evitar los símbolos que el lector pronuncia.

## Fuentes

- Rúbrica: `docs/standards/calidad-contenido.md`; ADR-0003: `docs/adr/0003-ingles-americano.md`; spec: `01-spec.md` (O1-O4, Casos 10-12); diseño: `02-design.md` §1.4-§1.5.
- Cambridge English, A2 Key Handbook for Teachers (2020), Reading Part 3, texto de muestra: https://www.cambridgeenglish.org/images/504505-a2-key-handbook-2020.pdf
- R. Murphy, *English Grammar in Use*, 4.ª ed., Cambridge University Press, 2012, unidad 107 ("After superlatives we normally use in with places [...] We also use in for organisations and groups of people").
- Cambridge Dictionary blog, "Good, better, best: forming comparatives and superlatives" (2018): https://dictionaryblog.cambridge.org/2018/05/16/good-better-best-forming-comparatives-and-superlatives
- RAE, *Diccionario panhispánico de dudas*, s. v. *bueno* y *preferir*: https://www.rae.es/dpd/bueno, https://www.rae.es/dpd/preferir (403 a la consulta directa; leídas en el buscador)
- Oxford Learner's Dictionaries, lista temática "art": https://www.oxfordlearnersdictionaries.com/topic/art (403 a la consulta directa; leída en el buscador)
- Council of Europe, CEFR Companion Volume, escala "Identifying cues and inferring", A1 (reproducida en https://gre-lingua.uji.es/gestio/a1gen-eng.php)
- Farther/further en inglés americano: Merriam-Webster, citado en `01-spec.md` (P7)

## Veredicto (ronda 1, histórico)

- [ ] Aprobado (sin bloqueantes ni mayores abiertos)
- [x] Rechazado — corregir: **H1, H2** (mayores). Recomendados, sin impedir la aprobación: H3 (se resuelve con el texto de H2), H4, H5, H6, H7 y H8.

Tras corregir, se pide una nueva revisión sobre la versión nueva (otro `git hash-object`). Solo se revisarán de nuevo los ítems tocados y la instrucción de art-2.

## Ronda 2

- Fecha: 2026-11-29 · HEAD `768500d` · commit de contenido `e1c67b7`. `git diff --stat e1c67b7 HEAD -- content/` sale vacío: el commit `768500d` no toca el contenido.
- Versión revisada:

  | Archivo | `git hash-object` |
  |---|---|
  | `content/art-1-museum-or-murals/activity.json` | `3c808813e049347216540ee070c7330b60c0c06a` |
  | `content/art-2-comparatives-superlatives/activity.json` | `90d881829edfa50b9e59ef862e47ca1ef1b3e50e` |

- Base de comparación: `9b61b3b`, cuyos blobs (`5b20124…`, `6254a72…`) son los que audité en la ronda 1. Diff revisado: `git diff --word-diff=plain 9b61b3b e1c67b7 -- content/`. Solo cambian los 7 textos que se revisan abajo.
- `npm run validate:content` → `Contenido válido: 2 archivo(s) de actividad revisado(s).`

### Verificación de H1 a H8 contra el contenido nuevo

Comprobé cada cierre en el JSON de `e1c67b7`, no en la respuesta del autor.

| # | Qué hay ahora en el contenido | Comprobación | Estado |
|---|---|---|---|
| H1 | art-2 q12: `"answerKey": ["more colorful"]`; la retroalimentación termina en "En inglés americano, la variante de este curso, se escribe sin `u`." | `grep -i colour` sobre `content/` no encuentra nada (código de salida 1). La pista sigue mostrando `(colorful)`. La clave y la retroalimentación concuerdan | Cerrado |
| H2 | art-2 `instructions`: "escribes el comparativo o el superlativo de la palabra entre paréntesis" | Los 10 ítems escritos (q7-q16) piden un comparativo o un superlativo (tabla de abajo). La palabra de la pista sin cambiar ("The tall one", "the famous mural", "the easy one") ya no responde a lo que se pide, así que cada ítem vuelve a tener una sola respuesta correcta | Cerrado |
| H3 | art-2 `instructions`: "Escribe solo lo que falta en el hueco: si la oración ya trae `the`, no lo repitas." | Queda anticipado antes de q8. Las claves de q8, q10, q13 y q15 no cambian (`tallest`, `easiest`, `most famous`, `worst`), como se acordó | Cerrado |
| H4 | art-1 q7: "What does Sofía prefer, and why?"; la retroalimentación de "Both" dice "compara los murales con las pinturas del museo y elige" | Las tres opciones ("The museum…", "Both…", "The murals…") responden con coherencia a "What…". La retroalimentación del autor nombra lo que se compara con las palabras del texto ("I prefer murals to museum paintings"). Está bien y mejora lo que yo había propuesto | Cerrado |
| H5 | art-1 q2: opción "Nothing"; retroalimentación: "El texto dice `The street art tour was free`: no pagó nada." | Ninguna opción de q2 lleva punto final. "Nothing" es la respuesta natural a "How much did Sofía pay…?" y no tiene ambigüedad frente a "$25" (entrada del museo) ni frente a "$20" (los veinte murales). El añadido "no pagó nada" descarta que "Nothing" se lea como "el texto no dice nada". La correcta sigue en la posición 3 | Cerrado |
| H6 | art-2 q3, retroalimentación de "the most good": "`Good` es irregular, como "bueno" en español, que tiene "mejor": su superlativo no se forma con `most`. Se dice `the best`, igual que decimos "la mejor pintora"." | Desapareció la premisa "la más buena". "Pintora" concuerda con Rosa, la del enunciado. No contradice las otras dos retroalimentaciones del ítem | Cerrado |
| H7 | art-2 repaso, párrafo 2: "…duplican la última letra (`big`, `bigger`), salvo si terminan en `w` (`new`, `newer`)." | La regla ya no produce \*newwer, \*slowwer ni \*lowwer, y ningún ítem la contradice: q9 `bigger` sigue siendo un caso de duplicación | Cerrado |
| H8 | art-2 q5, retroalimentación de "than": "…igual que en español lo normal es "prefiero los murales a las pinturas", con "a" y no con "que"." | El añadido del autor ("con 'a' y no con 'que'") es correcto para este caso. Según el DPD (s. v. *preferir*, leído en el buscador), el segundo término va normalmente con *a*, y *que* solo se admite en otras estructuras: segundo término con preposición, adverbio o infinitivo. Aquí el segundo término es un sustantivo. El paralelo `than` ≈ "que" y `to` ≈ "a" es coherente con q1 ("ese 'que' no se traduce como `that`") | Cerrado |

### Revisión completa de lo que cambió

| Texto | Resultado | Qué comprobé |
|---|---|---|
| art-2 `instructions` | OK | No contradice ningún ítem. Los escritos piden comparativo o superlativo: q7 `older`, q9 `bigger`, q11 `nicer`, q12 `more colorful`, q14 `better`, q16 `farther` son comparativos; q8 `tallest`, q10 `easiest`, q13 `most famous`, q15 `worst` son superlativos. "Solo lo que falta" encaja con las claves de dos palabras (q12, q13) y cubre también el `than` que va después del hueco en los comparativos. Las opciones múltiples (q1-q6) no tienen pista entre paréntesis, y q3 trae `the` en las opciones pero no en el enunciado: no choca con la regla de no repetir `the`, que es para escribir. El inglés va entre comillas invertidas (`the`), y el esquema lo valida |
| art-2 repaso, párrafo 2 | OK | La regla es correcta para A2. Longitud: 74 palabras en español y 73 de ejemplos en inglés, 147 en total. Con la lectura literal del spec cumple (74 ≤ 120). Si se contara todo, quedaría 27 palabras por encima (ver Dudas, 1) |
| art-2 q3, retroalimentación de "the most good" | OK | Ver H6 |
| art-2 q5, retroalimentación de "than" | OK | Ver H8 |
| art-2 q12, clave y retroalimentación | OK | Ver H1. No hay forma británica en el contenido |
| art-1 q2, opción y retroalimentación | OK | Ver H5 |
| art-1 q7, enunciado y retroalimentación de "Both" | OK | Ver H4 |

Los demás ítems no cambiaron (el diff lo confirma), así que vale el resultado de la ronda 1. Las comprobaciones transversales siguen en verde:

- Ninguna retroalimentación empieza con "Correcto", "Incorrecto", "Sí" ni "No".
- La opción correcta está en las mismas posiciones: art-1 2, 3, 1, 3, 2, 1, 3, 2; art-2 2, 3, 1, 2, 1, 3.
- No apareció ninguna forma británica.

### Caso 10 y Caso 12

- **Cobertura (Caso 10): se cumple.** art-1: O1 = 5, O2 = 3. art-2: O4 = 6, O3 = 10, con 6 comparativos, 4 superlativos, 3 con cambio ortográfico (q9, q10, q11) y 3 irregulares (q14, q15, q16). Ahora q3 se apoya en el paralelo con el español en lugar de presentar \*the most good como calco, así que no lo cuento como transferencia. Aun sin q3, O4 tiene 5 ítems de transferencia: q1 (\*that), q2 (\*more big / \*more bigger), q4 (\*of con lugares), q5 (\*prefer … than) y q6 (\*like more the …). Están los dos que el spec exige, q4 y q5. Ningún ítem queda fuera de los objetivos.
- **Originalidad (Caso 12): se mantiene.** Repetí el chequeo de 8-gramas contra el texto de los dos PDF y los ejemplos de la tabla: 0 secuencias en común en ambas actividades. La más larga sigue siendo "a street art" (3) en art-1 y "old older the oldest" (4, el paradigma) en art-2.
  - En `content/` no aparecen el nombre ni los contactos de la organización, ni enlaces (`grep`, código de salida 1).
  - `git ls-files materials/` → 0.

### Hallazgos nuevos

Ninguno: ni bloqueantes, ni mayores, ni menores.

### Independencia: textos que redacté yo

Mi regla como auditor es no aprobar nunca algo que escribí, y CLAUDE.md, límite 1, dice que el autor nunca se aprueba. En esta ronda el autor adoptó, literalmente o casi, textos que propuse yo en la columna "Corrección propuesta":

1. art-2 `instructions`: "…escribes el comparativo o el superlativo de la palabra entre paréntesis. Escribe solo lo que falta en el hueco: si la oración ya trae `the`, no lo repitas." (H2, H3)
2. art-2 repaso, párrafo 2: ", salvo si terminan en `w` (`new`, `newer`)" (H7)
3. art-2 q3, retroalimentación completa de "the most good" (H6)
4. art-2 q5, retroalimentación de "than", desde el principio hasta "a las pinturas"". El añadido ", con 'a' y no con 'que'" es del autor y lo apruebo (H8)
5. art-2 q12, retroalimentación completa (H1)
6. art-1 q7, enunciado "What does Sofía prefer, and why?". La retroalimentación de "Both" es del autor y la apruebo (H4)
7. art-1 q2, texto de la opción "Nothing". El añadido "no pagó nada" es del autor y lo apruebo (H5)

Lo que sí verifiqué de esos textos, porque no depende de mi criterio:

- Resuelven el problema de cada hallazgo, según la tabla de arriba.
- No contradicen ningún ítem.
- Pasan el esquema.
- Mantienen la cobertura y la originalidad.
- Sus afirmaciones se apoyan en fuentes externas: ADR-0003, el DPD y el Cambridge Dictionary blog.

Lo que no puedo juzgar con independencia es si esa redacción es la más clara y natural. Para eso hace falta que una instancia de `language-auditor` sin el contexto de esta sesión revise solo esos 7 textos, o que Jonattan los acepte expresamente.

### Dudas de la ronda 2

1. **Dos veces dos puntos en q12**, en un texto que propuse yo: "de tres sílabas: no lleva `-er`, sino `more` delante: `more colorful`". Solo encontré una fuente académica que trate como prohibido repetir los dos puntos en una oración; el DPD y la *Ortografía* de la RAE, en lo que pude consultar, no lo resuelven. Por eso es una duda y no un hallazgo. Si la revisión independiente lo prefiere, basta con "…sino `more` delante, como en `more colorful`."
2. **Dudas 1 a 4 de la ronda 1.** Siguen abiertas, con un dato nuevo para la 1: el repaso tiene ahora 74 palabras en español y 147 en total.

## Veredicto vigente (ronda 2)

- [x] Aprobado (sin bloqueantes ni mayores abiertos)
- [ ] Rechazado — corregir: —
- **Estado: H1 a H8 cerrados y sin hallazgos nuevos.** No hay bloqueantes ni mayores abiertos. Apruebo todo el contenido que no redacté yo: los ítems que no cambiaron y los añadidos propios del autor en H4, H5 y H8. No marco "Aprobado" para la actividad completa porque los 7 textos de "Independencia" son redacción mía. Si una revisión independiente de esos textos (otra instancia de `language-auditor` sin este contexto, o Jonattan) no encuentra hallazgos, el veredicto pasa a **Aprobado** sin otra ronda mía.

## Ronda 2b — revisión independiente de 7 textos

- Fecha: 2026-11-29 · Revisor: `language-auditor`, instancia nueva sin el contexto de las rondas 1 y 2. No redacté ninguno de los 7 textos. HEAD `768500d` (el contenido es el de `e1c67b7`).
- Versión revisada (coincide con los blobs de HEAD según `git ls-tree HEAD`; `git status --short content/` sale vacío):

  | Archivo | `git hash-object` |
  |---|---|
  | `content/art-1-museum-or-murals/activity.json` | `3c808813e049347216540ee070c7330b60c0c06a` |
  | `content/art-2-comparatives-superlatives/activity.json` | `90d881829edfa50b9e59ef862e47ca1ef1b3e50e` |

- Qué leí: la rúbrica, `PRODUCT.md`, ADR-0003, `01-spec.md`, `02-design.md` §1.4 y §1.5, las dos actividades completas y `git diff 9b61b3b e1c67b7 -- content/`. También revisé cómo muestra el motor el hueco y la pista (`src/engines/quiz/PromptText.tsx`): la pista sale como " (old)" justo después del hueco, y el lector de pantalla oye "(espacio en blanco)" en lugar del hueco. Leí los hallazgos y el veredicto de este archivo solo después de formar mi juicio.

| # | Texto | Veredicto | Juicio y hallazgo (severidad) | Corrección propuesta | Evidencia |
|---|---|---|---|---|---|
| 1 | art-2 `instructions`: "…escribes el comparativo o el superlativo de la palabra entre paréntesis. Escribe solo lo que falta en el hueco: si la oración ya trae `the`, no lo repitas." | Aprobado, con **H9 (menor)** | La gramática, la ortografía y la puntuación son correctas. Mantiene el tuteo del resto de la instrucción. "Trae" en el sentido de "contiene" se entiende en todo el mundo hispanohablante. Encaja con los 16 ítems: en q1-q6 se elige una opción y no hay paréntesis. En q7-q16 se pide un comparativo (q7, q9, q11, q12, q14 y q16) o un superlativo (q8, q10, q13 y q15). Los cuatro superlativos traen `the` justo antes del hueco y sus claves no lo llevan. "Entre paréntesis" y "Comprobar" coinciden con lo que muestra el motor. **H9:** (a) la instrucción dice "hueco", pero el lector de pantalla anuncia "(espacio en blanco)": quien oye la pantalla recibe dos nombres para lo mismo. (b) "Si la oración ya trae `the`" abarca más de lo necesario: 9 de los 10 enunciados escritos contienen `the` en algún lugar (todos menos q9), pero solo en 4 está antes del hueco. No induce a error, porque nadie pondría `the` delante de un comparativo, pero "justo antes" es más exacto | "Escribe solo lo que falta en el espacio en blanco: si justo antes ya está `the`, no lo repitas." | DLE, *traer*, 3.a: "Dicho de un texto o una obra escritos [...]: Contener o recoger algo". `PromptText.tsx`, línea 18: `(espacio en blanco)`. Enunciados de q7-q16 en el JSON de art-2 |
| 2 | art-2 repaso, párrafo 2: "…duplican la última letra (`big`, `bigger`), salvo si terminan en `w` (`new`, `newer`)." | Aprobado, sin hallazgos | Lo que afirma es verdad: la `w` final no se duplica (`newer`, `slower`, `lower`). La excepción hace falta porque para un hispanohablante la `w` es una consonante, así que `new` parece cumplir el patrón consonante-vocal-consonante. La regla completa también excluye `x` e `y`, pero en A2 no hay adjetivos frecuentes de una sílaba terminados en `x`. Además, la `y` final (`gray`) el hispanohablante la percibe como vocal, como en "hoy" o "rey". Omitirlas es una simplificación razonable. "Salvo si" con indicativo es correcto. El repaso tiene 74 palabras en español, dentro del límite de 120 del spec | — | Swan, *Practical English Usage*, entrada "doubling final consonants": "Final w (in words like show, flow) is part of a vowel sound, and is not doubled" (reproducida en learnercraft.github.io). Wiktionary, *new*: `{{en-adj|er}}`, es decir, newer/newest. Jakub Marian: "The letters 'w' and 'y' are never doubled […] the letter 'x' is never doubled". Recuento con `python3` sobre `supportText` |
| 3 | art-2 q3, retroalimentación de "the most good" | Aprobado, sin hallazgos | Lo que afirma es verdad en el sentido del ítem, que es la calidad como pintora: ahí el español usa "mejor", y "la mejor pintora" concuerda con Rosa, la del enunciado. El texto no afirma que "más bueno" no exista. En "su superlativo no se forma con `most`", el "su" se refiere sin ambigüedad a `Good`, porque `most` solo puede ser inglés. Nombra el error y da la forma correcta. Junto con la retroalimentación de la correcta, que el motor muestra después, no hay contradicciones | — | RAE, DPD (2.ª ed., rae.es, consultado el 2026-11-29), *bueno*, 2a: *mejor* "se usa en todos los significados de bueno antes referidos, aunque en los sentidos de 'bondadoso' y de 'gustoso o apetecible' se emplea con preferencia más bueno". Cambridge Dictionary, gramática "Comparison: adjectives": "good, better, best" |
| 4 | art-2 q5, retroalimentación de "than", primera parte: "En inglés `prefer` va con `to`, no con `than`, igual que en español lo normal es "prefiero los murales a las pinturas"…" | Aprobado, sin hallazgos | Lo que afirma es verdad: cuando el segundo término es un sustantivo, la norma del español exige "a" y no "que", y eso equivale a `to` frente a `than`. "Lo normal" recoge el "normalmente" del DPD. "Lo correcto" sería algo más exacto para sustantivos, pero no hace falta cambiarlo. Es coherente con la opción correcta (`I prefer murals to museum paintings`) y con q1, donde "que" equivale a `than`. Es larga, pero se lee bien | — | RAE, DPD (2.ª ed., rae.es), *preferir*, 2: "El segundo término se expresa normalmente mediante un complemento encabezado por la preposición a"; 2a: "Cuando el segundo término de comparación es un sintagma nominal, va encabezado por la preposición a, y no por la conjunción que: Prefiero la montaña a la playa (no ⊗que la playa)" |
| 5 | art-2 q12, retroalimentación | Aprobado, con **H10 y H11 (menores)** | Lo que afirma es verdad: `colorful` tiene tres sílabas, forma el comparativo con `more` y en inglés americano se escribe sin `u`. Encaja con la clave `["more colorful"]` y con la instrucción "La ortografía cuenta". **H10:** la misma oración lleva dos veces dos puntos ("de tres sílabas: no lleva `-er`, sino `more` delante: `more colorful`"). Esto resuelve la duda 1 de la ronda 2. **H11:** dice "la variante de este curso", pero el producto se define como algo que no es un curso, y el alumno ve "Práctica de inglés". De paso, conviene decirle a quien escriba `more colourful` y vea "Incorrecto" que en británico la `u` es válida, sin escribir la forma británica (Caso 11) | "`Colorful` es un adjetivo largo, de tres sílabas, así que no lleva `-er`, sino `more` delante: `more colorful`. En inglés americano, el que se usa en estas actividades, se escribe sin `u`; en el británico lleva `u`." La última cláusula es opcional | DPD, *dos puntos*, 2.12: "Debe evitarse el uso repetido de los dos puntos en un mismo enunciado". `PRODUCT.md`, línea 65: "No es un curso completo con currículo, certificación ni evaluación formal". `01-spec.md`, Caso 14: `h1` "Práctica de inglés". Cambridge Dictionary, *colorful*: "US spelling of colourful", /ˈkʌl.ɚ.fəl/. Cambridge, gramática "Comparison: adjectives": con adjetivos en -ful "we use more and most/least"; "Adjectives of three or more syllables form the comparative with more/less". ADR-0003: "el alumno no debe aprender que algo válido en otra variante es un error" |
| 6 | art-1 q7, enunciado: "What does Sofía prefer, and why?" | Aprobado, sin hallazgos | Es gramatical y natural, y la coma antes de "and why" es la habitual. Es de nivel A2. "What" encaja con las tres opciones: un lugar, "Both" y una forma de arte. "Which place" no encajaba con "The murals". Tiene una sola respuesta correcta: "The murals, because everyone in the city can see them" resume con fidelidad "because they are part of the city and everyone can see them". "The museum…" y "Both…" quedan descartadas por la misma oración del texto. Sirve a O1 ("qué prefiere y por qué") | — | Lectura de art-1, párrafo 4: "I prefer murals to museum paintings because they are part of the city and everyone can see them" |
| 7 | art-1 q2, opción "Nothing" | Aprobado, sin hallazgos | Es la respuesta natural a "How much did Sofía pay…?" y ya no se delata por la forma: es tan corta como "$25" y "$20", y ninguna lleva punto. Los distractores son plausibles, porque $25 es la entrada del museo y 20 es el número de murales. Tiene una sola respuesta correcta según el texto. El ítem pone a prueba `free` = gratis, y no "libre", un error típico del hispanohablante (criterio 5) | — | Lectura de art-1: "My museum ticket was $25", "showed us twenty murals", "The street art tour was free" |

### Veredicto de la ronda 2b (solo los 7 textos)

- [x] **Aprobados.** No hay bloqueantes ni mayores. Hay 3 menores (H9, H10 y H11) que recomiendo aplicar, pero no impiden la aprobación según la rúbrica: "Una actividad se aprueba solo sin hallazgos **bloqueantes** ni **mayores** abiertos".
- [ ] Rechazados.
- Nota para quien consolide el veredicto: el "Veredicto vigente (ronda 2)" pasa a Aprobado si la revisión independiente "no encuentra hallazgos". Encontré tres, todos menores. No edito esa sección porque no es parte de este encargo.
- Independencia: si el autor copia literalmente las redacciones de H9, H10 u H11, esos textos pasan a ser míos, y por la misma regla no los puedo aprobar yo. Hay dos opciones: que el autor escriba su propia versión, o que otra instancia o Jonattan acepten la mía.

Fuentes de esta ronda:

- RAE, *Diccionario panhispánico de dudas*, 2.ª ed., entradas *preferir*, *bueno* y *dos puntos*: https://www.rae.es/dpd/preferir · https://www.rae.es/dpd/bueno · https://www.rae.es/dpd/dos%20puntos
- RAE, *Diccionario de la lengua española*, *traer*: https://dle.rae.es/traer
- Cambridge Dictionary, "Comparison: adjectives": https://dictionary.cambridge.org/grammar/british-grammar/comparison-adjectives-bigger-biggest-more-interesting · *colorful*: https://dictionary.cambridge.org/dictionary/english/colorful
- Swan, *Practical English Usage*, "doubling final consonants" (reproducción): https://learnercraft.github.io/docugrammar/english-grammar/peu/peu_entries/vocabulary/word-formation-and-spelling/doubling-final-consonants
- Jakub Marian, "Final consonant doubling in English": https://jakubmarian.com/final-consonant-doubling-in-english
- Wiktionary, *new*: https://en.wiktionary.org/wiki/new

- Respuesta del autor, H9: aplicado con redacción propia. La oración de la instrucción de art-2 pasa a ser "Escribe en el espacio en blanco únicamente lo que falta; si `the` está inmediatamente antes de ese espacio, no lo vuelvas a escribir." Usa el mismo nombre que anuncia el lector de pantalla (`PromptText.tsx`, líneas 17-19) y limita el caso a los 4 enunciados con `the` justo antes del espacio (q8, q10, q13 y q15).
- Respuesta del autor, H10: aplicado con redacción propia. La primera oración de la retroalimentación de q12 queda con un solo signo de dos puntos: "`Colorful` tiene tres sílabas, por eso forma el comparativo con `more` delante y no con `-er`: `more colorful`." Revisé con un script las oraciones en español de las dos actividades y no queda otra con dos puntos repetidos.
- Respuesta del autor, H11: aplicado con redacción propia. Se quita "la variante de este curso" y se agrega lo que sugería el revisor para quien escriba la `u`: "Estas actividades siguen la ortografía americana, que lo escribe sin `u`; la británica sí lleva `u`, así que no es un error en inglés, pero aquí se pide la forma americana." No escribe la forma británica completa (Caso 11) y no enseña que sea un error (ADR-0003).

## Ronda 3

- Fecha: 2026-11-29 · Revisor: `language-auditor`, la misma instancia de la ronda 2b. No redacté los dos textos nuevos (ver "Autoría"). HEAD `4972738`. Diff revisado: `git diff 049d446 4972738 -- content/`. Solo cambian dos textos de art-2: la tercera oración de `instructions` (H9) y la retroalimentación de q12 (H10 y H11).
- Versión revisada (coincide con `git ls-tree HEAD`; árbol de trabajo limpio):

  | Archivo | `git hash-object` |
  |---|---|
  | `content/art-1-museum-or-murals/activity.json` | `3c808813e049347216540ee070c7330b60c0c06a` (sin cambios desde la ronda 2) |
  | `content/art-2-comparatives-superlatives/activity.json` | `292da6caa4175136fe3baa8890b1c828e21e4092` |

- Comprobaciones mecánicas:
  - `npm run validate:content` → `Contenido válido: 2 archivo(s) de actividad revisado(s).`
  - `grep -rniE "colour|favourite|centre|grey|theatre|neighbour|metre" content/` no encuentra nada (código de salida 1).
  - Revisé con un script todas las oraciones en español de las dos actividades: ninguna tiene dos veces dos puntos.
  - En los ítems escritos, `the` está inmediatamente antes del hueco solo en q8, q10, q13 y q15, y ninguna de esas claves lo lleva (`tallest`, `easiest`, `most famous`, `worst`).
  - `src/engines/quiz/PromptText.tsx` no cambió: el lector de pantalla sigue anunciando "(espacio en blanco)".
- Decisión de Jonattan del 2026-11-29 (`01-spec.md`, "Decisiones durante la producción"): el límite de 120 palabras del repaso cuenta solo el español. El repaso tiene 74, así que cumple. Esto cierra la duda 1 de la ronda 1.

### Autoría

Comparé, palabra por palabra, los textos nuevos con lo que propuse en la ronda 2b. No son iguales. El tramo común más largo con mi propuesta para H9 es "en el espacio en blanco", 5 palabras, que es el término del propio motor (`PromptText.tsx`, línea 18). Con mi propuesta para H10 y H11, el tramo común más largo es ", así que no", 4 palabras gramaticales. Cambian la sintaxis, los conectores y el contenido: la frase "no es un error en inglés, pero aquí se pide la forma americana" no estaba en mi propuesta. Es redacción propia del autor, así que la puedo juzgar.

### Estado de H9 a H11

| # | Qué hay ahora en el contenido | Juicio | Estado |
|---|---|---|---|
| H9 | art-2 `instructions`: "Escribe en el espacio en blanco únicamente lo que falta; si `the` está inmediatamente antes de ese espacio, no lo vuelvas a escribir." | Es correcta y natural. El punto y coma une dos oraciones independientes muy relacionadas (DPD, *punto y coma*, 3a). "Espacio en blanco" es lo mismo que anuncia el lector de pantalla. "Inmediatamente antes de ese espacio" abarca justo q8, q10, q13 y q15, y no afecta a los comparativos. Sigue encajando con los 16 ítems: en q1-q6 se elige una opción y en q7-q16 se escribe la forma pedida. El alumno no escribe dentro de la oración sino en el único campo, "Tu respuesta". Como hay un solo campo por ítem, "escribe en el espacio en blanco" no deja dudas | Cerrado |
| H10 | art-2 q12, primera oración: "`Colorful` tiene tres sílabas, por eso forma el comparativo con `more` delante y no con `-er`: `more colorful`." | Ahora hay un solo signo de dos puntos. La coma delante de "por eso" es admisible en un periodo corto (DPD, *punto y coma*, 2 y 3c: "Si el periodo [...] es corto, se usa la coma"). Lo que afirma es verdad: los adjetivos de tres sílabas o más forman el comparativo con *more* (Cambridge, gramática "Comparison: adjectives"). También es coherente con el repaso ("De dos sílabas o más: usan `more`") | Cerrado |
| H11 | art-2 q12, segunda oración: "Estas actividades siguen la ortografía americana, que lo escribe sin `u`; la británica sí lleva `u`, así que no es un error en inglés, pero aquí se pide la forma americana." | Ya no dice "curso". "Estas actividades siguen la ortografía americana" es verdad para todo el contenido (ADR-0003). La puntuación es correcta: coma delante de "así que" (DPD, *coma*, 2.5.3) y coma delante de un "pero" corto. Una nota de naturalidad, sin severidad: en "la británica sí lleva `u`", el sujeto de "lleva" es la ortografía y no la palabra. Es una metonimia corriente y se entiende sin esfuerzo. No pido cambiarla | Cerrado |

### Grafía británica en la retroalimentación de q12: ADR-0003, Caso 11 y claridad

- **Cumple el Caso 11 y ADR-0003.**
  - No escribe ninguna forma británica: solo nombra la variante y la letra (`grep` sin coincidencias).
  - El ADR no deja que el alumno aprenda "que algo válido en otra variante es un error", y el texto dice expresamente que la `u` "no es un error en inglés".
  - El ADR deja que la clave acepte la forma británica solo "cuando la actividad no evalúa ortografía". Art-2 sí la evalúa ("La ortografía cuenta"), así que la clave `["more colorful"]` puede rechazar la `u`.
- **Es clara para quien escribió la `u`.** El motor le muestra "Incorrecto", "Tu respuesta: more colourful", "Respuesta correcta: more colorful" y esta retroalimentación. El texto separa las dos cosas:
  - Lo que hizo bien: poner `more` delante.
  - Por qué se marca: la actividad pide la forma americana, aunque la británica no sea un error.

  Así se entiende el "Incorrecto" sin enseñar nada falso. Además, la pista mostraba `(colorful)` sin `u`, así que la forma pedida estaba a la vista. Quien acertó lee un dato cierto y no le hace daño.

### Hallazgos nuevos

Ninguno: ni bloqueantes, ni mayores, ni menores.

### Veredicto final consolidado de la revisión lingüística de FEAT-002

| Ronda | Hallazgos | Estado en art-1 `3c808813…` y art-2 `292da6ca…` |
|---|---|---|
| 1 | H1 y H2 (mayores); H3 a H8 (menores) | Cerrados en la ronda 2 y comprobados contra el JSON. Siguen así: q12 tiene la clave `["more colorful"]` y la instrucción pide el comparativo o el superlativo |
| 2 | Ninguno nuevo. Quedaban 7 textos del revisor pendientes de una revisión independiente | Resuelto en la ronda 2b |
| 2b | Los 7 textos, aprobados; H9 a H11 (menores) | Cerrados en esta ronda, con redacción propia del autor |
| 3 | Ninguno | — |

Dudas pendientes de otras rondas:

- Ronda 1, duda 1: la cerró Jonattan (solo cuenta el español).
- Ronda 1, duda 2: no cambia el veredicto, porque ese vocabulario está justificado en O2 y marcado en "Ítems por encima de A2".
- Ronda 1, duda 3: resuelta. En la ronda 2b leí directamente en rae.es el DPD (*bueno*, *preferir*) y en el Cambridge Dictionary la gramática de comparativos.
- Ronda 1, duda 4: fuera del alcance lingüístico (`qa-engineer`).
- Ronda 2, duda 1: es H10, ya cerrada.

- [x] **Aprobado** (sin bloqueantes ni mayores abiertos): la revisión lingüística y pedagógica de FEAT-002, sobre los blobs indicados arriba.
- [ ] Rechazado.
- Casilla marcada: "Aprobado" en "Veredicto vigente (ronda 2)", que es la sección de veredicto en el formato de la plantilla que sigue vigente. No marqué "Veredicto (ronda 1, histórico)", que viene de la sección "Veredicto" original de la plantilla, porque registra el rechazo de esa ronda: marcarla dejaría "Aprobado" y "Rechazado" a la vez.
- Independencia: no queda en el contenido ningún texto que haya redactado y aprobado la misma instancia. Los 7 textos del revisor de las rondas 1 y 2 los aprobé yo, que no los escribí (ronda 2b). Las correcciones de H9 a H11 son redacción del autor.
- Alcance: esto aprueba solo la parte lingüística (`07-review`). Para "done" faltan el `05-qa-report` en verde, las verificaciones manuales M1 y M2 de Jonattan y su declaración (CLAUDE.md, límites 1 y 8). Cualquier cambio posterior en `content/`, es decir, otro `git hash-object`, deja sin efecto esta aprobación para lo que cambie.
