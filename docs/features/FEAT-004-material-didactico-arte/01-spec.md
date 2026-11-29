# FEAT-004 — Material didáctico en la unidad de arte: presentar antes de practicar y escribir con modelo

> Qué y para quién. Sin decisiones técnicas (eso va en 02-design.md).
> Lo escribe `learning-designer` (contenido) o `software-engineer` (plataforma).

- Autor: `learning-designer`, Fase A (propuesta) · Fecha: 2026-11-29 · Estado:
  **aprobado por Jonattan el 2026-11-29** con las opciones recomendadas (ver "Aprobación de Jonattan").
- Insumos leídos: `00-brief.md`; `docs/features/FEAT-002-arte-y-expresion-creativa/01-spec.md`
  (R7 y duda 5); `content/art-1-museum-or-murals/activity.json` y
  `content/art-2-comparatives-superlatives/activity.json`; `src/content-schema/activity.ts`;
  el motor `src/engines/quiz/`; ADR-0001, 0003, 0004, 0005 y **0008** (interfaz en inglés,
  aceptado el 2026-11-29, durante esta fase); `docs/standards/diseno-visual.md`; material
  base local `materials/private/FEAT-002/` (no se cita ni se copia aquí).
- Cambio de reglas durante esta fase: ADR-0008 reemplaza el límite duro 5. **La app va en
  inglés**: instrucciones, botones, retroalimentación y repasos. Este spec ya está escrito
  con esa regla; el apoyo en español queda como duda 3.

## Diagnóstico: qué se enseña frente a qué se evalúa (con evidencia)

Medido sobre `content/` en `main` @ `03f9867` con un script de Python (sección «Cómo se
verificó»).

| Actividad | Qué enseña antes de evaluar | Qué evalúa | Hueco |
|---|---|---|---|
| art-1 | Una lectura de 216 palabras (es input, no presentación) | 8 ítems: 5 de O1 y 3 de O2 | Las palabras de O2 (`realistic`, `mural`, `painting`) se evalúan sin presentarse; su significado llega solo en la retroalimentación, después de responder |
| art-2 | Un repaso de 147 palabras (112 en español) que se lee de corrido al inicio | 16 ítems: 6 de O4 y 10 de O3 | Ningún ejemplo modelado ni par de contraste. Los errores por calco de O4 (\*bigger that, \*prefer … than) aparecen por primera vez como distractores. **9 de las 11 respuestas aceptadas de O3 están literalmente en el repaso** (`older`, `bigger`, `easiest`, `nicer`, `more colorful`, `most famous`, `better`, `worst`, `farther`), y el repaso se puede releer mientras se responde: el ítem mide si el alumno encuentra el ejemplo, no si aplica la regla |
| Unidad completa | — | 24 ítems, ninguno pide más de dos palabras | La meta del taller es expresar preferencias, y ninguna actividad pide producir una oración propia |

## Objetivos de aprendizaje

- Nivel CEFR: **A2** (el de la unidad; el material dice "A2.2", que no es un nivel CEFR).
- Público: adultos hispanohablantes con nivel A2 que practican por su cuenta, en móvil o
  computadora, sin cuenta ni profesor. Desde ADR-0008 leen la interfaz en inglés.
- Al terminar, el alumno puede:

| ID | El alumno puede… | Cómo se observa | Actividad | Qué cambia en FEAT-004 |
|---|---|---|---|---|
| O1 | Comprender un texto corto sobre arte: qué se compara, qué datos se dan, qué prefiere quien escribe y por qué | Opción múltiple sobre la lectura | art-1 | Nada en los ítems. Gana vocabulario presentado antes de leer (P1) |
| O2 | Reconocer en contexto vocabulario para describir arte (formas y adjetivos) | Elige el significado de palabras del texto | art-1 | Nada en los ítems. Se presenta antes de evaluarse (P1) |
| O3 | Escribir el comparativo y el superlativo de adjetivos regulares e irregulares con la ortografía correcta | Escribe la forma en un hueco | art-2 | Nada en los ítems. Cada patrón se modela antes de su primer ítem (P1) |
| O4 | Elegir la estructura correcta para comparar y expresar preferencias, sin calcar el español | Elige la opción u oración correcta | art-2 | Nada en los ítems. Cada error por calco se presenta en un par de contraste antes de su ítem (P1) |
| **O5** (nuevo) | Unir una opinión con su razón usando `because`, `but` y `and`, **sin omitir el sujeto** (`because they are`, no \*`because are`; `It is`, no \*`Is`) | Opción múltiple y respuesta escrita corta (con clave) | art-3 (nueva) | Nuevo. Ver R3 |
| **O6** (nuevo) | Escribir de 3 a 5 oraciones que digan qué forma de arte prefiere y por qué, con al menos un comparativo | **Autoevaluado, sin puntaje**: compara su texto con 2-3 modelos y una lista de autocontrol (P3). La app no lo corrige ni lo envía (ADR-0001) | art-3 (nueva) | Nuevo |

