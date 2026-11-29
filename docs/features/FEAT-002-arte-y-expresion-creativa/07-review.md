# FEAT-002 — Revisión lingüística y pedagógica

> Lo llena `language-auditor`, nunca el autor, con la rúbrica de
> `docs/standards/calidad-contenido.md`. Los hallazgos se verifican antes de aplicarse.

- Contenido revisado · Fecha: 2026-11-29 · Rama `feat/FEAT-002-arte-y-expresion-creativa`, HEAD `562befb` (archivos sin commit)

  | Archivo | `git hash-object` |
  |---|---|
  | `content/art-1-museum-or-murals/activity.json` | `5b20124b742bbb35f1536e23ab63398dbf0f9ff2` |
  | `content/art-2-comparatives-superlatives/activity.json` | `6254a72b1018699d30d6a71ef3ea079f10e210dd` |

- Autor: `learning-designer`. Revisor: `language-auditor` (distinto del autor; no escribió nada de este contenido).
- Variante de inglés aplicada: americano (ADR-0003)
- Alcance: los 24 ítems (8 de art-1, 16 de art-2), las 52 retroalimentaciones (42 por opción en los 14 ítems de opción múltiple y 10 de ítems escritos), los dos textos de apoyo, los títulos, las instrucciones y los objetivos. Se revisaron todos, no una muestra, con los criterios 1 a 7 de la rúbrica y sabiendo cómo muestra el motor cada texto (`02-design.md` §1.4 y §1.5).
- Validación de esquema: `npm run validate:content` → `Contenido válido: 2 archivo(s) de actividad revisado(s).`

## Hallazgos

