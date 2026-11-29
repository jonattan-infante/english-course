# FEAT-002 — Arte y expresión creativa: comparar arte y expresar preferencias

> Qué y para quién. Sin decisiones técnicas (eso va en 02-design.md).
> Lo escribe `learning-designer` (contenido) o `software-engineer` (plataforma).

- Autor: `learning-designer`, Fase A (propuesta) · Fecha: 2026-11-28 · Estado:
  **aprobado por Jonattan el 2026-11-28** con las opciones recomendadas (ver "Aprobación de Jonattan").
- Material base (ajeno, fuera de git): `materials/private/FEAT-002/W17_A2.2.pdf`
  (guía del taller, 4 págs.) y `materials/private/FEAT-002/W17_A2.2_PREP_WORKSHOP.pdf`
  (actividad preparatoria, 1 pág.). Leídos completos: texto con `pdftotext -layout`;
  la tabla (es una imagen) y las fotos, renderizadas.
- Meta que declara el material (pág. 1): que el alumno exprese preferencias
  personales describiendo y comparando formas de arte. La propuesta conserva esa
  meta y la vuelve practicable sin profesor.

## Objetivos de aprendizaje

- Nivel CEFR: **A2**. El material dice "A2.2", una subdivisión propia del taller; el
  esquema solo admite A1–C2. Comparativos y superlativos son gramática típica de A2
  (la English Grammar Profile ubica en A2 la formación con -er según un
  [resumen de Cambridge](https://view.ceros.com/cambridge/egp-grammar-spotlight);
  fuente secundaria, el auditor la contrasta).
- Público: adultos hispanohablantes con nivel A2 que practican por su cuenta, en
  móvil o computadora, sin cuenta ni profesor.
- Al terminar, el alumno puede:

| ID | El alumno puede… | Cómo se observa |
|---|---|---|
| O1 | Comprender un texto corto sobre arte: qué compara el autor, qué datos da, qué prefiere y por qué | Responde preguntas de opción múltiple sobre un texto original de ~200 palabras |
| O2 | Reconocer en contexto vocabulario para describir arte: formas (mural, painting, sculpture, portrait, gallery, exhibition) y adjetivos (colorful, bright, dark, realistic, abstract, famous…) | Elige el significado de palabras del texto |
| O3 | Escribir el comparativo y el superlativo de un adjetivo: regulares cortos (old → older), con cambio ortográfico (big → bigger, easy → easier, nice → nicer), largos (more/most colorful) e irregulares (good, bad, far) | Escribe la forma en un hueco; la ortografía cuenta |
| O4 | Elegir la estructura correcta para comparar y expresar preferencias, evitando errores por transferencia del español: \*more bigger, \*more big, \*bigger that, \*the most good, \*the best of the city, \*I prefer murals than paintings | Elige la opción u oración correcta |

## Formato propuesto

**Juego individual** (`individual-game`): **dos actividades cortas** que comparten un
motor nuevo de práctica con dos tipos de ítem, opción múltiple de respuesta única y
respuesta corta escrita (completar un hueco), con retroalimentación inmediata en
español. Motor: **nuevo, requiere `02-design.md`** (`software-engineer`).

Por qué es el más eficaz para estos objetivos:

1. **O1, O2 y O4 son de reconocimiento y discriminación.** La opción múltiple permite
   construir cada distractor sobre un error típico de hispanohablantes y explicar ese
   error concreto cuando el alumno lo elige.
2. **O3 es producción controlada de la forma.** Escribir obliga a recordar (no solo a
   reconocer) y evalúa la ortografía (bigger, no \*biger), que la opción múltiple no
   puede evaluar. La clave es una lista cerrada de respuestas aceptadas: se corrige sin
   IA (ADR-0001).
3. **Progresión**: comprensión → reconocimiento → producción.
4. **Reutilización (Pareto)**: con estos dos tipos de ítem se cubre la mayoría de los
   ejercicios de temas futuros (comprensión, vocabulario, gramática, verdadero/falso
   como opción múltiple de dos opciones, "¿qué oración es correcta?"). Cuando se cierren
   D2 y D3, las actividades de audio y video pueden reusar los mismos ítems sobre un
   audio o un video en lugar de un texto.

Dos actividades frente a una:

| Opción | A favor | En contra |
|---|---|---|
| **A. Dos actividades cortas sobre el mismo motor (recomendada)** | 9-13 min cada una: cabe en una pausa y en el móvil. Sin persistencia (D4), una recarga pierde menos trabajo. Prueba la reutilización del motor desde la primera feature | Dos filas en el catálogo; la relación lectura → gramática se explica en las instrucciones |
| B. Una actividad de ~22 min en tres partes | Un solo recorrido, en el orden del taller | Más abandono en móvil; una recarga borra 20 min de trabajo; exige "partes" con instrucciones propias |

Formatos descartados para esta feature:

| Formato | Por qué no ahora |
|---|---|
| Emparejar o arrastrar | Arrastrar es difícil con teclado y a 360 px; para estos objetivos la opción múltiple cubre lo mismo. Candidato a siguiente tipo de ítem cuando un tema lo pida |
| Ordenar palabras | El orden de palabras no es el foco del tema; cuesta más hacerlo accesible |
| Contrarreloj o puntaje acumulado | Sin identidad ni persistencia (D1, D4) no hay historial; el tiempo castiga al que lee más lento sin aportar a estos objetivos |
| Audio, video, competitivo | D2, D3 y D5 abiertas |

## Necesidad funcional del motor (para `software-engineer`)

Qué debe poder hacer el motor. El cómo va en `02-design.md`.

**Tipos de ítem**

1. **Opción múltiple, respuesta única**: enunciado en inglés (puede tener un hueco
   `___`), de 2 a 4 opciones, exactamente una correcta. Retroalimentación en español
   **por opción**: explica por qué esa opción está bien o mal.
2. **Respuesta corta escrita**: enunciado con un hueco y una pista entre paréntesis
   (p. ej. el adjetivo base). Se acepta solo lo que esté en la lista de respuestas
   aceptadas del ítem, después de normalizar: mayúsculas y minúsculas, espacios al
   inicio, al final y repetidos, apóstrofo tipográfico (’) igual al recto ('), punto
   final opcional. **Sin coincidencia aproximada**: "biger" es incorrecto, porque la
   ortografía es parte de O3. Si falla, se muestran la explicación y la respuesta
   correcta.

**Texto de apoyo (opcional por actividad)**: un bloque que se lee antes de los ítems
y se puede releer mientras se responde, sin perder las respuestas: la lectura en
inglés (actividad 1) o un repaso breve de reglas en español con ejemplos en inglés
(actividad 2).

**Flujo**

- Pantalla inicial con título, nivel CEFR, duración estimada, objetivos e
  instrucciones en español.
- Un intento por ítem: responder → "Comprobar" → retroalimentación inmediata
  ("Correcto"/"Incorrecto" en texto, no solo con color; explicación; respuesta
  correcta si falló) → "Siguiente". La respuesta comprobada ya no se puede cambiar.
- Los ítems salen en el orden del contenido: la progresión de dificultad es intencional.
- Resultado final: aciertos sobre el total y lista de ítems fallados con su
  explicación; "Repetir actividad" reinicia todo.
- Sin cuenta ni persistencia: recargar reinicia la actividad (aceptable mientras D1 y
  D4 sigan abiertas).
- La corrección compara contra la clave pregenerada; ninguna llamada a IA ni a
  servicios externos al comprobar (ADR-0001).

**Accesibilidad**

- Todo se opera con teclado (elegir opción, escribir, comprobar, avanzar, repetir),
  con foco visible y orden lógico. Tras comprobar, el resultado se anuncia a lectores
  de pantalla sin tener que buscarlo.
- Usable a 360 px sin scroll horizontal; el campo de respuesta no queda oculto bajo el
  teclado del móvil.
- El texto en inglés se marca como inglés para que el lector de pantalla lo pronuncie
  como tal (la página está declarada en español).
- Interfaz (botones, mensajes) en español.

**Plataforma y contenido**

- El inicio lista las actividades publicadas (título, nivel, duración) y enlaza a cada una.
- Cada ítem declara a qué objetivo (O1-O4) sirve, para verificar la cobertura (Caso 10).
- El esquema actual (`src/content-schema/activity.ts`) solo admite `id`, `prompt` y
  `answerKey` por ítem, en objetos estrictos: no hay lugar para tipo de ítem, opciones,
  retroalimentación, texto de apoyo, objetivo del ítem ni duración. Hay que extenderlo
  **sin relajar** lo que ya exige el gate (nivel CEFR, objetivos, público, clave por
  ítem), y conviene que el propio esquema rechace un ítem de opción múltiple con cero o
  con dos opciones correctas (error bloqueante según la rúbrica).

## Cobertura del material base

| Parte del material | ¿Se cubre? | Cómo, o por qué no |
|---|---|---|
| Meta del taller: describir, comparar, expresar preferencias (pág. 1) | Sí | Es el eje de O1-O4 |
| Lectura sobre arte callejero (págs. 1-2) | Tema sí; texto no | Texto original nuevo con otro enfoque (R2). El original es una adaptación de material protegido (P1) y casi no modela la gramática del taller: en ~500 palabras hay un solo comparativo ("bigger and more colorful") y ningún superlativo |
| Preguntas de discusión tras la lectura (pág. 2) | No | Producción libre: sin IA no se puede corregir (ADR-0001). Ver R7 |
| Tabla de comparativos y superlativos irregulares (pág. 3) | Parcial y corregida | Se enseñan good, bad y far (con farther/farthest), y old como regular. No se usan well, little ni many (adverbio y cuantificadores: otro tema) ni los ejemplos de la tabla (P2, P4-P11) |
| Formación regular de comparativos y superlativos | Sí (hueco del material) | O3 y repaso de reglas de la actividad 2 |
| Vocabulario para describir arte (lo pide la preparatoria; la guía no lo enseña) | Sí (hueco del material) | O2 |
| Lenguaje de preferencias (la meta lo exige; el material no lo enseña) | Sí (hueco del material) | O4, R5 |
| Tip de pronunciación: linking sounds (pág. 3) | No | Sin audio (D2) no hay modelo que escuchar ni forma de comprobar lo que el alumno pronuncia; además sus transcripciones son engañosas (P14). Ver R8 |
| Speaking challenge con versiones de la Mona Lisa (pág. 4) | No | Producción oral libre: no se evalúa sin IA ni grabación; las imágenes son obras protegidas (P3). O4 le da al alumno las estructuras para ese debate |
| Reflexión de cierre de clase (pág. 4) | No | Propia del aula |
| Video de la actividad preparatoria | No | D3 abierta; video de terceros cuyo contenido no se revisó (P18) |

## Tamaño y duración estimados

| Actividad | Contenido | Ítems | Duración |
|---|---|---|---|
| 1. Lectura (título en producción) | Texto original de ~200 palabras + 5 preguntas de comprensión (O1) + 3 de vocabulario en contexto (O2), todas de opción múltiple | 8 | 9-11 min |
| 2. Comparativos y superlativos | Repaso de reglas (≤ 120 palabras en español, con ejemplos en inglés) + 6 de opción múltiple de uso y errores típicos (O4) + 10 de respuesta escrita (O3) | 16 | 11-13 min |
| **Total** | | **24 (±2)** | **20-24 min** |

Base de la estimación (hipótesis, no medición): un lector A2 lee ~80-100 palabras por
minuto en inglés y relee una vez; ~30 s por ítem de opción múltiple y ~45 s por
respuesta escrita en móvil, incluida la lectura de la retroalimentación. Se ajusta tras
probarla con un alumno real.

Distribución prevista de la actividad 2, en orden de dificultad:

- Opción múltiple (O4): than frente a \*that; \*more bigger; the best frente a
  \*the most good; superlativo + in (\*of) con lugares; prefer … to (\*than); like … more than.
- Respuesta escrita (O3): regulares cortos (old, tall) → cambios ortográficos (big,
  easy, nice) → largos (colorful, famous) → irregulares (good, bad, far). Al menos 4
  comparativos y 4 superlativos.

## Problemas encontrados en el material base

| # | Ubicación | Tipo | Problema | Tratamiento aquí |
|---|---|---|---|---|
| P1 | Lectura, págs. 1-2 | Derechos | Declara ser una adaptación de un texto de LearnEnglish Teens (British Council), cuyo contenido está protegido por copyright según los [términos del British Council](https://www.britishcouncil.org/terms) | No se copia ni se parafrasea de cerca: texto original con otro enfoque (R2) |
| P2 | Tabla, pág. 3 | Derechos | Imagen tomada de otro sitio web, con su marca | No se reproduce; ejemplos propios |
| P3 | Speaking, pág. 4 | Derechos | Las versiones de Botero, Warhol y Banksy son obras protegidas; solo el original de Leonardo (siglo XVI) es de dominio público. Que el panel de cuatro colores sea una obra de Warhol no está verificado | Sin imágenes de obras en la actividad |
| P4 | Tabla, fila "Old" | Error | old → older → oldest es **regular**; la forma irregular es elder/eldest, de uso restringido (familia). Presentarlo como irregular confunde | O3 lo trata como regular |
| P5 | Tabla, fila "Well" | Error | El ejemplo "We'd better…" usa *had better*, una expresión de consejo ("would be wise to", según [Merriam-Webster](https://www.merriam-webster.com/dictionary/had%20better)), no el comparativo de well. Enseña algo falso | No se usa |
| P6 | Tabla, fila "Many" | Error | El ejemplo "Made more powerful or stylish" no es una oración, y ahí *more* forma el comparativo de un adjetivo largo, no el de many. Falta much → more → most | No se usa; more/most se enseña con adjetivos largos (O3) |
| P7 | Tabla, fila "Far" | ADR-0003 | Solo da further/furthest. En inglés americano la norma tradicional usa farther para distancia física y further para sentido figurado, aunque ambas se usan para distancia ([Merriam-Webster](https://www.merriam-webster.com/grammar/is-it-further-or-farther-usage-how-to-use), [Grammarphobia](https://www.grammarphobia.com/blog/2007/02/on-farther-and-further.html)). El ejemplo "no further questions" es sentido figurado ("adicional"), no distancia | O3 enseña farther/farthest para distancia; la clave acepta también further/furthest y ningún ítem de opción múltiple enfrenta ambas formas (serían dos respuestas correctas) |
| P8 | Tabla (fila "Good") y lectura (Faith47) | ADR-0003 | Vocabulario británico: footballer (AmE: soccer player), "in the university" (AmE: at the university, in college), pavements (sidewalks), postboxes (mailboxes); comillas simples en 'tags' (convención británica) | Contenido propio en inglés americano |
| P9 | Tabla, ejemplos de "Bad", "Old" y "Well" | Nivel | Ejemplos arcaicos o muy por encima de A2: un proverbio con *gentility* y *beggary*, "Next to wood, coal is the oldest of fuels", "get a move on" | No se usan |
| P10 | Tabla completa | Hueco | Solo irregulares; no explica la formación regular (-er/-est, more/most, cambios ortográficos), que es la que más necesita el alumno y la que usa la propia lectura | O3 y repaso de reglas |
| P11 | Tabla, filas "Little" y "Many" | Inconsistencia | "Least" y "Most" sin *the*, a diferencia del resto; little como cuantificador (less/least) no sirve para tamaño (a smaller house, no \*a less house) y la tabla no lo aclara | Fuera de alcance; si se enseña después, con esa aclaración |
| P12 | Lectura, pág. 1 | Estructura | El subtítulo "Graffiti in galleries." encabeza un párrafo sobre legalidad y zonas permitidas; las galerías aparecen recién al final del párrafo siguiente | No aplica (texto nuevo) |
| P13 | Lectura, pág. 2 | No verificado | Datos sobre personas y eventos reales que no se verificaron: el título académico de una artista en una universidad concreta y un festival anual en Bristol "en agosto" | El texto nuevo usa un narrador ficticio y no afirma datos de personas reales sin fuente |
| P14 | Pronunciación, pág. 3 | Error didáctico | Transcripciones informales engañosas: [redress] es una palabra real, con otro acento y otro significado. No explica la regla (misma consonante al final y al inicio: se pronuncia una vez, algo más larga) y omite el enlace consonante-vocal, el más frecuente | Fuera de alcance (D2); ver R8 |
| P15 | Speaking, pág. 4 | Inconsistencia y ortografía | Dice "these three versions" y enumera cuatro (original, Botero, Warhol, "Bansky"). El nombre es Banksy; "Da Vinci" lleva *da* en minúscula por convención | Fuera de alcance; corrección sugerida (R11) |
| P16 | Speaking, pág. 4 | Nivel | Preguntas de nivel B1-B2 para un taller A2: abstractas ("What makes the creations of the other artists art?") y con frases poco naturales ("which could be the strongest and weakest elements to highlight") | Versión A2 sugerida (R11) |
| P17 | Encabezado de ambos PDF | Nivel | "A2.2" no es un nivel CEFR | Se declara A2 |
| P18 | Actividad preparatoria | Riesgo | Enlaza un video de YouTube de terceros; no se revisaron su contenido, su nivel ni sus subtítulos | Fuera de alcance (D3); ver R9 |
| P19 | Pie de todas las páginas | Privacidad | Datos de contacto de la organización del taller | No se reproducen en el repo |

## Recomendaciones del diseñador

| # | Recomendación | Por qué | Estado |
|---|---|---|---|
| R1 | Dos actividades cortas sobre un mismo motor | Ver "Formato propuesto" | En alcance (duda 1) |
| R2 | Lectura original con un narrador ficticio en una ciudad de EE. UU. que compara un museo de arte por la mañana con un recorrido de murales por la tarde, y cuenta qué prefiere y por qué | Modela justo la meta del taller (comparar y preferir) y la gramática objetivo en contexto; evita derechos (P1) y datos sin fuente (P13). Alternativas: historia del arte callejero en texto propio (más datos que verificar, sin preferencias) o comparar la Mona Lisa con sus versiones (obliga a describir obras protegidas sin mostrarlas) | En alcance (duda 2) |
| R3 | Gramática completa y corregida: formación regular + irregulares good, bad, far (farther) + old como regular, con un repaso breve de reglas | Huecos y errores de la tabla (P4-P11) | En alcance |
| R4 | Distractores y retroalimentación construidos sobre errores de transferencia del español (los de O4) y sobre ambigüedades del español en vocabulario (p. ej. "pintura" es a la vez *paint* y *painting*) | Criterio 5 de la rúbrica; la retroalimentación nombra el error ("en inglés no se combina more con -er") | En alcance |
| R5 | Lenguaje de preferencias: prefer X to Y, like X more than Y, my favorite … is | La meta del taller es expresar preferencias, pero el material no enseña cómo; \*prefer X than Y es un error típico | En alcance, 2-3 ítems dentro de O4 (duda 3: se puede quitar). En producción: like … better than también es correcto en inglés americano; ningún ítem puede ofrecer more than y better than como opciones rivales |
| R6 | Continuar con el mismo motor, sin decisiones pendientes: (not) as … as; cuantificadores (more, less, fewer); adverbios (well → better) | Reutiliza el motor y completa lo que esta feature deja fuera | Backlog; Jonattan decide |
| R7 | Tarjeta no evaluada "Frases para opinar sobre arte" al final de la actividad 2 (p. ej. "I think the ___ version is more ___ than the original because…") para preparar la discusión | Puente hacia el speaking sin necesidad de IA | Fuera de alcance: hoy el esquema exige clave en todo ítem; requiere aceptar bloques sin clave (duda 5) |
| R8 | Actividad de linking cuando exista audio: primero consonante-vocal aplicado a comparativos (bigger_and, the best_artist, more_interesting), luego misma consonante; sin pseudotranscripciones | P14 | Bloqueada por D2 |
| R9 | Revisar el video preparatorio (contenido, nivel, subtítulos) antes de proponer ejercicios sobre él | P18 | Bloqueada por D3 |
| R10 | Historial de puntajes por alumno y ranking | Lo pidió Jonattan para el registro de alumnos | Bloqueada por D1 y D4 (D5 para competitivo) |
| R11 | Si Jonattan usa o comparte el taller: corregir P4-P8 y P15, y bajar el speaking a A2, p. ej. "Which version do you like best? Why?", "Which version is the most colorful? Which one is the strangest?", "Is the original more beautiful than the other versions? Why or why not?" | P15-P16; esas preguntas usan la gramática de esta feature | Sugerencia fuera de la plataforma; no se publica |

## Alcance

- Incluye:
  - Dos actividades A2 en formato `individual-game`, 24 ítems (±2), cada uno con clave
    y retroalimentación en español (por opción en opción múltiple).
  - Una lectura original de ~200 palabras y un repaso de reglas, en inglés americano
    (el repaso explica en español).
  - La necesidad funcional del motor descrita arriba, incluida la extensión del esquema
    y la lista de actividades en el inicio; la implementa `software-engineer` con
    `02-design.md`.
- NO incluye:
  - Speaking, discusión ni escritura libre (no se pueden corregir sin IA, ADR-0001).
  - Pronunciación, audio (D2) ni video (D3).
  - Cuenta, registro de puntajes, rankings ni modo competitivo (D1, D4, D5).
  - Imágenes de obras de arte (P3).
  - Cuantificadores (much, many, little), adverbios (well), as … as, elder/eldest.
  - Reproducir o parafrasear de cerca la lectura, la tabla o los ejemplos del material.
  - Despliegue en Vercel (sigue diferido en el backlog).

## Criterios de aceptación

Caso 1. Las actividades pasan el gate
- Dado: las dos actividades en `content/` / Cuando: corre `npm run gate` /
  Entonces: termina en 0, y cada actividad declara nivel A2, al menos un objetivo,
  público y formato `individual-game`.

Caso 2. Una sola respuesta correcta por ítem de opción múltiple
- Dado: cualquier ítem de opción múltiple / Entonces: tiene de 2 a 4 opciones y
  exactamente una correcta; el esquema rechaza un ítem con cero o con dos correctas
  (test). Ningún distractor es correcto en otra variante del inglés (07-review).

Caso 3. La retroalimentación explica el porqué
- Dado: cualquier ítem / Entonces: tiene retroalimentación en español no vacía
  (esquema) que explica la regla o el error, no solo "correcto/incorrecto"; en opción
  múltiple, cada opción tiene su explicación (07-review).

Caso 4. Respuestas escritas: normalización sí, coincidencia aproximada no
- Dado: un ítem cuya clave es "bigger" / Cuando: el alumno escribe "Bigger",
  "  bigger " o "bigger." / Entonces: se acepta. Cuando escribe "biger", "more bigger"
  o "more big" / Entonces: se marca incorrecta y se muestra "bigger". Un apóstrofo
  tipográfico equivale al recto ("it’s" = "it's") (test del motor).

Caso 5. Retroalimentación inmediata y accesible
- Cuando: el alumno comprueba una respuesta / Entonces: ve "Correcto" o "Incorrecto"
  en texto (no solo con color), la explicación y, si falló, la respuesta correcta; no
  puede cambiar la respuesta comprobada; un lector de pantalla anuncia el resultado
  (05-qa-report).

Caso 6. Resultado final y repetición
- Cuando: el alumno comprueba el último ítem / Entonces: ve aciertos sobre total y la
  lista de ítems fallados con su explicación; "Repetir actividad" reinicia todo (test).

Caso 7. Solo teclado
- Dado: un alumno sin ratón / Entonces: completa ambas actividades de principio a fin
  con el teclado, con foco visible (05-qa-report).

Caso 8. Móvil a 360 px
- Dado: una pantalla de 360 px / Entonces: no hay scroll horizontal, el texto de apoyo
  se puede releer sin perder respuestas y el campo de respuesta queda visible al
  escribir (05-qa-report).

Caso 9. Acceso desde el inicio
- Dado: la página de inicio / Entonces: lista las dos actividades con título, nivel y
  duración, y cada enlace abre su actividad (test).

Caso 10. Cobertura de objetivos y progresión
- Entonces: cada ítem declara un objetivo del spec y los mínimos son: O1, 5 ítems; O2,
  3; O3, 10 (al menos 4 comparativos, 4 superlativos, 3 con cambio ortográfico y 3
  irregulares); O4, 6 (al menos 5 sobre errores de transferencia del español, incluidos
  \*prefer … than y superlativo + \*of con lugares). Dentro de cada actividad los ítems
  van de reconocimiento a producción y de simple a complejo (07-review, "Cobertura de
  objetivos").

Caso 11. Inglés americano y nivel A2
- Entonces: no hay formas británicas en el contenido (sidewalk, mailbox, soccer,
  color…), el vocabulario y las estructuras son de A2 y todo ítem por encima de A2 está
  marcado y justificado. La clave de far acepta farther/farthest y further/furthest
  (07-review, criterios 1 y 2 de la rúbrica).

Caso 12. Contenido original y repo limpio
- Dado: el material local en `materials/private/FEAT-002/` / Cuando: QA compara su
  texto (`pdftotext`) con `content/` y busca en el repo / Entonces: ninguna secuencia
  de 8 palabras seguidas del material aparece en `content/`; no aparecen en git el
  nombre ni los datos de contacto de la organización del taller, el enlace de Drive ni
  el del video; `git ls-files materials/` sale vacío (05-qa-report).

Caso 13. Sin IA en tiempo de ejecución
- Cuando: el alumno comprueba una respuesta / Entonces: no se hace ninguna solicitud a
  servicios externos ni de IA (QA con las herramientas de red del navegador);
  `check:anthropic`, `check:anthropic:build` y `check:deps` pasan, y toda dependencia
  nueva está aprobada en `scripts/approved-dependencies.json` con su motivo.

Caso 14. Regresión cero
- Dado: lo entregado en FEAT-001 / Entonces: `npm run gate` sigue terminando en 0 con
  sus 8 pasos; siguen pasando, sin relajar sus aserciones, los tests de campos
  obligatorios y de accesibilidad de formato de `src/content-schema/activity.test.ts`
  (una actividad sin nivel CEFR, objetivos, público o clave sigue rechazada con archivo
  y campo; audio sigue exigiendo transcripción y video subtítulos), y los de
  `src/app/page.test.tsx` y `src/app/not-found.test.tsx` (documento en español, un solo
  `h1` "Práctica de inglés" en el inicio, 404 en español con enlace al inicio). Las
  actividades de ejemplo válidas de esos tests pueden adaptarse a la extensión del esquema.

## Dudas abiertas para Jonattan

Resueltas el 2026-11-28: Jonattan eligió las cinco opciones recomendadas ("Lo recomendado.").
Cada una trae una opción recomendada; con un "ok con todo" se aplican las recomendadas.

1. ¿Dos actividades cortas (**recomendado**) o una sola de ~22 min?
2. Enfoque de la lectura: narrador ficticio que compara museo y murales y dice qué
   prefiere (**recomendado**), historia del arte callejero en texto propio, o la Mona
   Lisa y sus versiones.
3. ¿Incluir lenguaje de preferencias (prefer … to) aunque el material no lo enseñe?
   (**recomendado: sí**)
4. Intentos: uno por ítem con explicación inmediata y repaso de fallados al final
   (**recomendado**: el puntaje refleja lo que el alumno sabe), o reintentar cada ítem
   hasta acertar.
5. ¿Aceptas, en una feature futura, bloques no evaluados como la tarjeta de frases de
   R7? (cambia la regla de "clave en todo ítem" solo para ese tipo de bloque)

No verificado en esta fase: el contenido del video de la preparatoria; los datos de
P13; la autoría del panel atribuido a Warhol (P3). Las páginas de Merriam-Webster
citadas respondieron 403 a la consulta directa; su contenido se tomó del buscador el
2026-11-28.

## Aprobación de Jonattan

- Fecha: 2026-11-28 · Respuesta: "Lo recomendado." · Cambios pedidos: ninguno.
- Decisiones: (1) dos actividades cortas; (2) lectura con narrador ficticio que compara
  museo y murales; (3) sí a prefer … to; (4) un intento por ítem con repaso de fallados
  al final; (5) sí a bloques no evaluados en una feature futura (fuera de esta feature).

- Decisiones durante la producción (Jonattan, 2026-11-29):
  - Caso 14: acepta el cambio de una línea de aserción en
    `src/content-schema/activity.test.ts` (ruta esperada `objectives[0]` →
    `objectives[0].description`) como equivalente y más estricto (H1 de QA, ronda 2 de
    `05-qa-report.md`).
  - Repaso de la actividad 2: el límite de 120 palabras cuenta solo el español; los
    ejemplos en inglés no cuentan.
  - Hallazgos menores de las revisiones: se aplican (rondas 1 y 3).
  - Verificaciones manuales M1 (lector de pantalla) y M2 (móvil real): primero Jonattan
    iba a hacerlas; después las aplazó como riesgo aceptado hasta la feature de identidad
    visual (FEAT-003), porque el rediseño cambia el layout y obligaría a repetirlas.
    FEAT-002 no se despliega mientras tanto ("FEAT-002 ahora, FEAT-003 visual").

## Definición de terminado

- [ ] Motor implementado según `02-design.md` (`software-engineer`)
- [ ] `07-review.md` aprobado por `language-auditor`
- [ ] `05-qa-report.md` en verde por `qa-engineer`
- [ ] PR mergeado y Jonattan declaró done
- [ ] Fila en el catálogo de `EXECUTION-PLAN.md`
