# ADR-0010 — Secuencia de pasos con bloques no evaluados y marcado de idioma con la interfaz en inglés

- Estado: **Aceptado** (por Jonattan el 2026-11-29: "si")
- Fecha: 2026-11-29
- Propone: `software-engineer` (FEAT-004) · Decide: Jonattan
- Relación con ADR-0004: **extiende** sus puntos 1 (bloques no evaluados) y 3 (cobertura con
  objetivos autoevaluados), **reemplaza** su punto 2 (marcado de idioma) y deja igual su punto 4
  (una carpeta por actividad). ADR-0004 y ADR-0008 no se editan.

## Contexto

ADR-0004 fijó el contrato del primer motor: cada ítem es una variante tipada con clave
verificable, y el idioma lo fija el campo (títulos, instrucciones, objetivos y
retroalimentación en español; el inglés citado entre comillas invertidas). Dos cambios lo
superan:

1. **ADR-0008 pasa la app a inglés.** El documento deja de ser español, así que la marca de
   "inglés dentro de un texto en español" pierde su sentido. Jonattan aprobó en el spec de
   FEAT-004 (duda 3, opción B) un apoyo mínimo en español: glosas de vocabulario y citas cortas
   que nombran el calco dentro de explicaciones en inglés, sin ninguna instrucción ni botón en
   español. Con la página en inglés, el navegador ofrecerá traducirla; la traducción no puede
   tocar respuestas, opciones ni la lectura.
2. **FEAT-004 trae bloques no evaluados** (presentación antes de practicar y escritura guiada
   con modelo), que ADR-0004 anticipó: "Los bloques no evaluados extienden el punto 1 con un ADR
   nuevo". FEAT-005 (el primer juego con historia) reutilizará el mecanismo para sus escenas.

Detalle, alternativas y reparto del trabajo en
[`FEAT-004/02-design.md`](../features/FEAT-004-material-didactico-arte/02-design.md). Necesidades
y reglas en [`FEAT-004/01-spec.md`](../features/FEAT-004-material-didactico-arte/01-spec.md)
(N1-N4, principios 1-6, S1-S11).

## Decisión

1. **La actividad es una secuencia de pasos (`steps`), que reemplaza a `items`.** Cada paso es
   una variante tipada por `type`, y el orden del JSON es el de presentación. Los **ítems
   evaluados** (`multiple-choice`, `short-answer`) conservan sin cambios el contrato del punto 1
   de ADR-0004: clave verificable sin IA. Los **pasos no evaluados** no tienen clave, no suman ni
   restan, no aparecen en el repaso y no envían ni guardan nada: lo que escribe el alumno vive
   solo en la memoria de la página y se pierde al recargar (ADR-0001; sin persistencia, D4).
   Hoy son cuatro: `glossary` y `examples` (presentación), `writing` (escritura autoevaluada) y
   `support-text` (ancla que ubica la lectura en la secuencia).
2. **Solo cuentan los ítems evaluados** para "Question k of N", las teselas, el mural, el puntaje,
   la cantidad de preguntas del inicio y el repaso de fallados.
3. **Cada tipo de paso declara su categoría** (`item`, `presentation`, `self-assessed` o
   `anchor`) en una tabla de `src/content-schema/` que el compilador obliga a completar. Las
   reglas generales se aplican por categoría:
   - toda actividad tiene al menos un ítem evaluado;
   - un objetivo evaluado (`scored`, el valor por omisión) se cubre con ítems; uno autoevaluado
     (`assessment: "self"`) se cubre con un bloque de escritura y nunca con ítems; las tarjetas
     de presentación preparan objetivos (`prepares`) pero no los cubren;
   - ninguna tarjeta queda huérfana: cada objetivo que prepara se cubre en un paso posterior;
   - como mucho dos pasos no evaluados seguidos (el ancla no cuenta).

   Un tipo nuevo, como una escena de FEAT-005, entra como variante nueva con su categoría, sin
   cambiar estas reglas. Cambiar una regla requiere un ADR nuevo.