| # | Ítem/ubicación | Severidad | Problema | Corrección propuesta | Evidencia | Respuesta del autor | Estado |
|---|---|---|---|---|---|---|---|
| H1 | art-2 q12 (`answerKey` y `feedback`) | Mayor | La clave acepta `more colourful` y la retroalimentación, que ven todos los alumnos, escribe la forma británica `colourful`. No cumple ADR-0003 ni el Caso 11 (detalle en "Puntos abiertos", 1) | **Opción A (recomendada, cumple sin decisiones nuevas):** `"answerKey": ["more colorful"]` y `feedback`: "`Colorful` es un adjetivo largo, de tres sílabas: no lleva `-er`, sino `more` delante: `more colorful`. En inglés americano, la variante de este curso, se escribe sin `u`." **Opción B:** aceptar la variante sin mostrarla, solo si Jonattan registra esa excepción en `01-spec.md` o en un ADR nuevo. El auditor no puede concederla | ADR-0003, "Consecuencias": la clave puede aceptar la forma británica "cuando la actividad no evalúa ortografía". Las instrucciones de art-2 dicen "La ortografía cuenta" y O3 en el spec dice "la ortografía cuenta". El Caso 11 cita `color` como forma británica prohibida. La pista ya muestra `(colorful)` con ortografía americana | Aplicado (opción A): `answerKey` queda en `["more colorful"]` y la retroalimentación es la propuesta, literal; ya no menciona la forma británica. | Abierto |
| H2 | art-2 `instructions` (afecta a q8, q13 y, en menor medida, q10) | Mayor | La instrucción pide "la forma correcta de la palabra que aparece entre paréntesis", sin decir comparativo o superlativo. Con la palabra de la pista sin cambiar, algunas oraciones quedan gramaticales y con sentido, y el motor las marca "Incorrecto": q8 "The **tall** one is 30 feet high", q13 "this is the **famous** mural in the neighborhood", q10 "Drawing with a pencil is the **easy** one" (q10 es menos natural, pero posible). Eso choca con el criterio 3 (una sola respuesta correcta) y con el 4 (instrucción sin ambigüedad) | En `instructions`: "Lee el repaso de reglas. Después responde cada pregunta: en unas eliges una opción y en otras escribes el comparativo o el superlativo de la palabra entre paréntesis. Escribe solo lo que falta en el hueco: si la oración ya trae `the`, no lo repitas. La ortografía cuenta, así que revisa antes de elegir Comprobar. Tienes un solo intento por pregunta y puedes releer el repaso cuando quieras." No da la respuesta: el alumno sigue eligiendo entre comparativo y superlativo y la forma. También resuelve H3 | Rúbrica, criterio 3: "Cada ítem tiene exactamente una respuesta correcta"; criterio 4: "Claras, breves, sin ambigüedad". Tabla de severidades: "instrucción ambigua" es Mayor. En q7, q9, q11, q12, q14 y q16 no pasa porque `than` obliga al comparativo. En q15 tampoco ("the bad painting in the whole exhibition" no es natural) | Aplicado: `instructions` de art-2 con el texto propuesto, literal ("escribes el comparativo o el superlativo de la palabra entre paréntesis. Escribe solo lo que falta en el hueco: si la oración ya trae `the`, no lo repitas."). | Abierto |
| H3 | art-2 q8, q10, q13 y q15 (`the` en el enunciado) | Menor | Es justo no aceptar "the tallest", porque la oración quedaría "The the tallest one". La retroalimentación de los cuatro ítems lo explica, pero la instrucción no lo anticipa. El repaso enseña "El superlativo [...] lleva `the`", así que en q8, el primer superlativo escrito, un alumno que sabe la forma puede perder el punto por repetir `the` (detalle en "Puntos abiertos", 4) | La segunda oración que propone H2 ("Escribe solo lo que falta en el hueco: si la oración ya trae `the`, no lo repitas."). La clave no se cambia: aceptar "the tallest" validaría un artículo repetido | `02-design.md` §1.5: "si el enunciado ya trae `the`, la clave es 'biggest'". En un ítem escrito fallado el motor muestra "Tu respuesta" y "Respuesta correcta", así que el alumno lo aprende en q8 y no lo repite en q10, q13 ni q15 | Aplicado con H2: es la segunda oración de la nueva instrucción. De acuerdo en no tocar la clave. | Abierto |
| H4 | art-1 q7 (`prompt`) | Menor | "Which **place** does Sofía prefer, and why?" no encaja con la respuesta correcta, "The murals": un mural no es un lugar. El texto compara `murals` con `museum paintings` | `prompt`: "What does Sofía prefer, and why?". En la retroalimentación de la opción "Both", cambiar "compara los dos lugares" por "compara las dos cosas" | Texto: "I prefer murals to museum paintings" | Aplicado: `prompt` = "What does Sofía prefer, and why?". En la retroalimentación de "Both" puse "compara los murales con las pinturas del museo y elige" en vez de "compara las dos cosas": nombra lo que se compara, con las palabras del texto. | Abierto |
| H5 | art-1 q2 (opción correcta) | Menor | "Nothing. The tour was free." es la única opción con dos oraciones y punto final (las otras son "$25" y "$20"), y es mucho más larga que los distractores: el alumno puede acertar solo por la forma | Texto de la opción: "Nothing". La retroalimentación de esa opción ya explica `free` | Rúbrica, severidades: "Puntuación inconsistente" es Menor | Aplicado: la opción dice "Nothing". Su retroalimentación suma "no pagó nada" para unir la opción con `free`. La posición de la correcta no cambia (C). | Abierto |
| H6 | art-2 q3, retroalimentación de "the most good" | Menor | "Aunque en español pienses 'la más buena', en inglés se dice `the best`" parte de una premisa floja: para hablar de habilidad, en español se dice "la mejor pintora". "Más bueno" se prefiere solo en el sentido de "bondadoso". El error \*the most good viene de generalizar la regla de `most`, no de calcar el español | "`Good` es irregular, como "bueno" en español, que tiene "mejor": su superlativo no se forma con `most`. Se dice `the best`, igual que decimos "la mejor pintora"." Así se aprovecha que el español también es irregular en este punto | RAE, DPD, s. v. *bueno*: *mejor* "se usa en todos los significados de bueno", pero "en los sentidos de 'bondadoso' y de 'gustoso o apetecible' se emplea con preferencia más bueno" (texto tomado del buscador; rae.es respondió 403) | Aplicado con el texto propuesto, literal. Cobertura: si q3 deja de contarse como transferencia, O4 conserva 5 ítems de transferencia (q1, q2, q4, q5, q6) y sigue cumpliendo el Caso 10. | Abierto |
| H7 | art-2 `supportText`, párrafo 2 | Menor | "Si terminan en consonante, vocal y consonante, duplican la última letra" generaliza de más: aplicada a adjetivos A1-A2 que terminan en `w` produce \*newwer, \*slowwer o \*lowwer. Ningún ítem lo evalúa, pero el alumno se lleva la regla | "...duplican la última letra (`big`, `bigger`), salvo si terminan en `w` (`new`, `newer`)." Son 5 palabras más en español (de 70 a 75) | El Cambridge Dictionary blog formula la regla por sonido: "when one-syllable adjectives end with a single short vowel and a consonant, you need to double the consonant". Las formas estándar son newer, slower y lower | Aplicado con el texto propuesto: "duplican la última letra (`big`, `bigger`), salvo si terminan en `w` (`new`, `newer`)". | Abierto |
| H8 | art-2 q5, retroalimentación de "than" | Menor | Es correcta, pero desperdicia la transferencia positiva: en el español normativo el segundo término de *preferir* va con *a* ("prefiero los murales a las pinturas"), justo como `to` en inglés | "En inglés `prefer` va con `to`, no con `than`, igual que en español lo normal es "prefiero los murales a las pinturas". `Than` acompaña a comparativos como `more` o `bigger`." | RAE, DPD, s. v. *preferir*: el segundo término va normalmente introducido por la preposición *a* (texto tomado del buscador; rae.es respondió 403). Rúbrica, criterio 5: considerar los errores típicos de hispanohablantes | Aplicado con un ajuste: añadí "con 'a' y no con 'que'" al final de la comparación con el español. Así la explicación nombra también el calco que lleva a elegir `than`, no solo la transferencia positiva. | Abierto |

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

## Veredicto

- [ ] Aprobado (sin bloqueantes ni mayores abiertos)
- [x] Rechazado — corregir: **H1, H2** (mayores). Recomendados, sin impedir la aprobación: H3 (se resuelve con el texto de H2), H4, H5, H6, H7 y H8.

Tras corregir, se pide una nueva revisión sobre la versión nueva (otro `git hash-object`). Solo se revisarán de nuevo los ítems tocados y la instrucción de art-2.