Por qué O5 y O6 son A2: el descriptor general de producción escrita A2 del CEFR habla de
escribir frases y oraciones sencillas unidas con conectores simples como `and`, `but` y
`because` (fuente secundaria: [descriptores CEFR por unidad, A2](https://www.scribd.com/document/457257458/a2-cee-cefr-by-unit-pdf);
el auditor lo contrasta con el CEFR Companion Volume de 2020). La omisión del sujeto por
transferencia de una lengua de sujeto nulo como el español aparece justo desde A2 según un
estudio de Oxford ([ORA, "The role of L1 typology and L2 proficiency in null subject
transfer"](https://ora.ox.ac.uk/objects/uuid:57323661-1ae8-46ff-a889-57e8fc331892); dato
tomado del resumen del buscador, sin leer el artículo completo).

Los ids siguen la numeración de la unidad (O1-O4 son de FEAT-002) para que no haya dos O1
en la misma unidad.

## Formato propuesto

**Juego individual** (`individual-game`) sobre el motor `quiz` **extendido**, no un motor
nuevo: la actividad pasa a ser una secuencia de ítems evaluados y **bloques no evaluados**
(presentación y escritura guiada). Requiere `02-design.md` (`software-engineer`) y un ADR
que extienda ADR-0004.

### Dónde va cada propuesta

| Propuesta | Dónde | Por qué |
|---|---|---|
| **P1** Presentación antes de practicar | **Dentro de art-1 y art-2** | La presentación tiene que estar pegada a la práctica que prepara. En una actividad aparte, quien entra directo a art-2 (el acceso es abierto y el orden no se impone) se la salta. Los ítems aprobados no cambian |
| **P3** Escritura guiada con modelo | **Actividad nueva, art-3** | (1) Integra O1-O4: va después de leer (art-1) y de la gramática (art-2). (2) Al final de art-2 la llevaría a ~20 min, contra la razón de R1 de FEAT-002 (actividades de 9-13 min, aprobada por Jonattan). (3) Sin persistencia, una recarga borra el texto: cuanto más corta la actividad, menos se pierde. (4) Prueba el bloque de escritura aislado, antes de que FEAT-005 lo reutilice |
| **P2** Repasar fallados + art-3 de práctica | Fuera; feature aparte (R7) | Ver «Alcance» |
| **P4** Ordenar palabras | Fuera | P3 ya da producción. Es un tipo de ítem nuevo, y FEAT-002 lo descartó por el costo de hacerlo accesible con teclado y a 360 px. Puede entrar con FEAT-005 si el juego lo necesita |
| **P5** Audio de la lectura | Fuera | Bloqueado por D2 |

Respuesta corta a la pregunta del encargo: **ambas**. P1 dentro de las actividades
existentes; P3 en una actividad nueva.

### Secuencia prevista por actividad (esqueleto; el contenido se escribe en Fase B)

| Actividad | Secuencia | Ítems evaluados | Duración estimada |
|---|---|---|---|
| art-1 | 2 tarjetas de vocabulario (formas de arte; adjetivos) → lectura → 8 ítems sin cambios | 8 | 11-13 min (hoy 9-11) |
| art-2 | 6-7 tarjetas de ejemplos, cada una justo antes de su grupo de ítems: `than` y \*`more bigger` → q1-q2; `the best` e `in` con lugares → q3-q4; preferencias → q5-q6; `-er`/`-est` → q7-q8; cambios de ortografía → q9-q11; `more`/`the most` → q12-q13; irregulares → q14-q16. El repaso queda como resumen para releer y deja de leerse completo al inicio | 16 | 13-15 min (hoy 11-13) |
| art-3 (nueva) | Tarjeta «frases para opinar» (la tarjeta R7 de FEAT-002) → ítems de conectores → tarjeta «la oración lleva sujeto» → ítems de sujeto → bloque de escritura con modelos y lista | ~6 (±1) | 10-14 min |

Base de la estimación (hipótesis, no medición): unos 25 s por tarjeta, los tiempos por
ítem de FEAT-002 y unos 5-8 min para planear, escribir 40-70 palabras en el móvil y
compararlas con los modelos. Con instrucciones y retroalimentación en inglés, un alumno A2
lee más despacio que en español: la duración se recalcula en Fase B.

Id propuesto para la actividad nueva: `art-3-your-opinion` (queda fijo desde el primer
merge). El inicio ordena por id, así que aparece después de art-2, en el orden
pedagógico: leer, gramática, escribir.

## Idioma: interfaz en inglés (ADR-0008)

### Criterio de nivel para instrucciones, interfaz y retroalimentación

ADR-0008 fija el nivel: igual o inferior al CEFR de la actividad. Para A2, propongo que
el auditor lo juzgue así:

1. **Vocabulario A1-A2.** Referencia: English Vocabulary Profile de Cambridge. Fuera de esa
   banda solo entra la lista cerrada de metalenguaje del punto 4.
2. **Oraciones cortas** (guía: 15 palabras como máximo), una acción por oración, imperativo
   y presente simple. Sin voz pasiva, sin modismos ni phrasal verbs por encima de A2.
3. **Primero el ejemplo y después el término.** Se escribe "Short words like `old` and
   `dark`: add `-er`" en lugar de "One-syllable adjectives take -er".
4. **Metalenguaje en lista cerrada**, cada término con un ejemplo la primera vez que aparece
   en la actividad: `word`, `letter`, `sentence`, `answer`, `comparative`, `superlative`,
   `adjective`, `vowel`, `consonant`, `subject`. El spec de cada feature declara su lista;
   un término fuera de ella es hallazgo mayor, como cualquier instrucción por encima del
   nivel (rúbrica, criterio 4).
5. **Vocabulario fijo de interfaz.** La misma palabra para la misma acción en toda la app:
   el alumno la aprende una vez. Propuesta de nivel (el texto final lo cierran
   `ui-designer` y `software-engineer`; el auditor verifica el nivel):

| Hoy | Propuesta | | Hoy | Propuesta |
|---|---|---|---|---|
| Empezar | `Start` | | Pregunta 3 de 16 | `Question 3 of 16` |
| Comprobar | `Check` | | Correcto / Incorrecto | `Correct` / `Incorrect` |
| Siguiente | `Next` | | Tu respuesta / Correcta | `Your answer` / `Correct answer` |
| Ver resultado | `See your score` | | Acertaste 6 de 8. | `You got 6 of 8 right.` |
| Repetir actividad | `Try again` | | Para repasar | `Review these questions` |
| Releer el texto | `Read the text again` | | Objetivos / Instrucciones | `Goals` / `What to do` |
| Volver al inicio | `Back to all activities` | | Elige una opción antes de comprobar. | `Choose an answer first.` |
| (nuevo) | `Continue` | | (nuevo, escritura) | `See example answers`, `Check your text` |

6. **Retroalimentación**: dos o tres oraciones como máximo. La regla en una oración, con
   ejemplo; sin repetir "Incorrect", porque la interfaz ya lo dice.

### Apoyo en español a nivel A2

No lo decido: es la **duda 3**, con opción recomendada. Mientras Jonattan no decida, todo
va en inglés, que es la regla por defecto de ADR-0008. El contrato de bloques de abajo
marca qué campos solo existirían si aprueba apoyo en español.

### Efecto sobre el marcado de idioma de ADR-0004 (necesidad; el mecanismo lo diseña `software-engineer`)

Hoy el documento es `lang="es"` y el inglés va entre comillas invertidas dentro de los
textos en español, con `lang="en"` y la ficha amarilla. Con la interfaz en inglés, el
contenido necesita poder expresar tres cosas distintas:

| Necesidad | Ejemplo | Qué debe pasar al mostrarlo |
|---|---|---|
| N1. Página en inglés | Toda la app | El documento declara inglés. El inglés de juego (enunciados, opciones, lectura, ejemplos, modelos) ya no necesita cambiar de idioma, pero **conserva `translate="no"`** (ver N4) |
| N2. Forma mencionada dentro de una explicación en inglés | "Use `than` after a comparative: `bigger than`." | Se distingue visualmente de la explicación (cumple el papel de la ficha de hoy) y no se traduce. No cambia el idioma de lectura. Vale también para formas incorrectas citadas ("not `more bigger`"): la prosa dice que es incorrecta |
| N3. Fragmento en español (solo si se aprueba la duda 3) | "In Spanish you say «más grande que»." | Se marca como español (`lang="es"`) para que el lector de pantalla lo pronuncie bien y se distingue visualmente. Ningún fragmento en español puede quedar sin marca |
| N4. Protección ante el traductor del navegador | Un alumno acepta "Traducir a español" en Chrome | Con la interfaz en inglés, el navegador ofrecerá traducir la página. Interfaz y explicaciones pueden traducirse si el alumno lo elige: es apoyo no controlado y opcional. El contenido de aprendizaje y las formas mencionadas **no se traducen nunca**: si no, la traducción revelaría respuestas o reemplazaría la lectura |

Consecuencias para el contrato de contenido: los campos que hoy son "texto en español"
(título, instrucciones, objetivos, retroalimentación, repaso) pasan a ser texto en inglés
que admite N2, y N3 si se aprueba. Los campos de contenido puro (enunciado, opción, pista,
clave, lectura) siguen en inglés y sin marcas, como hoy. Los mensajes del gate y la
documentación interna siguen en español: no son interfaz de la app (ADR-0008, punto 3).

### Migración de art-1, art-2 y la plataforma

**Recomendación: entra en FEAT-004 como Entrega 1, con su propio PR, revisión y QA, antes
de los bloques didácticos (Entrega 2).** Un solo `02-design.md` cubre las dos entregas
(duda 2).

Por qué:

1. ADR-0008 asigna a FEAT-004 el diseño del mecanismo de marcado, y el contenido de los
   bloques nuevos se escribe con ese mecanismo: tiene que existir antes.
2. Nada de idiomas mezclados en producción: cada merge a `main` publica. Si los bloques
   salieran antes que la migración, art-1 y art-2 mostrarían tarjetas en inglés y
   retroalimentación en español.
3. Dos PRs más chicos que uno: la migración tiene poca ambigüedad, porque Jonattan ya
   decidió. Los bloques tienen dudas pedagógicas abiertas. Juntos, el PR sería el más
   grande del proyecto, y cada ronda maker+QA de FEAT-001 costó ~400-600 mil tokens.
4. Frente a una feature aparte: se evitan dos diseños del esquema y del marcado y no se
   renumera la hoja de ruta (FEAT-005 sigue siendo el juego).

Costo aceptado: el repaso de art-2 (7 textos) se reescribe en las dos entregas. Para
reducirlo, la Entrega 1 ya aplica los ejemplos nuevos de R2 al repaso (si se aprueba la
duda 8).

Tamaño estimado de la Entrega 1 (estimación por conteo; no es un inventario cerrado):

| Parte | Medida |
|---|---|
| Contenido a reescribir en inglés A2 | **67 textos, ~1.700 palabras** (medido): art-1, 28 textos y 647 palabras (título, instrucciones, 2 objetivos, 24 retroalimentaciones); art-2, 39 textos y 1.053 palabras (título, instrucciones, 2 objetivos, repaso de 7 textos, 28 retroalimentaciones) |
| Textos de la interfaz | ~10 archivos de `src/` con textos visibles (inicio, página de actividad, fichas, motor, retroalimentación, progreso, 404, `layout.tsx` con `lang="es"`) |
| Tests que afirman textos en español | 7 archivos, 67 líneas (`QuizView.test.tsx` concentra 46). Cambian los literales; ninguna aserción se relaja |
| Esquema y marcado | Los campos en español pasan a inglés con N2 (y N3 si se aprueba); `supportText` en español desaparece |
| Revisión | 1-2 rondas de auditoría (estimación): cada retroalimentación se compara con la original para confirmar que sigue explicando el mismo porqué |

Fuera de esta migración: `README.md` y el About del repo (ADR-0008, punto 2), que los
hace el orquestador.

## Contrato pedagógico del bloque no evaluado

Necesidad de contenido para `software-engineer` (`02-design.md`) y para el ADR que
extiende ADR-0004 (lo redactan ellos y el orquestador). Aquí está el qué, no el cómo.

### Principios

1. **No evaluado significa sin clave, sin puntaje y sin envío.** Ningún bloque suma ni resta
   al resultado ni aparece en «para repasar». Lo que escribe el alumno no se corrige, no se
   envía a ningún servicio, no se guarda en el navegador (ni `localStorage`, ni
   `sessionStorage`, ni cookies) y se pierde al recargar (ADR-0001; sin persistencia, D4).
2. **Toda presentación lleva a práctica.** Una tarjeta declara los objetivos que prepara, y
   cada uno tiene al menos un ítem o bloque de escritura después de ella.
3. **Una tarjeta no es evidencia.** No cuenta para la cobertura de objetivos de ADR-0004
   (punto 3): presentar no observa nada.
4. **El ejemplo no es la respuesta** (R2). Los ejemplos de una tarjeta no reproducen la
   respuesta ni la opción correcta de los ítems que prepara. Excepción: los tres
   irregulares (`good`, `bad`, `far`), que no tienen alternativa.
5. **Sin muros de texto** (R5; FEAT-003, problema P2): límites por bloque y como mucho dos
   bloques no evaluados seguidos.
6. **Extensible.** Un tipo de bloque nuevo (por ejemplo, las escenas de FEAT-005) entra como
   variante nueva con estas mismas reglas, igual que un tipo de ítem nuevo en ADR-0004.

### Tipos de bloque y campos

Idioma de cada campo: «contenido» es inglés de aprendizaje, sin marcas y con
`translate="no"`; «interfaz» es inglés al nivel de la actividad, con N2. Los campos
marcados «solo si duda 3 = B» no existen si Jonattan elige todo en inglés.

**1. Tarjeta de glosario** (palabras o frases útiles). La usan art-1 (vocabulario) y art-3
(frases para opinar).

| Campo | Idioma | Obligatorio | Regla |
|---|---|---|---|
| Título | Interfaz | Sí | Corto: "Words for art" |
| Entradas | — | Sí, de 1 a 6 | — |
| · Término | Contenido | Sí | Palabra o frase. Puede llevar un hueco `___` si es un marco ("I prefer ___ to ___") |
| · Significado | Interfaz | Sí | Definición simple en inglés A1-A2. No repite la redacción de la opción correcta del ítem que la evalúa |
| · Equivalente en español | Español (N3) | Solo si duda 3 = B | Una palabra o frase corta |
| · Ejemplo | Contenido | Sí | Una oración. Si la palabra está en la lectura de art-1, se usa la oración de la lectura |
| · Nota | Interfaz | No | Uso o confusión típica: "`paint` is what you use; a `painting` is the picture" |
| Objetivos que prepara | — | Sí, 1 o más | Ids declarados en la actividad |

**2. Tarjeta de ejemplos** (regla mínima y pares de contraste). La usan art-2 y art-3.

| Campo | Idioma | Obligatorio | Regla |
|---|---|---|---|
| Título | Interfaz | Sí | — |
| Regla | Interfaz | Sí | Dos oraciones como máximo, con el ejemplo primero |
| Ejemplos | — | Sí, de 1 a 4 | — |
| · Forma correcta | Contenido | Sí | Oración modelo. Se muestra primero y con más jerarquía |
| · Forma incorrecta | Contenido | No | Solo el error típico que evalúa algún ítem posterior. **Siempre se muestra con un rótulo de texto de incorrecto**, leído antes que la oración (V2); nunca puede verse como modelo |
| · Cómo se dice en español | Español (N3) | Solo si duda 3 = B | La forma española que provoca el calco: «más grande que» |
| · Nota | Interfaz | No | Una oración |
| Objetivos que prepara | — | Sí, 1 o más | — |

**3. Bloque de escritura guiada** (P3). Lo usa art-3.

| Campo | Idioma | Obligatorio | Regla |
|---|---|---|---|
| Título | Interfaz | Sí | — |
| Tarea | Interfaz | Sí | Qué escribir y cuánto: "Write 3 to 5 sentences." |
| Pregunta | Contenido | Sí | La de P3, con redacción final en Fase B |
| Comienzos de oración | Contenido | No, de 0 a 4 | Visibles mientras escribe |
| Modelos | — | Sí, 2 o 3 | Con preferencias distintas (R6) |
| · Texto del modelo | Contenido | Sí | A2, 70 palabras como máximo. Uno mínimo (3 oraciones) y uno más completo (5), para que el objetivo se vea alcanzable |
| · Qué hace bien | Interfaz | Sí | Nombra las estructuras que usa: "It uses `prefer … to` and gives two reasons with `because`." |
| Lista de autocontrol | Interfaz | Sí, de 3 a 6 | En primera persona ("I gave a reason with `because`."). Cada punto remite a O3-O6. Marcarla no suma puntaje |
| Objetivo | — | Sí | Un objetivo autoevaluado |

Textos fijos del motor, no del contenido (los revisa el auditor por nivel): el aviso de
privacidad ("We do not save or send your text. If you reload the page, it is deleted.") y
los botones.

**Objetivo autoevaluado.** Un objetivo declara si es evaluado (como hoy) o autoevaluado.
El autoevaluado se cubre con al menos un bloque de escritura y no con ítems. En la
pantalla inicial se ve como tal (por ejemplo, "not scored").

### Cómo se intercala con los ítems

| # | Regla |
|---|---|
| S1 | La actividad es una sola secuencia ordenada de ítems y bloques. El orden del contenido es el de presentación, como hoy |
| S2 | "Question k of N", las teselas de progreso, el mural del resultado, la ficha "N questions" del inicio y "You got X of N right" cuentan **solo los ítems evaluados** |
| S3 | Un bloque avanza con un solo botón (`Continue`; en escritura, tras ver los modelos, `Next`). Sin `Check` |
| S4 | Toda actividad tiene al menos un ítem evaluado. Cobertura: cada objetivo evaluado necesita al menos un ítem; cada objetivo autoevaluado, al menos un bloque de escritura. Las tarjetas no cuentan |
| S5 | Ninguna tarjeta queda huérfana: cada objetivo que prepara tiene un ítem o un bloque de escritura después de ella |
| S6 | Como mucho dos bloques no evaluados seguidos |
| S7 | El texto de apoyo (la lectura de art-1, el resumen de art-2) se puede releer durante toda la secuencia, como hoy. La pantalla inicial no repite lo que presentan las tarjetas (art-2) |
| S8 | art-1: el vocabulario se ve **antes de la lectura** (preferido). Si complica el motor, se acepta después de la lectura y antes del primer ítem, porque la lectura se puede releer |
| S9 | No hay vuelta atrás entre pasos, igual que con los ítems. `Try again` reinicia todo, incluido el texto escrito y la lista |
| S10 | Escritura: primero se intenta y después se ve el modelo. Los modelos y la lista aparecen cuando el alumno los pide, debajo del campo, y el campo sigue editable para revisar. Si el campo está vacío no se bloquea (duda 5) |
| S11 | Campo de escritura: marcado como inglés, sin autocorrección ni autocompletado. Sin corrector ortográfico del navegador: la lista pide revisar la ortografía (O3), y la autocorrección del móvil cambiaría errores sin que el alumno lo note |

Lo que el bloque **no** hace: no califica, no compara el texto con los modelos, no cuenta
palabras para puntuar, no guarda y no envía.

## Necesidades visuales (para `ui-designer`, dentro de «Mosaico»)

1. **Tarjeta de glosario**: el término con jerarquía de inglés de juego, el significado
   como texto secundario y el ejemplo en inglés. Hasta 6 entradas apiladas a 360 px, sin
   scroll horizontal.
2. **Tarjeta de ejemplos**: la forma correcta con rótulo e ícono ✓ y la incorrecta con
   rótulo de texto, ícono ✗, tachado y menor jerarquía. Nunca solo color (V2). La línea en
   español, si se aprueba, con estilo propio.
3. **Distinguir bloque de pregunta**: un bloque no muestra "Question k of N" ni se parece a
   un ítem por responder. Un rótulo del tipo "Before you practice" y una tesela propia.
   Que no sugiera puntaje.
4. **Progreso y resultado**: las teselas y el mural siguen siendo uno por ítem evaluado.
   `ui-designer` decide si los bloques se ven en la tira (sin contar como pregunta) o no.
5. **Bloque de escritura**: pregunta destacada; comienzos de oración visibles; campo
   multilínea que el teclado del móvil no tape; aviso de privacidad visible; botón para
   ver los modelos; modelos en tarjetas ("Example 1"); lista con casillas de 44 px o más.
   **Sin verde ni rojo**: es autocontrol, no corrección.
6. **Forma mencionada (N2) y fragmento en español (N3)**: la ficha amarilla de hoy
   («inglés dentro de un texto en español») cambia de papel. Hay que actualizar la
   identidad vigente en `docs/standards/diseno-visual.md` (ADR-0008 lo anticipa).
7. **Interfaz en inglés**: revisar que los textos nuevos, a veces más largos, no rompan
   botones, fichas ni la cabecera compacta a 360 px.
8. **Íconos nuevos**, si hacen falta (presentación, escritura): SVG propios en tokens (V8),
   con la regla de `forced-colors` del estándar.
9. **Movimiento**: si los modelos aparecen con animación, que respete
   `prefers-reduced-motion` (V6).
10. **Inicio**: la tarjeta de art-3 usa el componente existente.

## Recomendaciones del diseñador

| # | Recomendación | Por qué | Estado |
|---|---|---|---|
| R1 | P1 dentro de art-1 y art-2; P3 en una actividad nueva (art-3) | Ver «Dónde va cada propuesta» | En alcance (duda 4) |
| R2 | **El ejemplo no es la respuesta**: tarjetas y resumen modelan con adjetivos y oraciones distintos de los de los ítems (`dark`, `hot`, `busy`, `large`, `expensive` en lugar de `old`, `big`, `easy`, `nice`, `colorful`). Solo los irregulares coinciden | Hoy 9 de 11 respuestas de O3 están en el repaso que se relee mientras se responde. Con ejemplos distintos, el ítem mide si el alumno aplica la regla | En alcance (duda 8) |
| R3 | **O5: la oración en inglés lleva sujeto** (\*`because are free`, \*`Is more relaxing`) | Error típico de hispanohablantes, que sale justo al dar razones, es decir, en la tarea de P3. Ni el material ni FEAT-002 lo tratan; aparece desde A2 (fuente en «Objetivos») | En alcance (duda 7) |
| R4 | Pares de contraste con la forma incorrecta rotulada, y solo para el error que evalúa un ítem | Nombrar el calco es lo que más ayuda en O4. Limitarlo al error evaluado reduce la exposición a formas incorrectas | En alcance (duda 6) |
| R5 | Límites anti-muro: 6 entradas por glosario, 4 ejemplos por tarjeta, reglas de 2 oraciones y como mucho 2 bloques seguidos | P1 agrega texto; FEAT-003 ya tuvo que resolver la pantalla inicial de art-2 como muro (P2 de ese spec) | En alcance |
| R6 | Modelos con preferencias distintas (museos; arte callejero; los dos, según el caso), sin repetir la opinión ni las razones de Sofía. Sin personas reales ni obras protegidas | Que no parezca que hay una opinión correcta; que no se copie la lectura; P3 y P13 de FEAT-002 | En alcance |
| R7 | **P2 en una feature aparte**, después de FEAT-005. El id de su set de práctica sería `art-4-…` | Repetir el mismo ítem justo después de ver la explicación mide memoria inmediata: el valor real lo dan los ítems nuevos por patrón. Barajar opciones es una necesidad que FEAT-005 ya trae (rejugabilidad, `game-designer`). Tamaño estimado de P2: un estado nuevo del motor con barajado y unos 15 ítems con retroalimentación por opción, comparable a art-2, cuya revisión tomó 3 rondas en FEAT-002 | Fuera de alcance (duda 1) |
| R8 | P4 y P5 fuera | Ver «Dónde va cada propuesta» | Fuera |
| R9 | Instrucciones en inglés con lista cerrada de metalenguaje, el ejemplo antes que el término y vocabulario fijo de interfaz | Que un A2 sepa qué hacer sin ayuda (ADR-0008); que el auditor tenga un criterio verificable | En alcance |
| R10 | Mantener `translate="no"` en todo el contenido de aprendizaje y en las formas mencionadas (N4) | Con interfaz en inglés, muchos alumnos aceptarán el traductor del navegador. Sin esa marca, la traducción revelaría respuestas | En alcance |
| R11 | Contrato de bloques extensible, para que FEAT-005 agregue escenas sin cambiar las reglas S1-S9 | El brief dice que FEAT-005 reutiliza el bloque | Para el ADR |
| R12 | Avisar en el bloque de escritura que el texto se borra al recargar. Un botón "Copy my text" (portapapeles, sin red) queda para cuando Jonattan lo pida | Sin persistencia (D4) | Aviso en alcance; copiar, fuera |

## Cobertura del material base (lo que cambia respecto de FEAT-002)

| Parte del material | En FEAT-002 | En FEAT-004 |
|---|---|---|
| Preguntas de discusión tras la lectura | No (producción libre, R7) | **Sí, como escritura autoevaluada** (O6) con una pregunta propia, sin copiar las del material |
| Vocabulario para describir arte (lo pide la preparatoria) | Evaluado (O2) | **Presentado antes de evaluarse** (P1) |
| Tabla de irregulares | Parcial y corregida | Igual, y además modelada antes de practicar |
| Speaking challenge | No | Sigue fuera: oral, y con imágenes de obras protegidas. O5 y O6 preparan para él |
| Pronunciación y video preparatorio | No | Siguen fuera (D2, D3) |

## Alcance

- **Incluye:**
  - **Entrega 1, migración a inglés** (si se aprueba la duda 2): interfaz de la plataforma;
    art-1 y art-2 reescritas en inglés A2 (título, instrucciones, objetivos,
    retroalimentación y repaso) sin tocar enunciados, opciones, claves, pistas ni orden; el
    marcado N1-N4.
  - **Entrega 2, bloques didácticos**: el contrato de bloques (3 tipos, reglas S1-S11);
    P1 en art-1 (2 tarjetas, ~12 entradas) y en art-2 (6-7 tarjetas, más el resumen
    rehecho con R2); art-3 nueva (2 tarjetas, ~6 ítems de O5 con clave y retroalimentación,
    un bloque de escritura con 2-3 modelos y una lista de 3-6 puntos).
  - Necesidades visuales para `ui-designer` y un ADR que extienda ADR-0004 (bloques y, si
    cambia el contrato, marcado).
- **NO incluye:**
  - P2 (repasar fallados, set de práctica nuevo), P4 (ordenar palabras), P5 (audio).
  - Corrección o puntaje de la escritura, con o sin IA (ADR-0001); guardar el texto;
    copiar al portapapeles.
  - Cambiar los ítems aprobados de art-1 y art-2 (enunciados, opciones, claves, pistas,
    orden), salvo un hallazgo del auditor.
  - `README.md` y el About del repo (orquestador, ADR-0008); mensajes del gate y docs
    internos (siguen en español).
  - Imágenes de obras de arte; audio y video (D2, D3); cuenta, puntajes guardados y
    ranking (D4, D7).
- **Tamaño estimado** (estimación, no medición):

| Entrega | Plataforma | Contenido | Rondas de revisión esperadas |
|---|---|---|---|
| 1. Migración | ~10 archivos de interfaz, 7 archivos de test (67 líneas), esquema y marcado | 67 textos, ~1.700 palabras (medido) | 1-2 |
| 2. Didáctico | Secuencia con bloques, 3 tipos de bloque, objetivo autoevaluado, 3 componentes visuales | ~20 entradas y ejemplos en 9-11 tarjetas; ~6 ítems; 2-3 modelos; lista de 3-6 puntos | 2-3 (FEAT-002 tomó 3) |

## Criterios de aceptación

Formato "Caso N". Cada caso dice quién lo verifica: gate, test, `07-review` o
`05-qa-report`.

**Entrega 1 — migración a inglés**

Caso 1. La app está en inglés
- Dado: la app construida / Cuando: QA recorre inicio, las fases de cada actividad y la 404
  / Entonces: el documento declara inglés; todo texto visible está en inglés, salvo
  fragmentos en español marcados (solo si duda 3 = B); el `<title>` también está en inglés
  (test y 05-qa-report).

Caso 2. Instrucciones al nivel de la actividad
- Entonces: cada instrucción, objetivo, retroalimentación, texto de bloque y texto fijo de
  interfaz cumple el criterio de nivel (puntos 1-6). Cada término de metalenguaje está en
  la lista cerrada y tiene ejemplo en su primera aparición (07-review, criterio 4).

Caso 3. La migración no toca los ítems
- Dado: art-1 y art-2 / Cuando: QA compara con `main` @ `03f9867` (por ejemplo, con `jq`
  sobre `items`, sin los campos de retroalimentación) / Entonces: ids, orden, enunciados,
  textos de opción, `correct`, pistas y claves son idénticos. Cada retroalimentación
  migrada explica el mismo porqué que la original, una por una (05-qa-report y 07-review).

Caso 4. Marcado de idioma
- Entonces: el contenido de aprendizaje y las formas mencionadas llevan `translate="no"`;
  las formas mencionadas se distinguen visualmente; ningún fragmento en español queda sin
  marca de idioma, y el esquema rechaza uno sin marcar si la duda 3 = B (test). Con un
  lector de pantalla, el español se pronuncia como español (05-qa-report).

**Entrega 2 — bloques didácticos**

Caso 5. El esquema hace cumplir el contrato
- Entonces: hay tests que rechazan, cada uno con archivo y campo: un glosario con 0 o más
  de 6 entradas; una tarjeta con 0 o más de 4 ejemplos; un bloque de escritura con menos
  de 2 o más de 3 modelos, o con menos de 3 o más de 6 puntos de lista; una tarjeta
  huérfana (S5); tres bloques no evaluados seguidos (S6); un objetivo evaluado cubierto
  solo por tarjetas; un objetivo autoevaluado sin bloque de escritura; una actividad sin
  ítems evaluados (S4); marcas en campos de contenido.

Caso 6. Numeración y puntaje cuentan solo ítems evaluados
- Dado: art-2 con sus tarjetas / Entonces: dice "Question k of 16"; el inicio muestra 8, 16
  y ~6 preguntas; el resultado cuenta solo ítems; ningún bloque aparece en las teselas
  como pregunta, ni en el mural, ni en «Review these questions» (test).

Caso 7. P1 en art-1
- Entonces: antes del primer ítem de O2 (preferiblemente antes de la lectura, S8) hay
  tarjetas de glosario con significado y ejemplo para las palabras de O2 de FEAT-002
  (`mural`, `painting`, `sculpture`, `portrait`, `gallery`, `exhibition`, `colorful`,
  `bright`, `dark`, `realistic`, `abstract`, `famous`), con la nota `paint`/`painting`/
  `painter`. Las que están en la lectura usan su oración. Ningún significado repite la
  opción correcta de q4 o q5 (07-review; la comparación de textos, también por script).

Caso 8. P1 en art-2: cada patrón se presenta antes de su primer ítem
- Entonces: cada uno de los 6 patrones de O4 (`than`/\*`that`; \*`more bigger`;
  `the best`/\*`the most good`; `in`/\*`of` con lugares; `prefer … to`/\*`than`;
  `like … more than`) tiene un par correcto-incorrecto antes de su ítem. Cada patrón de O3
  (`-er`/`-est`, consonante doble, `y` → `i`, `-e`, `more`/`the most`, irregulares) tiene al
  menos un ejemplo modelado antes de su primer ítem. Por script: ninguna tarjeta ni el
  resumen contienen `older`, `tallest`, `bigger`, `easiest`, `nicer`, `more colorful` ni
  `most famous` (R2) (07-review y 05-qa-report).

Caso 9. art-3 cumple su diseño
- Entonces: `art-3-your-opinion` declara A2, O5 (evaluado) y O6 (autoevaluado); tiene ~6
  (±1) ítems de O5, al menos 2 sobre sujeto omitido y 2 sobre `because`/`but`, con clave y
  retroalimentación que explica el porqué. Hay al menos una tarjeta antes de la práctica.
  El bloque de escritura tiene pregunta, 2-3 modelos con preferencias distintas y una lista
  de 3-6 puntos que remiten a O3-O6. El inicio la lista después de art-2 (gate, test y
  07-review).

Caso 10. La escritura no se califica, no se envía ni se guarda (ADR-0001)
- Cuando: el alumno escribe, ve los modelos, marca la lista, termina y repite / Entonces:
  ninguna solicitud de red (panel de red); `localStorage`, `sessionStorage`, IndexedDB y
  cookies quedan vacíos (panel Application); el resultado no menciona ni puntúa el texto;
  el aviso de privacidad está visible; `check:anthropic`, `check:anthropic:build` y
  `check:deps` pasan, sin dependencias nuevas sin aprobar (05-qa-report).

Caso 11. Primero se intenta, después se ve el modelo
- Entonces: los modelos y la lista no se ven hasta que el alumno los pide; el campo sigue
  editable después; la lista no usa los colores de correcto e incorrecto y no cambia el
  puntaje (test y 05-qa-report).

Caso 12. Teclado, foco y lector de pantalla
- Dado: un alumno sin ratón / Entonces: completa las tres actividades con el teclado; tras
  `Continue`, el foco va al encabezado del paso siguiente; el campo de escritura tiene
  etiqueta, se declara en inglés y no tiene autocorrección, autocompletado ni corrector;
  las casillas se operan con teclado. Con un lector de pantalla, el rótulo de incorrecto se
  oye antes de la oración incorrecta (05-qa-report; con lector, el procedimiento M1 de
  FEAT-002 extendido, por QA o por Jonattan).

Caso 13. Requisitos V1-V8 de `docs/standards/diseno-visual.md`
- Dado: las tres actividades con los bloques nuevos y la interfaz en inglés / Cuando:
  `qa-engineer` las recorre a 360x740 y en escritorio / Entonces:
  - **V1:** cada par de colores nuevo o reutilizado en tarjetas, pares de contraste, campo,
    modelos y lista mide AA (4.5:1 en texto, 3:1 en bordes, íconos y foco), con su par en
    la tabla del estándar.
  - **V2:** correcto e incorrecto en los pares de contraste llevan rótulo de texto e ícono
    además del color; la lista de autocontrol no usa color para significar acierto.
  - **V3:** foco visible con 3:1 en `Continue`, el campo, el botón de modelos y las casillas.
  - **V4:** botones y casillas miden al menos 44 x 44 px a 360 px.
  - **V5:** sin scroll horizontal a 360 px en ningún paso, con los textos en inglés; cuerpo
    de 16 px o más; el campo no queda tapado por el teclado del móvil.
  - **V6:** con `prefers-reduced-motion: reduce`, ninguna aparición animada.
  - **V7:** ninguna solicitud a terceros durante la carga, la escritura ni el juego.
  - **V8:** solo SVG y CSS propios; ninguna imagen de obras.

Caso 14. Duraciones
- Entonces: las tres actividades actualizan `estimatedMinutes` y ninguna supera 15 minutos
  de máximo. Si no cabe, Fase B lo reporta a Jonattan en lugar de recortar ítems aprobados
  (gate y 07-review).

Caso 15. Contenido original y repo limpio
- Dado: el material en `materials/private/FEAT-002/` / Cuando: QA compara su texto
  (`pdftotext`) con `content/` y busca en el repo / Entonces: ninguna secuencia de 8
  palabras seguidas del material aparece en `content/`; no aparecen en git el nombre ni los
  datos de contacto de la organización del taller, el enlace de Drive ni el del video;
  `git ls-files materials/` sale vacío (05-qa-report).

**Las dos entregas**

Caso 16. Regresión cero
- Dado: cada PR / Entonces: `npm run gate` sale con 0 en sus 8 pasos; el número de tests no
  baja de 224 (FEAT-003, ronda 3; QA lo vuelve a medir en `main` @ `03f9867`); en la
  Entrega 1, los tests cambian literales en español por sus equivalentes en inglés sin
  quitar ni relajar aserciones (QA las revisa una por una); una actividad sin bloques se
  comporta como en los Casos 4-8 de FEAT-002, con textos en inglés; los puntos 1, 3 y 4 de
  ADR-0004 siguen cumpliéndose (05-qa-report).

Caso 17. Decisiones registradas
- Entonces: el contrato de bloques y, si cambia, el marcado de idioma quedan en un ADR nuevo
  que extiende o reemplaza las partes de ADR-0004, aceptado por Jonattan antes del merge
  que lo implementa; `docs/standards/diseno-visual.md` describe los componentes nuevos y el
  nuevo papel de la ficha (revisión de archivos).

## Dudas abiertas para Jonattan

Cada una trae una opción recomendada. Con "lo recomendado" se aplican todas.

1. **Alcance.** P1 + P3 + bloque no evaluado + migración en FEAT-004, y P2 en una feature
   aparte después de FEAT-005 (**recomendado**, R7). La alternativa es sumar P2 ahora: un
   estado nuevo del motor y ~15 ítems más, con 2-3 rondas de revisión más.
2. **Migración a inglés.**

| Opción | A favor | En contra |
|---|---|---|
| **A. Dentro de FEAT-004, como Entrega 1 con PR propio, antes de los bloques (recomendada)** | Un solo diseño del esquema y del marcado, como pide ADR-0008; producción nunca mezclada; dos PRs revisables | Dos ciclos de revisión dentro de una feature |
| B. Feature aparte, antes de FEAT-004 | Cada feature con un solo PR | Renumera la hoja de ruta; el marcado se diseña fuera de FEAT-004, contra lo que dice ADR-0008 |
| C. Todo en un solo PR | Un solo ciclo | El PR más grande del proyecto; mezcla lo ya decidido con lo dudoso |

3. **Apoyo en español a nivel A2.** La regla por defecto es todo en inglés.

| Opción | Qué va en español | A favor | En contra |
|---|---|---|---|
| A. Nada (regla por defecto) | — | Inmersión total; un solo idioma que auditar | Las palabras abstractas (`realistic`, `abstract`) se definen en inglés A2 con riesgo de malentendido. La retroalimentación de O4 no puede nombrar la forma española que causa el error, que es justo lo que enseña |
| **B. Mínimo y citado (recomendada)** | (1) Equivalente en español en las glosas de vocabulario de P1. (2) Citas cortas en español dentro de explicaciones en inglés, solo para nombrar el calco: "In Spanish you say «más grande que», but in English: `bigger than`." Ninguna instrucción ni botón en español | Las glosas en la lengua materna tienden a retenerse mejor que las glosas en inglés ([Laufer y Shmueli, 1997, RELC Journal 28](https://www.scribd.com/document/538367970/1997memorizingnewwords); estudios posteriores dan resultados mixtos, p. ej. [Yoshii, 2006, LLT](https://doaj.org/article/e17e31d55d314d9db0a7004e55c5b8a7)). El calco solo se explica nombrando la forma española. Respeta ADR-0008: es contenido citado, no interfaz | Más marcado (N3); el auditor revisa también el español de las glosas |
| C. "Show in Spanish" a pedido | Explicaciones y retroalimentación duplicadas | Máximo apoyo | Duplica redacción y auditoría (~1.700 palabras hoy, más lo nuevo); UI nueva; contradice el espíritu de ADR-0008 |

   Con cualquier opción, el traductor del navegador es una red de seguridad no controlada
   para la interfaz, siempre que el contenido lleve `translate="no"` (R10).
4. **Dónde va P3.** En una actividad nueva, art-3 (**recomendado**, R1), o al final de art-2
   (~20 min).
5. **Modelos con el campo vacío.** No bloquear: el alumno puede ver los modelos aunque no
   haya escrito, y la instrucción lo anima a escribir primero (**recomendado**). La
   alternativa es exigir texto antes. En contra de exigirlo: un adulto que no quiere
   escribir tipea "a" para pasar, y el bloqueo no logra que escriba.
6. **Formas incorrectas en las tarjetas.** Mostrar el error típico rotulado como incorrecto,
   solo cuando un ítem lo evalúa (**recomendado**, R4). La alternativa es mostrar solo
   ejemplos correctos.
7. **O5 (la oración lleva sujeto, conectores) en art-3.** Sí (**recomendado**, R3), o art-3
   solo con la escritura. En contra de la segunda: hace falta al menos un ítem evaluado por
   actividad (S4), y la escritura sin práctica previa del error más probable lo deja sin
   tratar.
8. **Repaso de art-2.** Repartir las reglas en tarjetas con ejemplos distintos de las
   respuestas, y dejar el resumen para releer sin repetirlo en la pantalla inicial
   (**recomendado**, R2). La alternativa es conservar el repaso como está y sumar tarjetas:
   duplica texto y los ítems se siguen resolviendo copiando del repaso.

No verificado en esta fase: el texto oficial del descriptor CEFR A2 (fuente secundaria);
el contenido completo del estudio de Oxford y del de Laufer y Shmueli (tomados del resumen
del buscador); el nivel en el English Vocabulary Profile de cada palabra de la tabla de
interfaz (lo verifica el auditor).

## Cómo se verificó esta fase

- Recuento de `content/` con `python3 -I` sobre los dos `activity.json`: lectura de art-1,
  216 palabras; repaso de art-2, 147 palabras (112 sin el inglés marcado); 8 y 16 ítems;
  objetivos por ítem: O1 5, O2 3, O3 10, O4 6. De las 11 respuestas aceptadas de O3, 9
  aparecen en el repaso; de las 10 pistas, 7.
- Textos en español que migrar: el mismo script contó 67 textos (28 en art-1, 39 en art-2)
  y 647 + 1.053 palabras.
- Interfaz y tests: `grep` de textos de interfaz en `src/`. Los tests que los afirman son 7
  archivos y 67 líneas (`QuizView.test.tsx`, 46). `src/app/layout.tsx:33` declara
  `<html lang="es">`.
- Motor y esquema leídos: `src/engines/quiz/state.ts` (fases intro → question → result, un
  intento por ítem); `QuizView.tsx` (el texto de apoyo se pinta en la fase inicial y se
  relee en `<details>`); `src/content-schema/activity.ts` (ítems obligatorios y cobertura
  en los dos sentidos); `src/app/_lib/activities.ts` (orden natural por id;
  `formatQuestionCount(items.length)`).
- Material base: texto extraído con `pdftotext -layout` a la salida estándar, sin escribir
  archivos. No se copió nada al repo.

## Aprobación de Jonattan

- Fecha: 2026-11-29 · Respuesta: "Apruebo lo recomendado" · Cambios pedidos: ninguno.
- Decisiones: (1) alcance P1 + P3 + bloque no evaluado + migración; P2 a una feature
  aparte después de FEAT-005; (2) migración como Entrega 1 dentro de FEAT-004, con PR
  propio, antes de los bloques; (3) apoyo en español B, mínimo y citado: glosas de P1 y
  citas cortas del calco dentro de explicaciones en inglés, ninguna instrucción ni botón en
  español; (4) P3 en art-3 nueva; (5) los modelos se pueden ver con el campo vacío;
  (6) formas incorrectas rotuladas, solo si un ítem las evalúa; (7) O5 en art-3;
  (8) repaso de art-2 repartido en tarjetas con ejemplos distintos de las respuestas.
- Decisiones durante la producción (Jonattan, 2026-11-29):
  - M1 (traductor): se verifica con Playwright y Chromium en lugar de a mano ("Pero tu tienes
    playwigrth como herramientas"). Recorridos en `05-qa-report.md`, ronda 2.
  - M2 (lector de pantalla): se da por cubierta con la evidencia del árbol de accesibilidad de
    QA (ronda 1), sin prueba con voz ("dala por cubierta").

## Definición de terminado

- [x] ADR que extiende ADR-0004 (bloques y, si cambia, marcado), aceptado por Jonattan (ADR-0010, 2026-11-29)
- [ ] Entrega 1 (migración): `07-review.md` aprobado, `05-qa-report.md` en verde, PR mergeado
- [ ] Entrega 2 (didáctico): `07-review.md` aprobado, `05-qa-report.md` en verde, PR mergeado
- [ ] Jonattan declaró done
- [ ] Filas del catálogo de `EXECUTION-PLAN.md`: art-1 y art-2 actualizadas, art-3 nueva