4. **Marcado de idioma (reemplaza el punto 2 de ADR-0004).** El documento declara
   `lang="en"`. El tipo de cada campo fija qué marcas admite:

   | Tipo | Campos | Marcas | Se publica |
   |---|---|---|---|
   | Contenido de aprendizaje | Enunciados, opciones, pistas, claves, lectura, términos, ejemplos, preguntas y modelos | Ninguna | Con `lang="en" translate="no"` |
   | Interfaz | Título, instrucciones, objetivos, títulos de bloque, significados, tareas, lista de autocontrol | Formas mencionadas entre comillas invertidas: `` `than` `` | La forma con `lang="en" translate="no"`; el resto, traducible |
   | Explicación | Retroalimentación, resumen, reglas y notas | Formas mencionadas y citas en español entre comillas angulares: `«más grande que»` | La cita con `lang="es" translate="no"`; el resto, traducible |
   | Español | Equivalente en español de glosas y ejemplos | Ninguna (el campo entero es español) | Con `lang="es" translate="no"` |

   El validador rechaza marcas en el contenido, citas en español fuera de las explicaciones y,
   con una heurística (caracteres propios del español y palabras como `que` o `porque` fuera de
   las marcas), español sin marcar. El texto de apoyo se distingue por `kind` (`reading` o
   `summary`) y no por idioma.

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Bloques dentro de `items` | `items` dejaría de significar "evaluado" y cada conteo de preguntas sería un error silencioso; las escenas de FEAT-005 no son ítems |
| Bloques en una lista aparte con anclas ("antes de q3") | Dos fuentes de verdad para el orden |
| Quitar `lang="en"` del contenido y de las formas, porque el documento ya es inglés | Con la página traducida, el lector de pantalla pronunciaría con voz española el inglés que quedó intacto |
| Sintaxis genérica para el español (`{es:…}`) o segmentos estructurados en JSON | Más larga e ilegible para el auditor; las comillas angulares son la convención del español y el inglés no las usa |
| Citas en español en cualquier campo | Contradice la decisión de Jonattan: ninguna instrucción ni botón en español |
| Detector de idioma como dependencia | Pesado para una red de seguridad; el juez sigue siendo `language-auditor` |

## Consecuencias

- **Migración de forma:** art-1 y art-2 cambian `supportText.lang` por `kind` (Entrega 1) e
  `items` por `steps` (Entrega 2). Los ítems aprobados no cambian.
- **Tests:** cambian el idioma esperado y las rutas de error (`items[0]` → `steps[0]`); ninguna
  aserción se relaja. El ejemplo válido del contrato pasa a ser el de FEAT-004.
- **Accesibilidad:** el foco tras cada paso va a su encabezado; el campo de escritura se declara
  en inglés y sin corrector ni autocorrección; la forma incorrecta de un ejemplo lleva un rótulo
  de texto que se lee antes de la oración.
- **Riesgo nuevo:** el traductor del navegador modifica el DOM que maneja React y puede dejar
  textos viejos o romper la pantalla. Se mitiga con una regla de código y un recorrido de QA con
  el traductor activo; si no alcanza, Jonattan decide marcar también los controles como no
  traducibles.
- **Persistencia:** un test del gate falla si el código de `src/` usa almacenamiento del
  navegador o red. El ADR que cierre D4 decide cómo se ajusta.
- **FEAT-005:** reutiliza la secuencia y la tabla de categorías. Si sus escenas necesitan otra
  regla (por ejemplo, más de dos seguidas) o mover los componentes de bloque a
  `src/engines/shared/`, lo decide su propio diseño, y un ADR nuevo si cambia una regla.
- **La heurística no ve todo el español sin marcar:** la revisión lingüística sigue siendo la
  rúbrica (`docs/standards/calidad-contenido.md`).
