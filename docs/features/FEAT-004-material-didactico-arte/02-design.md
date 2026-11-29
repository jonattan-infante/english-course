# FEAT-004 — Diseño

> Lo escribe `software-engineer` el 2026-11-29 sobre `01-spec.md` (aprobado por Jonattan
> el 2026-11-29: "Apruebo lo recomendado"). Estado: **propuesto**, pendiente de revisión de
> Jonattan. Un solo diseño para las dos entregas del spec. Decisión durable:
> [ADR-0010](../../adr/0010-secuencia-con-bloques-y-marcado-de-idioma.md) (Propuesto).
>
> Insumos leídos en `feat/FEAT-004-material-didactico-arte` @ `a5ade98`: `01-spec.md`,
> `00-brief.md`, `ARCHITECTURE.md`, ADR-0001, ADR-0004, ADR-0008,
> `docs/standards/diseno-visual.md`, `src/content-schema/`, `src/engines/`, `src/app/`,
> los tests, `scripts/__fixtures__/` y los dos `activity.json`.

## Decisión

Se extiende el motor `quiz`. No hay motor nuevo ni dependencias nuevas.

- **Entrega 1 (idioma).** El documento pasa a `lang="en"`. El tipo de cada campo fija qué
  marcas admite. El contenido de aprendizaje no lleva marcas y se muestra con
  `lang="en" translate="no"`. Los textos de interfaz admiten formas mencionadas entre
  comillas invertidas (`` `than` ``), que se muestran como hoy (`<i lang="en" translate="no">`).
  Las explicaciones admiten además citas en español entre comillas angulares
  (`«más grande que»` → `<i lang="es" translate="no">`). El validador rechaza marcas en el
  contenido, citas en español fuera de las explicaciones y español sin marcar (heurística).
- **Entrega 2 (bloques).** `items` se renombra a `steps`: una sola secuencia ordenada de
  pasos tipados. Los ítems evaluados no cambian. Se suman tres bloques no evaluados
  (`glossary`, `examples`, `writing`) y un paso ancla (`support-text`) que ubica la lectura.
  Cada tipo declara su categoría en una tabla que el compilador obliga a completar, y las
  reglas S4-S6 se aplican por categoría: un tipo nuevo (las escenas de FEAT-005) entra sin
  cambiar reglas. Numeración, teselas, puntaje, conteo del inicio y repaso cuentan solo
  ítems. El texto escrito vive solo en el estado de React.

## ¿Se puede reutilizar un motor existente?

Sí: `src/engines/quiz/`, extendido, como pide el spec ("Formato propuesto"). Ya resuelve lo
difícil (ítems con clave, retroalimentación, foco, texto de apoyo releíble, resultado). Lo
que se agrega es genérico: el motor recibe pasos y los muestra según su tipo, nunca según el
id de una actividad. Las reglas del contrato (categorías, cobertura, huérfanas, rachas) viven
en `src/content-schema/`, que cualquier motor futuro puede usar: esa es la parte que FEAT-005
necesita reutilizar. Los componentes de bloque quedan en `quiz/` hasta que un segundo motor
los necesite (§2.6).

---

## 1. Entrega 1: interfaz en inglés y marcado de idioma

### 1.1 De cada necesidad al mecanismo

| Necesidad (spec) | Mecanismo | Cómo se escribe en `content/` | Qué se publica |
|---|---|---|---|
| N1. Página en inglés | `<html lang="en">` en `layout.tsx` y textos fijos en inglés (§1.7) | — | `<html lang="en">` |
| N2. Forma mencionada dentro de una explicación | Comillas invertidas, como hoy. Se admiten en campos de interfaz y de explicación | ``Use `than` after a comparative: `bigger than`.`` | `<i lang="en" translate="no">than</i>`: la misma ficha amarilla de hoy, con otro papel |
| N3. Fragmento en español (duda 3 = B) | Comillas angulares `«…»`, solo en campos de explicación. Glosas y ejemplos: un campo propio, entero en español (Entrega 2) | `In Spanish you say «más grande que».` · `"spanish": "más grande que"` | `<i lang="es" translate="no">más grande que</i>` · `<span lang="es" translate="no">…</span>` |
| N4. Traductor del navegador | `translate="no"` en el contenido de aprendizaje, en cada forma mencionada y en cada cita en español. La prosa de interfaz y de explicación queda traducible | Nada: lo pone el motor según el tipo de campo | El traductor cambia la prosa y deja intactas opciones, respuestas, lectura y formas |

Por qué las formas y el contenido conservan `lang="en"` aunque el documento ya sea inglés:
es redundante en la página original, pero si el alumno la traduce al español, el lector de
pantalla sigue pronunciando en inglés lo que no se tradujo. Además, las aserciones que hoy
afirman `lang="en" translate="no"` no cambian.

### 1.2 Tipos de texto y a qué campo aplica cada uno

| Tipo | Marcas admitidas | Campos (Entrega 1) | Campos que suma la Entrega 2 | Cómo se muestra |
|---|---|---|---|---|
| `ContentText` | Ninguna: ni `` ` `` ni `«` `»`. Huecos `___` donde el campo los admite | `prompt`, `options[].text`, `hint`, `answerKey[]`, título y párrafos de un `supportText` de tipo `reading` | `term`, `example`, `correct`, `incorrect`, `question`, `starters[]`, `models[].text` | Dentro de un elemento con `lang="en" translate="no"` |
| `UiText` | Formas mencionadas `` `…` `` | `title`, `instructions`, `objectives[].description`, título de un `supportText` de tipo `summary` | `title` de cada bloque, `meaning`, `task`, `models[].strengths`, `checklist[]` | `InlineText`. Traducible, salvo las formas |
| `ExplanationText` | `` `…` `` y citas en español `«…»` | `options[].feedback`, `feedback`, párrafos de un `supportText` de tipo `summary` | `rule`, `note` (glosario y ejemplos) | `InlineText`. Traducible, salvo formas y citas |
| `SpanishText` | Ninguna: el campo entero es español | — | `entries[].spanish`, `examples[].spanish` | `<span lang="es" translate="no">` |

- `audience` no cambia: es un metadato de revisión que no se muestra y no tiene regla de
  idioma. Los mensajes del validador y del build siguen en español (ADR-0008, punto 3).
- `UiText` no admite citas en español porque la duda 3 se aprobó como "ninguna instrucción ni
  botón en español", y título, instrucciones y objetivos son instrucciones. Las citas quedan
  donde se explica un calco.
- `supportText` cambia de discriminante: `lang: "en" | "es"` pasa a
  `kind: "reading" | "summary"`. El repaso en español desaparece (spec, "Tamaño estimado"), así
  que el idioma ya no distingue nada. Lo que distingue a los dos es si el texto es contenido de
  aprendizaje (la lectura) o explicación (el resumen).

### 1.3 Reglas del validador

Mensajes en español con la ruta del campo, como hoy. Los dos mensajes existentes sobre
comillas invertidas se conservan literales, así que sus aserciones no cambian.

| Regla | Aplica a | Mensaje |
|---|---|---|
| Comilla invertida sin cerrar o par vacío | `UiText`, `ExplanationText` | ``comilla invertida (`) sin cerrar o vacía: marca el inglés así: `bigger` `` (sin cambios) |
| Comilla invertida en contenido | `ContentText` | ``el texto en inglés no lleva comillas invertidas (`)`` (sin cambios) |
| Comillas angulares en contenido o en un campo en español | `ContentText`, `SpanishText` | `este campo no lleva comillas angulares (« »)` |
| Comilla invertida en un campo en español | `SpanishText` | ``el texto en español no lleva comillas invertidas (`)`` |
| Cita en español fuera de una explicación | `UiText` | `aquí no va español: las citas «…» solo van en retroalimentación, reglas, notas y resumen` |
| Comilla angular sin cerrar, vacía o mezclada con comillas invertidas | `ExplanationText` | `comilla angular sin cerrar, vacía o mezclada con comillas invertidas: cita el español así: «más grande que»` |
| Español sin marcar | `UiText` y `ExplanationText`, fuera de las marcas | `posible español sin marcar ("<fragmento>"): escribe en inglés o cita el español entre «…»` |
| Tipo del texto de apoyo | `supportText.kind` | `tipo de texto de apoyo inválido: se esperaba reading o summary` |

**Heurística de español sin marcar** (`findUnmarkedSpanish` en `inline-text.ts`). Fuera de
`` `…` `` y de `«…»`, rechaza:

1. cualquier carácter propio del español: `á é í ó ú ñ ü ¿ ¡` y sus mayúsculas;
2. cualquiera de estas palabras, en minúscula y como palabra completa, que no existen en
   inglés: `que`, `los`, `las`, `del`, `una`, `pero`, `porque`, `para`, `muy`, `como`. Solo en
   minúscula, para no confundir `Los Angeles` o `Las Vegas`.

Es una red para errores honestos de la migración (una retroalimentación traducida a medias),
no un detector de idioma: una frase en español sin tildes ni esas palabras pasa ("Se dice
bigger"). La juzga el auditor (Casos 2 y 3). Falso positivo previsto: un préstamo con tilde en
la prosa (`café`); se cita como forma (`` `café` ``) o se reformula.

### 1.4 Cómo se muestra

- `src/content-schema/inline-text.ts` (puro; lo ejecuta Node desde `scripts/`, así que sigue con
  importaciones relativas `.ts`):
  - `parseInlineEnglish` → `parseInlineText`: devuelve tramos
    `{ kind: "plain" | "mention" | "spanish", text }`.
  - `hasBalancedMarks` → `checkInlineMarks(text, { spanish: boolean })`: devuelve el problema
    o `null`.
  - Nuevo `findUnmarkedSpanish(text)`: devuelve el fragmento sospechoso o `null`.
  - `toPlainText` quita las dos marcas (para el `<title>`).
  - Constantes `MENTION_MARK`, `SPANISH_OPEN` y `SPANISH_CLOSE`.
- `src/engines/shared/InlineText.tsx`: `mention` → `<i lang="en" translate="no">` (con la clase
  `suffix` si empieza con guion, como hoy); `spanish` → `<i lang="es" translate="no">`; `plain`
  → texto. Un `<i>` con `lang` es el uso que el estándar HTML da a una frase en otro idioma. El
  estilo sale de `globals.css` por selector de atributo (`i[lang="en"]` existe;
  `i[lang="es"]` lo agrega `ui-designer`), así que el componente no necesita clases nuevas.
- `src/engines/quiz/SupportText.tsx`: `reading` → bloque con `lang="en" translate="no"` (como
  `lang: "en"` hoy); `summary` → párrafos con `InlineText`, sin `lang` (heredan el inglés del
  documento) y traducibles. El CSS del repaso numerado (`.supportText:not([lang="en"])`) sigue
  aplicando sin cambios.
- `src/engines/quiz/PromptText.tsx`: el texto oculto del hueco pasa de
  `<span lang="es">(espacio en blanco)</span>` a `(blank)`, sin `lang`: es inglés en un
  documento en inglés.

### 1.5 Cómo marca el autor del contenido (guía para `learning-designer`)

1. Enunciados, opciones, pistas, claves y lectura no se tocan (Caso 3) y siguen sin marcas.
2. Título, instrucciones y objetivos: inglés al nivel de la actividad (criterio del spec). Las
   formas citadas van entre comillas invertidas. Ningún español.
3. Retroalimentación y resumen: inglés al nivel de la actividad. Las formas citadas van entre
   comillas invertidas, también letras (`` `y` ``, `` `e` ``) y sufijos (`` `-er` ``). Una forma
   incorrecta se cita igual, y la prosa dice que es incorrecta ("not `more bigger`"), como en
   FEAT-002 §1.5.
4. Español solo para nombrar el calco, corto y entre comillas angulares: "In Spanish you say
   «más grande que», but in English: `bigger than`." Nunca una palabra española entre comillas
   invertidas: se leería como inglés.
5. Ni las comillas invertidas ni las angulares sirven para enfatizar o para citar inglés común.
6. `supportText`: en art-1 `"kind": "reading"`; en art-2 `"kind": "summary"`, con el título como
   `UiText` y los párrafos como `ExplanationText`.
7. La retroalimentación no empieza con "Correct" ni "Incorrect" (el motor ya lo dice) y tiene
   dos o tres oraciones como máximo (spec, criterio de nivel, punto 6).
8. Para comprobar: `npm run validate:content` dice archivo, campo y fragmento.

### 1.6 Ejemplo válido de la Entrega 1

Ejemplo de forma, no contenido de la feature. Lo valida `src/content-schema/activity.test.ts`
(§1.8), que lo busca por la etiqueta `json entrega-1` del bloque. Desde E1.3, ese test lo
valida sin problemas.

```json entrega-1
{
  "title": "Example: compare two rooms",
  "instructions": "Read the summary. Then answer each question and choose Check. You have one try for each question.",
  "level": "A2",
  "objectives": [
    {
      "id": "O1",
      "description": "Choose the right word after a comparative, like `than` in `darker than`."
    },
    {
      "id": "O3",
      "description": "Write the comparative of a short adjective, like `hot` and `hotter`."
    }
  ],
  "audience": "Adultos hispanohablantes con nivel A2 que practican por su cuenta, sin profesor.",
  "format": "individual-game",
  "estimatedMinutes": { "min": 2, "max": 3 },
  "supportText": {
    "kind": "summary",
    "title": "How to compare",
    "paragraphs": [
      "Short words like `dark`: add `-er`. Then use `than`: `darker than`.",
      "In Spanish you say «más oscuro que», but in English you do not use `that` here. You use `than`."
    ]
  },
  "items": [
    {
      "id": "grammar-1",
      "type": "multiple-choice",
      "objective": "O1",
      "prompt": "This room is darker ___ the kitchen.",
      "options": [
        {
          "text": "that",
          "correct": false,
          "feedback": "In Spanish you say «más oscuro que», but here «que» is not `that`. After a comparative, use `than`."
        },
        {
          "text": "than",
          "correct": true,
          "feedback": "After a comparative like `darker`, use `than`: `darker than the kitchen`."
        },
        {
          "text": "then",
          "correct": false,
          "feedback": "`Then` means after that. To compare two things, use `than`."
        }
      ]
    },
    {
      "id": "grammar-2",
      "type": "short-answer",
      "objective": "O3",
      "prompt": "The second room is ___ than the first one.",
      "hint": "hot",
      "answerKey": ["hotter"],
      "feedback": "`Hot` ends in a vowel and a consonant: write the `t` two times and add `-er`."
    }
  ]
}
```

### 1.7 Textos de la plataforma

Propuesta tomada de la tabla de vocabulario del spec. Donde el spec no da texto, la propuesta
es mía. El texto final lo cierran `ui-designer` y `software-engineer`, y el nivel lo verifica
`language-auditor` (Caso 2).

Todos los textos fijos pasan a dos módulos nuevos, para que el auditor los revise en un solo
lugar y `ui-designer` ajuste la redacción sin tocar componentes:

- `src/engines/shared/ui-text.ts`: lo que muestra el motor (y los bloques, en la Entrega 2).
- `src/app/_lib/ui-text.ts`: inicio, página de actividad, fichas, 404 y metadatos.
  `formatDuration` y `formatQuestionCount` se mueven aquí y `activities.ts` las reexporta, así
  que ninguna importación cambia.

| Dónde | Hoy | Propuesta |
|---|---|---|
| `layout.tsx` | `<html lang="es">` | `<html lang="en">` |
| `layout.tsx`, metadatos | `Práctica de inglés` · descripción en español | `English practice` · `Extra material to practice English: games, audio and video with exercises for Spanish-speaking adults.` |
| `page.tsx` | h1 `Práctica de inglés` · párrafo de entrada · `Actividades` · `Las actividades se publicarán aquí cuando estén revisadas.` | `English practice` · `Extra material to practice English: games, audio and video with exercises. Made for adults who speak Spanish.` · `Activities` · `Activities will appear here when they are ready.` |
| `ActivityMeta` | `Nivel A2` · `9 a 11 minutos` · `1 minuto` · `8 preguntas` · `1 pregunta` | `Level A2` · `9 to 11 minutes` · `1 minute` · `8 questions` · `1 question` |
| Página de actividad | `Volver al inicio` · `Objetivos` · `Instrucciones` · `<título> · Práctica de inglés` · `Página no encontrada` | `Back to all activities` · `Goals` · `What to do` · `<title> · English practice` · `Page not found` |
| `not-found.tsx` | `Página no encontrada` · `La dirección que buscas no existe o cambió de lugar.` · `Volver al inicio` | `Page not found` · `This page does not exist, or it moved.` · `Back to all activities` |
| `QuizView` | `Empezar` · `Comprobar` · `Siguiente` · `Ver resultado` · `Repetir actividad` | `Start` · `Check` · `Next` · `See your score` · `Try again` |
| `QuizView` | `Pregunta 3 de 16` · `Pregunta 2:` (repaso) · `Releer el texto:` · `Resultado` | `Question 3 of 16` · `Question 2:` · `Read the text again:` · `Your score` |
| `QuizView` | `Acertaste 6 de 8.` · `Acertaste todas las preguntas.` · `Para repasar` | `You got 6 of 8 right.` · `You got all the questions right.` · `Review these questions` |
| `QuizView` | `Elige una opción antes de comprobar.` · `Escribe tu respuesta antes de comprobar.` | `Choose an answer first.` · `Write your answer first.` |
| `QuizView` | `Tu respuesta` (etiqueta del campo y rótulo) · `Correcta` (rótulo) | `Your answer` · `Correct answer` |
| `Feedback.tsx` | `Correcto` / `Incorrecto` · `Tu respuesta:` · `Respuesta correcta:` | `Correct` / `Incorrect` · `Your answer:` · `Correct answer:` |
| `Progress.tsx` | `de 8` (puntaje gráfico) | `of 8` |
| `PromptText.tsx` | `(espacio en blanco)` con `lang="es"` | `(blank)`, sin `lang` |

**Tras la ronda 1 de revisión** (`07-review.md` H3, H11 y H12; `05-qa-report.md` H1): `(blank)` →
`(space)`, `Incorrect` → `Wrong`, `Review these questions` → `Questions you got wrong`, y textos
nuevos para la descripción, la entrada del inicio, `noActivities` y el 404, sin prometer formatos
que todavía no existen. La heurística de §1.3 revisa el texto normalizado a NFC. Los valores
vigentes son los de `src/engines/shared/ui-text.ts` y `src/app/_lib/ui-text.ts`; esta tabla
queda como registro de la migración.

### 1.8 Tests que cambian y por qué

Regla: cambia el idioma esperado, o la entrada que el esquema nuevo rechaza. Ninguna aserción
se quita ni se relaja. Los nombres de `describe` e `it` son documentación interna y pueden
seguir en español.

Medición propia, con `grep` de los literales de §1.7 en líneas con `expect` o `toX`: 82 líneas
de aserción en 5 archivos (`QuizView.test.tsx` 59, `page.test.tsx` 8,
`actividades/[id]/page.test.tsx` 7, `activities.test.ts` 5, `not-found.test.tsx` 3). El spec
midió 67 líneas en 7 archivos con otro patrón. La diferencia viene del patrón, no del alcance;
el inventario línea por línea lo hace QA (Caso 16).

| Archivo | Qué cambia | Por qué | Qué no cambia |
|---|---|---|---|
| `src/engines/quiz/QuizView.test.tsx` | Literales de §1.7. `lang="es">(espacio en blanco)` → `>(blank)` sin `lang`. El test del repaso en español pasa a `kind: "summary"` con texto en inglés. Los literales del marco de FEAT-003 F1 (`Volver al inicio`, `Nivel A2`, `Objetivos`, `Instrucciones`), que son entrada y aserción | Idioma de la interfaz; el hueco se anuncia en inglés | Estructura, ARIA, foco, `translate="no"`, atributos del campo, teselas y mural |
| `src/app/page.test.tsx` | `<html lang="en">` (Caso 1), h1, h2, fichas, aviso sin actividades. Entrada `Fixture: gramática` → `Fixture: grammar` | Caso 1. `gramática` lleva tilde y el esquema nuevo la rechaza | Un solo h1, fuentes en `<body>`, decoración oculta |
| `src/app/actividades/[id]/page.test.tsx` | `Back to all activities`, fichas, `Goals`, `What to do`, `Start`, sufijo del `<title>`, instrucciones sintéticas | Idioma | Un h1, cabecera compacta, 404 |
| `src/app/_lib/activities.test.ts` | `formatDuration`, `formatQuestionCount` | Idioma | Carga y errores del build (siguen en español) |
| `src/app/not-found.test.tsx` | `Page not found` (dos veces), `Back to all activities` | Idioma | `not.toMatch(/could not be found/i)` sigue y protege contra el 404 por defecto de Next |
| `src/engines/shared/InlineText.test.tsx` | Entrada en inglés. El caso "sin marcas" cambia de entrada porque `«»` ahora es marca. Caso nuevo de cita en español | Marca N3 | `<i lang="en" translate="no">` y la clase del sufijo |
| `src/content-schema/inline-text.test.ts` | `parseInlineText` con `kind`, `checkInlineMarks`; casos nuevos de `«»` y de `findUnmarkedSpanish` | Cambio de la API del módulo | `countGaps` y `splitGaps` |
| `src/content-schema/activity.test.ts` | Bloque "idioma de cada texto": las mismas tres aserciones con entradas en inglés, más casos nuevos. Texto de apoyo: `lang` → `kind` (mensaje nuevo, porque cambia el campo). El test del ejemplo del contrato pasa a validar `json entrega-1` de este documento | Contrato nuevo. El ejemplo de FEAT-002 §1.6 documenta el contrato reemplazado (español con tildes, `lang`) y ya no valida | Casos 2, 3 y 10 de FEAT-002, formatos, duración |
| `scripts/__fixtures__/content/**` | 6 de los 8 fixtures: textos con tilde (`sintéticos`, `ítem`) → inglés | El esquema nuevo los rechazaría | Cada inválido sigue dando su único problema; `validate-content.test.ts` sin cambios |
| `src/app/_lib/testing.ts`, `src/engines/quiz/testing.ts` | `instructions` de `syntheticActivity` (lleva tilde) → inglés; `syntheticSupportText` → `kind: "reading"` | Rechazo del esquema; campo nuevo | El resto de los datos sintéticos queda igual, para no inflar el diff que QA revisa línea por línea |
| `src/engines/quiz/state.test.ts` | Nada | El reductor no tiene textos | — |

Tests nuevos (Caso 4): marcas en contenido (`` ` `` y `«»`), cita en español en `UiText`,
comilla angular sin cerrar, vacía o mezclada, español sin marcar (por tilde y por palabra),
`SpanishText` con marcas y la cita mostrada como `<i lang="es" translate="no">`.

**Cómo quedó en E1.3:**

- `checkInlineMarks` devuelve `"mention"`, `"spanish"` o `"spanish-not-allowed"`, y el esquema
  traduce cada uno al mensaje de §1.3. Cada campo da un solo problema: el primero de marcado en
  orden de lectura y, solo con las marcas bien, el de español sin marcar.
- Cuenta como comilla angular mal puesta (mensaje "mezclada") una cita dentro de una forma
  (`` `bigger «que»` ``) o una forma dentro de una cita. También una cita anidada y un `»` suelto.
- `findUnmarkedSpanish` devuelve la palabra completa que contiene el carácter (`¿Dónde`,
  `gramática`) o la palabra de la lista.
- Los cuatro tipos se exportan como esquemas (`contentTextSchema`, `uiTextSchema`,
  `explanationTextSchema`, `spanishTextSchema`). Así `SpanishText` se prueba (Caso 4) antes de
  que la Entrega 2 lo use en un campo.
- Fixtures: cambian 7 de los 8 (todos menos `fixture-malformed-json`), no 6: los 7 JSON llevaban
  `sintéticos` en `instructions`. Solo cambian los textos con tilde.
- Test extra: se rechaza la forma de FEAT-002 (`supportText.lang` sin `kind`), con
  `supportText.kind: falta el campo obligatorio`.

### 1.9 El traductor del navegador y React

Riesgo nuevo que trae ADR-0008. Con la página en inglés, Chrome ofrecerá "Traducir a español",
y su traductor reemplaza nodos de texto por elementos `<font>`. React guarda referencias a los
nodos originales, así que al cambiar de estado puede dejar texto viejo en pantalla o fallar en
`removeChild` o `insertBefore` y romper la página. Es un problema conocido
([facebook/react#11538](https://github.com/facebook/react/issues/11538)). **Hipótesis: no está
verificado en esta app.**

Mitigación en la Entrega 1:

1. **Regla de código.** Un texto que cambia con el estado va en su propio elemento, con `key`
   derivada del valor (botón `Next`/`See your score`, `Question k of N`, rótulos), para que
   React reemplace el elemento en vez de mutar un nodo de texto. Ningún hijo condicional queda
   entre nodos de texto sueltos: los rótulos que hoy usan `{" "}` se envuelven.
2. **Procedimiento de QA nuevo.** Recorrer cada actividad con "Traducir a español" activo
   (dentro del Caso 1 y de N4).
3. **Plan B, si QA encuentra fallas.** `translate="no"` también en los controles y encabezados
   que cambian con el estado, con la retroalimentación todavía traducible. Lo decide Jonattan
   con el hallazgo; no se aplica de entrada porque reduce el apoyo que N4 permite.

**Cómo quedó la regla en E1.1** (`QuizView.tsx`, `Feedback.tsx`):

- `key` derivada del valor en el encabezado `Question k of N`, en el botón `Next`/`See your
  score` y en el rótulo `Correct`/`Incorrect`. Cada texto ya era el único hijo de su elemento,
  así que el marcado publicado no cambia.
- Rótulos `Your answer` / `Correct answer`: en lugar de envolver cada `{" "}` con su rótulo en
  un elemento nuevo, la `key` va en el contenedor `.badges` y se deriva de los rótulos que
  muestra. Si cambian, React reemplaza el contenedor entero y nunca quita un espacio suelto.
  Motivo: `.badges` es `inline-flex` (CSS de `ui-designer`), y un envoltorio por rótulo
  cambiaría qué elementos son ítems del flex. El marcado y el nombre accesible de cada opción
  no cambian.
- Los textos estáticos seguidos de un elemento (`Read the text again: <título>`,
  `Your answer: <respuesta>`, `Question 2: <enunciado>`) no cambian mientras están montados, y
  ningún hijo condicional queda junto a ellos, así que no necesitan `key`.

---

## 2. Entrega 2: secuencia con bloques no evaluados

### 2.1 Forma del contrato (pseudotipos)

```text
Activity                       igual que en la Entrega 1, salvo:
  objectives        Objective[]
  supportText?      SupportText
  steps             Step[]     >= 1; ids únicos entre todos los pasos; el orden del JSON es el
                               de presentación (S1). Reemplaza a `items`

Objective
  id                ObjectiveId
  description       UiText
  assessment        "scored" | "self"   opcional; por omisión "scored" (como hoy)

SupportText  (discriminado por "kind")
  | { kind: "reading", title: ContentText, paragraphs: ContentText[] (>= 1), placement? }
  | { kind: "summary", title: UiText, paragraphs: ExplanationText[] (>= 1), placement? }
  placement         "intro" | "step" | "reference"; por omisión "intro"
                      intro      completo en la pantalla inicial; se relee desde el primer paso (hoy)
                      step       completo en el paso { "type": "support-text" }; se relee después (art-1, S8)
                      reference  nunca completo; se relee desde el primer paso (art-2, S7)

Step  (discriminado por "type")
  = MultipleChoiceItem | ShortAnswerItem        evaluados: sin cambios respecto de ADR-0004
  | GlossaryBlock | ExamplesBlock | WritingBlock no evaluados
  | SupportTextStep                             ancla

GlossaryBlock
  id, type: "glossary"
  title             UiText
  prepares          ObjectiveId[]   >= 1, sin repetir, declarados
  entries           de 1 a 6:
    term            ContentText     admite huecos ("I prefer ___ to ___")
    meaning         UiText
    spanish?        SpanishText
    example         ContentText     sin huecos
    note?           ExplanationText

ExamplesBlock
  id, type: "examples"
  title             UiText
  rule              ExplanationText
  prepares          ObjectiveId[]
  examples          de 1 a 4:
    correct         ContentText     sin huecos
    incorrect?      ContentText     sin huecos; distinta de correct (comparadas normalizadas)
    spanish?        SpanishText
    note?           ExplanationText

WritingBlock
  id, type: "writing"
  title             UiText
  task              UiText
  question          ContentText
  starters?         ContentText[]   de 0 a 4
  models            de 2 a 3:
    text            ContentText     70 palabras como máximo
    strengths       UiText
  checklist         UiText[]        de 3 a 6
  objective         ObjectiveId     declarado y con assessment "self"

SupportTextStep
  id, type: "support-text"          sin más campos
```

`prepares` (y no `objective`) deja claro que una tarjeta prepara y no cubre (spec, principio 3).

### 2.2 Categorías de paso: el punto de extensión

En `src/content-schema/sequence.ts` (nuevo, puro):

```ts
export const STEP_CATEGORY = {
  "multiple-choice": "item",
  "short-answer": "item",
  glossary: "presentation",
  examples: "presentation",
  writing: "self-assessed",
  "support-text": "anchor",
} as const satisfies Record<StepType, StepCategory>;
```

| Categoría | ¿Cuenta como pregunta? (S2) | Cubre | Prepara (S5) | Racha de S6 | Avanza con |
|---|---|---|---|---|---|
| `item` | Sí | Su objetivo (`scored`) | — | La corta | `Check` → `Next` |
| `presentation` | No | Nada (principio 3) | `prepares` | Suma | `Continue` |
| `self-assessed` | No | Su objetivo (`self`) | — | Suma | `See example answers` → `Next` |
| `anchor` | No | Nada | — | Ni suma ni corta | `Continue` |

- `satisfies Record<StepType, …>` hace fallar el typecheck si se agrega un tipo a la unión sin
  declarar su categoría. El `switch` del motor sobre `step.type` termina en un caso `never`, así
  que tampoco compila sin un componente.
- **Una escena de FEAT-005 entra así:** variante nueva en la unión, una fila en
  `STEP_CATEGORY` (probablemente `presentation`), su componente y sus tests. Las reglas S1-S9 no
  se tocan. Si FEAT-005 necesita otra regla (por ejemplo, más de dos escenas seguidas), es un
  ADR nuevo.
- Helpers para motor y app: `isItem(step)`, `itemsOf(steps)`, `itemNumberAt(steps, index)` (de
  1 a N, o `null` en un paso no evaluado), `preparedBy(step)` y `coveredBy(step)`.
- Sin ciclos de importación: `sequence.ts` importa de `activity.ts` solo tipos (`import type`,
  que Node borra al ejecutar), y `activity.ts` importa de `sequence.ts` las funciones que usan
  sus refinamientos.

### 2.3 Reglas S1-S11: dónde se cumple cada una

| Regla | Mecanismo | Verificación |
|---|---|---|
| S1 Secuencia única | `steps`, en el orden del JSON | Esquema y tests del reductor |
| S2 Cuentan solo ítems | `itemsOf` e `itemNumberAt` en el motor y en `ActivityMeta`. Teselas y mural reciben solo ítems; el repaso sale de `failedOf(items, answers)` | Tests de vista y del inicio con contenido real (Caso 6) |
| S3 Un solo botón | Acción `continue`. En escritura, solo después de `showModels`. En el último paso el botón dice `See your score`, como en un ítem | Tests del reductor y de vista |
| S4 Cobertura y al menos un ítem | Refinamiento del esquema | Tests del esquema (Caso 5) |
| S5 Sin huérfanas | Refinamiento: para cada objetivo de `prepares` viene después un ítem o un bloque de escritura que lo cubre | Test (Caso 5) |
| S6 Máximo dos seguidos | Refinamiento: racha de `presentation` y `self-assessed`; `anchor` no cuenta | Test (Caso 5) |
| S7 Releer | `<details>` en cada paso según `placement`; art-2 usa `reference` | Test de vista |
| S8 Vocabulario antes de la lectura | `placement: "step"` y el paso `support-text` después de las tarjetas | Test de vista; contenido de art-1 (Caso 7) |
| S9 Sin vuelta atrás | El reductor solo avanza; `restart` limpia todo, también la escritura | Test del reductor |
| S10 Primero intentar | Modelos y lista se montan solo con `modelsShown`; el campo nunca es `readOnly`; `showModels` no exige texto (duda 5) | Tests (Caso 11) |
| S11 Campo de escritura | `<textarea lang="en" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false">` | Test de vista (Caso 12) |

### 2.4 Reglas nuevas del validador

Como hoy, los cruces entre pasos y objetivos corren solo si no hay errores de tipo (Zod no
llega a los refinamientos), para no sumar ruido.

| Regla | Campo | Mensaje |
|---|---|---|
| Tipo de paso desconocido | `steps[i].type` | `tipo de paso inválido: se esperaba multiple-choice, short-answer, glossary, examples, writing o support-text` |
| Sin ítems evaluados (S4) | `steps` | `debe incluir al menos un ítem evaluado (multiple-choice o short-answer)` |
| Id repetido entre todos los pasos | `steps[i].id` | `id repetido: "<id>"` (el de hoy) |
| Entradas de glosario | `steps[i].entries` | `debe tener entre 1 y 6 entradas` |
| Ejemplos | `steps[i].examples` | `debe tener entre 1 y 4 ejemplos` |
| Modelos | `steps[i].models` | `debe tener 2 o 3 modelos` |
| Lista de autocontrol | `steps[i].checklist` | `debe tener entre 3 y 6 puntos` |
| Comienzos de oración | `steps[i].starters` | `como máximo 4 comienzos de oración` |
| Modelo largo | `steps[i].models[j].text` | `el modelo tiene <n> palabras: el máximo es 70` |
| Incorrecta igual a correcta | `steps[i].examples[j].incorrect` | `la forma incorrecta es igual a la correcta` |
| `prepares` vacío o repetido | `steps[i].prepares` | `debe preparar al menos un objetivo` / `objetivo repetido: "<id>"` |
| Objetivo no declarado | `steps[i].objective`, `steps[i].prepares[k]` | `objetivo no declarado en objectives: "<id>"` (el de hoy) |
| Ítem con objetivo autoevaluado | `steps[i].objective` | `"<id>" es autoevaluado: se cubre con un bloque de escritura, no con ítems` |
| Escritura con objetivo evaluado | `steps[i].objective` | `el bloque de escritura cubre un objetivo autoevaluado: declara "assessment": "self" en "<id>"` |
| Objetivo evaluado sin ítems | `objectives[j].id` | `ningún ítem trabaja este objetivo: "<id>"` (el de hoy; las tarjetas no cuentan) |
| Objetivo autoevaluado sin escritura | `objectives[j].id` | `ningún bloque de escritura cubre este objetivo autoevaluado: "<id>"` |
| Tarjeta huérfana (S5) | `steps[i].prepares[k]` | `tarjeta huérfana: después no viene ningún ítem ni bloque de escritura de "<id>"` |
| Tres bloques seguidos (S6) | `steps[i]` | `tercer bloque no evaluado seguido: intercala un ítem (máximo 2 seguidos)` |
| `placement: "step"` sin ancla | `supportText.placement` | `"step" exige un paso { "type": "support-text" } en steps` |
| Ancla sin `placement: "step"` | `steps[i]` | `el paso support-text exige un supportText con "placement": "step"` |
| Dos anclas | `steps[i]` | `solo puede haber un paso support-text` |
| Ancla sin ítems después | `steps[i]` | `después del paso support-text debe venir al menos un ítem` |
| Marcas en campos de contenido de un bloque | el campo | Los mensajes de §1.3 |

Lo que el esquema no verifica, a propósito: que el ejemplo no sea la respuesta (R2), porque
necesita excepciones pedagógicas (los irregulares), y que una forma incorrecta corresponda a un
error que evalúa un ítem posterior. Los cubren el script de QA de los Casos 7 y 8 y el auditor.

### 2.5 Motor: estado, acciones y foco

```ts
type QuizState =
  | { phase: "intro" }
  | { phase: "question"; index: number; draft: Draft; emptyError: boolean;
      current: CheckedAnswer | null; answers: readonly CheckedAnswer[] }   // como hoy; index es índice de paso
  | { phase: "block"; index: number; answers: readonly CheckedAnswer[]; writing: WritingDraft }
  | { phase: "result"; answers: readonly CheckedAnswer[] };

interface WritingDraft { text: string; modelsShown: boolean; checked: readonly boolean[] }
```

- `answers` sigue siendo una respuesta por ítem evaluado, en orden: `scoreOf`, `failedOf` y el
  mural no cambian.
- La fase `question` conserva su forma: los tests que la construyen siguen valiendo y
  `data-phase="question"` sigue compactando la cabecera. `block` es nueva, y la regla CSS
  `:not([data-phase="intro"])` ya la compacta.
- `writing` vive solo en el estado de React: se pierde al avanzar, al recargar y con `restart`
  (S9, principio 1).
- Acciones sin cambios: `start`, `select`, `input`, `check`, `next` (solo desde un ítem
  comprobado). Nuevas: `continue` (desde un paso no evaluado; en escritura exige
  `modelsShown`), `write`, `showModels` y `toggleChecklist`. `restart` limpia todo. Una acción
  fuera de su fase o tipo de paso devuelve el mismo estado, como hoy.
- **Foco (Caso 12).** Se extrae a una función pura, `focusTarget(action, state)`, que devuelve
  `"stepHeading" | "feedbackHeading" | "firstControl" | "modelsHeading" | "resultHeading" | null`
  y que `QuizEngine` aplica en su efecto. Así el destino del foco tiene tests sin agregar
  Testing Library (`ARCHITECTURE.md` la difiere). Destinos: `start`, `next`, `continue` y
  `restart` → encabezado del paso siguiente o del resultado; `check` → retroalimentación, o el
  primer control si falta la respuesta; `showModels` → encabezado `Example answers`; `write`,
  `select`, `input` y `toggleChecklist` no mueven el foco.

### 2.6 Marcado de cada paso (contrato con `ui-designer`)

Componentes nuevos en `src/engines/quiz/`: `GlossaryCard.tsx`, `ExamplesCard.tsx`,
`WritingBlock.tsx` y `SupportTextStep.tsx`; estilos en `src/engines/quiz/blocks.module.css`
(nuevo). Quedan en `quiz/` porque hoy un solo motor los usa. Si FEAT-005 crea otro motor, esa
feature los mueve a `shared/` junto con `PromptText` y su CSS.

**Común a todo paso no evaluado.** `<section aria-labelledby>`; tira de teselas (solo ítems, sin
tesela actual en un bloque; si se ve en los bloques lo decide `ui-designer` por CSS con
`[data-phase="block"]`); un `<h2 tabindex="-1">` cuyo nombre accesible empieza por el rótulo del
tipo, `Before you practice: Words for art`, con el marcado
`<span class="kind">Before you practice<span class="visuallyHidden">:</span></span> <título>`;
el `<details>` para releer y el botón.

**Tarjeta de glosario.** Los huecos de `term` usan el mismo `PromptText` de los enunciados.

```html
<dl class="glossary">
  <div class="entry">
    <dt lang="en" translate="no">mural</dt>
    <dd class="meaning">a big painting on a wall</dd>
    <dd class="spanish">In Spanish: <span lang="es" translate="no">mural</span></dd>
    <dd class="example" lang="en" translate="no">There is a big mural on Main Street.</dd>
    <dd class="note">…</dd>
  </div>
</dl>
```

**Tarjeta de ejemplos.** El rótulo va antes de la oración en el orden del DOM, así que el lector
lo oye primero (Caso 12). El tachado es CSS sobre `[data-form="incorrect"]`; el significado lo
lleva el rótulo (V2). Rótulos propuestos: `Say` / `Do not say`, que no evalúan al alumno como sí
lo hacen `Correct` / `Incorrect` en la retroalimentación. Texto final de `ui-designer`, nivel del
auditor.

```html
<p class="rule">…</p>
<ul class="examples">
  <li>
    <p data-form="correct"><span class="formLabel">Say</span> <span lang="en" translate="no">…</span></p>
    <p data-form="incorrect"><span class="formLabel">Do not say</span> <span lang="en" translate="no">…</span></p>
    <p class="spanish">In Spanish: <span lang="es" translate="no">más grande que</span></p>
    <p class="note">…</p>
  </li>
</ul>
```

**Bloque de escritura.**

```html
<p id="…-task">…</p>
<p id="…-question" class="question" lang="en" translate="no">Which do you prefer, …?</p>
<div class="starters"><p>Ideas to start:</p><ul lang="en" translate="no"><li>I prefer</li></ul></div>
<label for="…-text">Your text</label>
<p id="…-privacy" class="privacy">We do not save or send your text. …</p>
<textarea id="…-text" lang="en" rows="6" aria-describedby="…-task …-question …-privacy"
          autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"></textarea>
<!-- antes de pedir los modelos -->
<button type="button">See example answers</button>
<!-- después: debajo del campo, que sigue editable -->
<div class="models">
  <h3 tabindex="-1">Example answers</h3>
  <div class="model"><h4>Example 1</h4><p lang="en" translate="no">…</p><p class="strengths">…</p></div>
  <fieldset class="checklist">
    <legend>Check your text</legend>
    <label><input type="checkbox"> I gave a reason with <i lang="en" translate="no">because</i>.</label>
  </fieldset>
</div>
<button type="button">Next</button>
```

- Sin `<form>`, sin `name` en el campo y con botones `type="button"`: no hay envío posible ni
  historial de autocompletado del navegador.
- Casillas nativas, con la etiqueta como área táctil (los 44 px de V4 son CSS). No llevan
  `data-outcome` ni las clases de correcto o incorrecto (Caso 11, V2).

**Paso de lectura (`support-text`).** La misma tarjeta de la pantalla inicial (`ui.card`,
`data-tile="tomato"`), con el título como `<h2 tabindex="-1">`, y `Continue`.

**Pantalla inicial.** Un objetivo `self` se lista con el rótulo `Not scored` después de su
descripción. `ActivityMeta` cuenta `itemsOf(activity.steps).length`.

**Clases.** `software-engineer` crea `blocks.module.css` con un selector por cada clase usada y
solo reglas mínimas de estructura. Desde ese commit, el archivo es de `ui-designer` (§3).

### 2.7 Escritura guiada: sin corrección, sin envío, sin guardar (ADR-0001)

- El texto está en `state.writing.text`. Nada lo lee fuera de la vista.
- **Guardrail mecánico nuevo:** `src/no-persistence.test.ts` recorre `src/` (sin los tests) y
  falla si aparece `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`, `fetch(`,
  `XMLHttpRequest`, `sendBeacon` o `WebSocket`. Hoy no aparece ninguno (`grep` sobre `src/`,
  2026-11-29, sin coincidencias). Cuando llegue D4, su ADR decide cómo se ajusta.
- El resultado no menciona el texto: `ResultBoard` y `You got X of N right.` reciben solo
  `answers`.
- Lo que un test no puede ver (paneles de red y de almacenamiento del navegador) queda en el
  Caso 10 de QA.

### 2.8 Textos fijos nuevos

Propuesta, en `src/engines/shared/ui-text.ts`. Texto final de `ui-designer` y
`software-engineer`; nivel del auditor.

| Uso | Propuesta |
|---|---|
| Rótulo de tarjeta | `Before you practice` |
| Rótulo de escritura | `Write` |
| Avanzar en un paso no evaluado | `Continue` |
| Pedir los modelos | `See example answers` |
| Encabezado de los modelos | `Example answers` |
| Cada modelo | `Example 1`, `Example 2`… |
| Qué hace bien | `What it does well:` |
| Lista de autocontrol | `Check your text` |
| Etiqueta del campo | `Your text` |
| Comienzos de oración | `Ideas to start:` |
| Aviso de privacidad | `We do not save or send your text. If you reload the page, you lose it.` |
| Español en glosas y ejemplos | `In Spanish:` |
| Rótulos de forma | `Say` / `Do not say` |
| Objetivo autoevaluado | `Not scored` |
| Releer con `placement: "reference"` | `Read the text:` |

El spec proponía "…, it is deleted." para el aviso. Lo cambio por "you lose it" para evitar la
voz pasiva (criterio de nivel, punto 2). Lo decide el auditor.

### 2.9 Ejemplo válido de la Entrega 2

Ejemplo de forma, no contenido de la feature. Desde la Entrega 2, el test del ejemplo valida
este bloque (`json entrega-2`); el de §1.6 queda como la forma de la Entrega 1, que usa `items`.
Hasta implementar, solo está verificado que es JSON válido, que cumple los límites y la
cobertura de §2.4 contados a mano y que sus campos de interfaz no disparan la heurística.

```json entrega-2
{
  "title": "Example: say what you prefer",
  "instructions": "Read the cards and the text. Then answer the question. At the end, write your own answer.",
  "level": "A2",
  "objectives": [
    {
      "id": "O1",
      "description": "Choose the right word to give a reason, like `because`."
    },
    {
      "id": "O2",
      "description": "Write 3 to 5 sentences about what you prefer and why.",
      "assessment": "self"
    }
  ],
  "audience": "Adultos hispanohablantes con nivel A2 que practican por su cuenta, sin profesor.",
  "format": "individual-game",
  "estimatedMinutes": { "min": 5, "max": 7 },
  "supportText": {
    "kind": "reading",
    "placement": "step",
    "title": "Two Parks",
    "paragraphs": [
      "There are two parks in my town. The first park is small and quiet. The second park is bigger, and it has a lake.",
      "I prefer the second park because I like walking near the water."
    ]
  },
  "steps": [
    {
      "id": "words",
      "type": "glossary",
      "title": "Words for parks",
      "prepares": ["O1"],
      "entries": [
        {
          "term": "quiet",
          "meaning": "with very little noise",
          "spanish": "tranquilo",
          "example": "The first park is small and quiet."
        },
        {
          "term": "I prefer ___ to ___",
          "meaning": "I like one thing more than the other thing",
          "spanish": "prefiero ___ a ___",
          "example": "I prefer parks to shopping malls.",
          "note": "Say `prefer` and then `to`, not `than`."
        }
      ]
    },
    { "id": "reading", "type": "support-text" },
    {
      "id": "reasons",
      "type": "examples",
      "title": "Give a reason",
      "rule": "Use `because` before the reason. The reason has a subject: `because it is`, not `because is`.",
      "prepares": ["O1", "O2"],
      "examples": [
        {
          "correct": "I like the lake because it is beautiful.",
          "incorrect": "I like the lake because is beautiful.",
          "spanish": "porque es bonito",
          "note": "In Spanish you can say «porque es», but in English you need `it`."
        }
      ]
    },
    {
      "id": "reason-1",
      "type": "multiple-choice",
      "objective": "O1",
      "prompt": "I prefer the second park ___ it has a lake.",
      "options": [
        {
          "text": "but",
          "correct": false,
          "feedback": "`But` shows a difference, not a reason. This sentence gives a reason, so use `because`."
        },
        {
          "text": "because",
          "correct": true,
          "feedback": "`Because` comes before the reason: `because it has a lake`."
        }
      ]
    },
    {
      "id": "write",
      "type": "writing",
      "title": "Your opinion",
      "task": "Write 3 to 5 sentences. Give one reason with `because`.",
      "question": "Which do you prefer, small parks or big parks? Why?",
      "starters": ["I prefer", "I think", "It is"],
      "models": [
        {
          "text": "I prefer small parks. They are quiet. I like them because I can read there.",
          "strengths": "It gives a reason with `because`."
        },
        {
          "text": "I prefer big parks to small parks. Big parks have more trees, and they are better for running. The park near my house is the biggest in my town. I go there on Sundays because it is never boring.",
          "strengths": "It uses `prefer` with `to`, a comparative and a superlative."
        }
      ],
      "checklist": [
        "I wrote 3 to 5 sentences.",
        "I gave a reason with `because`.",
        "Every sentence has a subject, like `I` or `it`.",
        "I checked the spelling."
      ],
      "objective": "O2"
    }
  ]
}
```

### 2.10 Tests de la Entrega 2

| Archivo | Cambio |
|---|---|
| Renombre `items` → `steps` (commit aislado, §3) | `activity.test.ts` (39 líneas con `items`: claves y rutas esperadas `items[0]…` → `steps[0]…`), `validate-content.test.ts` (1 ruta), 7 fixtures, `src/app/_lib/testing.ts` y la prop de `QuizView.test.tsx` (6 líneas). Ninguna otra diferencia: QA lo comprueba con `git diff --word-diff` |
| `src/content-schema/activity.test.ts` | Caso 5: una prueba por fila de §2.4, cada una con campo y mensaje |
| `src/content-schema/sequence.test.ts` (nuevo) | `itemsOf`, `itemNumberAt`, `preparedBy`, `coveredBy` y la tabla de categorías |
| `src/engines/quiz/state.test.ts` | Arranque en un bloque; `continue`; `check` y `next` ignorados en bloques; `continue` ignorado en ítems y en escritura sin modelos; `write`, `showModels` y `toggleChecklist`; `restart` limpia la escritura; la lista no cambia `answers` ni el puntaje; un bloque al final lleva al resultado |
| `src/engines/quiz/focus.test.ts` (nuevo) | `focusTarget` para cada acción y fase |
| `src/engines/quiz/QuizView.test.tsx` | Encabezado de bloque sin "Question"; `Question 1 of 1` después de una tarjeta; teselas y mural por ítem; el repaso no lista bloques; glosario (`dt` con `lang="en" translate="no"`, español con `lang="es"`); ejemplos (rótulo antes de la oración); escritura (atributos del campo, sin `<form>` ni `name`, modelos ocultos hasta pedirlos, campo editable después, casillas con etiqueta y sin estado de color); paso de lectura; `<details>` según `placement` |
| Tests de `src/app/` | `ActivityMeta` cuenta solo ítems; `Not scored`; con contenido real, 8, 16 y el conteo de art-3 (Caso 6); art-1, art-2 y art-3 con `estimatedMinutes.max <= 15` (Caso 14) |
| `src/no-persistence.test.ts` (nuevo) | §2.7 |

---

## 3. Orden de implementación y reparto

Cada archivo tiene un dueño por tramo:

- `software-engineer` toca `content/` solo para renombrar claves, en commits aislados y en
  momentos fijos.
- `ui-designer` toca `.tsx` solo después del punto "marcado listo", solo para envoltorios,
  clases y atributos `data-*` presentacionales, sin cambiar textos, ARIA ni lógica y con el gate
  verde, como en FEAT-003.
- `learning-designer` nunca toca código ni CSS.

| Agente | Archivos |
|---|---|
| `software-engineer` | `src/content-schema/**`; `src/engines/**` y `src/app/**` salvo CSS; los dos `ui-text.ts` (los crea con las tablas §1.7 y §2.8); tests; `scripts/__fixtures__/**`; este diseño; `ARCHITECTURE.md` (dominios y referencias a ADR-0010) |
| `learning-designer` | `content/**`: textos, bloques, art-3 |
| `ui-designer` | `src/app/globals.css`, `src/engines/shared/ui.module.css`, `src/engines/quiz/*.module.css` (incluido `blocks.module.css` desde que existe), `src/app/**/*.module.css`, `docs/standards/diseno-visual.md`, maquetas en `docs/features/FEAT-004-material-didactico-arte/maquetas/`. En los `ui-text.ts`, solo valores de texto y avisando a `software-engineer` |

### Entrega 1 (un PR)

| Paso | Quién | Qué | Gate |
|---|---|---|---|
| E1.1 | `software-engineer` | `ui-text.ts`, textos fijos en inglés, `<html lang="en">`, regla del traductor (§1.9) y literales de los tests | Verde (el contenido sigue en español, solo en la rama) |
| E1.2, en paralelo con E1.1 | `learning-designer` | Reescribe en inglés título, instrucciones, objetivos, retroalimentación y resumen de art-1 y art-2 con la guía §1.5. Deja `supportText.lang` como está, porque el esquema viejo todavía lo exige | Verde: el esquema viejo acepta las comillas angulares sin interpretarlas |
| E1.3, después de E1.1 y E1.2 | `software-engineer` | Tipos de texto, `«»`, heurística y `kind`; `InlineText`; fixtures y datos sintéticos; test del ejemplo. En `content/`, solo `supportText.lang` → `kind` (una clave por archivo) | Verde. Si la heurística rechaza un texto, reporta archivo y campo a `learning-designer` y no lo edita |
| E1.4, en paralelo desde E1.1 | `ui-designer` | Nuevo papel de la ficha (`i[lang="en"]`), estilo de `i[lang="es"]`, 360 px con los textos en inglés, `diseno-visual.md` | Verde |
| Cierre | `software-engineer` | `npm run gate` en 0, luego `language-auditor` (07-review) y `qa-engineer` (05-qa) | **Verde obligatorio** |

ADR-0010 tiene que estar aceptado antes del merge de la Entrega 1, porque reemplaza el marcado
de ADR-0004.

### Entrega 2 (otro PR, después del merge de la Entrega 1)

| Paso | Quién | Qué | Gate |
|---|---|---|---|
| E2.1 | `software-engineer` | Renombre `items` → `steps` en esquema, motor, app, tests, fixtures y `content/` (solo la clave). Nada más en ese commit | Verde (G1) |
| E2.2 | `software-engineer` | Bloques, categorías, reglas de §2.4, estado, foco, componentes con el marcado de §2.6, `blocks.module.css` mínimo, textos de §2.8 y tests de §2.10 con datos sintéticos | Verde (G2): el contenido real todavía no usa bloques. Desde aquí, "marcado listo" |
| E2.3, en paralelo desde el merge de la Entrega 1 | `ui-designer` | Maquetas de tarjetas y escritura a 360 px (recomendable antes de E2.2, para ajustar el marcado a tiempo); desde G2, CSS de bloques, íconos, tokens y estándar | Verde |
| E2.4 | `learning-designer` | Redacta desde el merge de la Entrega 1 con §2.1; edita los JSON desde G1. Tarjetas de art-1 y art-2, resumen nuevo con `placement: "reference"`, lectura con `placement: "step"`, art-3 nueva y duraciones | Verde (G3) |
| Cierre | `software-engineer` | `npm run gate` en 0, luego 07-review y 05-qa | **Verde obligatorio** |

El gate de CI corre en cada PR y en cada push a `main`, no en los push a la rama. Entre commits
de la rama, un paso intermedio en rojo es tolerable solo si está en la tabla; al abrir el PR y
antes de pasar a los revisores, el gate sale en 0.

---

## 4. Casos del spec y cómo se verifican

| Caso | Mecánico (gate o test) | Manual |
|---|---|---|
| 1 | `<html lang="en">` y `<title>` en tests de página; textos en inglés en tests de vista | QA recorre inicio, fases y 404, también con el traductor activo (§1.9) |
| 2 | — | 07-review sobre los `ui-text.ts` y `content/` |
| 3 | — | QA con `jq` contra `03f9867` (ítems sin retroalimentación); el auditor compara cada retroalimentación |
| 4 | Tests de esquema y de `InlineText` (§1.8) | QA con lector de pantalla |
| 5 | `activity.test.ts` (§2.4) | — |
| 6 | Tests de vista y de inicio, también con contenido real | — |
| 7 y 8 | Esquema (huérfanas, rachas); script R2 de QA | 07-review |
| 9 | Esquema; test del orden del inicio; test con contenido real (O6 `self`, bloque de escritura) | 07-review |
| 10 | `no-persistence.test.ts`; `check:anthropic`, `check:anthropic:build`, `check:deps`; vista sin `<form>` ni `name` | QA: paneles de red y de almacenamiento |
| 11 | Tests del reductor y de vista | QA |
| 12 | `focusTarget`, atributos del campo, orden rótulo-oración, casillas con etiqueta | QA con teclado y lector |
| 13 | `grep` de hexadecimales en CSS (FEAT-003) | QA, V1-V8 |
| 14 | Test de `estimatedMinutes.max <= 15` en art-1, art-2 y art-3 | 07-review |
| 15 | — | QA (`pdftotext`, `git ls-files materials/`) |
| 16 | Gate; conteo de tests de 224 o más | QA revisa las aserciones una por una |
| 17 | — | ADR-0010 aceptado; `diseno-visual.md` actualizado |

## 5. Dependencias

Ninguna nueva; `scripts/approved-dependencies.json` no cambia. Descartadas: una librería de
i18n (un solo idioma de interfaz; dos módulos de constantes bastan), un detector de idioma
(pesado para una red de seguridad; el auditor es el juez), Testing Library (el foco queda
cubierto por `focusTarget` y por QA manual, como fija `ARCHITECTURE.md`) y un editor de texto
enriquecido (`<textarea>` nativo cumple S11).

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Quitar `lang="en"` de las formas y del contenido, porque el documento ya es inglés | Con la página traducida al español, el lector pronunciaría con voz española el inglés intacto. Además obliga a cambiar decenas de aserciones sin ganancia |
| Marcar el español con sintaxis genérica (`{es:…}`, `[es]…[/es]`) | Más larga y ajena al autor. Las comillas angulares son la convención tipográfica del español, el contenido actual ya las usa para citar (15 líneas) y el inglés no las usa |
| Segmentos estructurados en JSON (`[{"text": …}, {"es": …}]`) | Ilegibles para el auditor. ADR-0004 ya descartó el marcado pesado |
| Citas en español en cualquier campo de interfaz | Contradice la duda 3 aprobada ("ninguna instrucción ni botón en español") |
| Detector de idioma o lista larga de palabras | Dependencia nueva, o falsos positivos con nombres propios. La heurística corta es predecible |
| `items` con bloques mezclados, sin renombrar | Diff menor, pero `items` dejaría de significar "evaluado" (ADR-0004, punto 1), cada `items.length` sería un error silencioso de S2 y las escenas de FEAT-005 no son ítems |
| `blocks` aparte, con anclas ("antes de q3") | Dos fuentes de verdad para el orden (contra S1) y anclas incómodas para una historia |
| Renombrar a `steps` en la Entrega 1 | Mete un cambio de forma, que es diseño de bloques, en el PR de idioma, que tiene poca ambigüedad (spec, duda 2) |
| Lectura siempre en la pantalla inicial (la alternativa de S8) | El spec prefiere el vocabulario antes de la lectura. El ancla cuesta un paso sin campos y cuatro reglas |
| Lectura como bloque con su texto dentro de `steps` | El resumen de art-2 no tiene posición (`reference`), así que el campo de arriba haría falta igual |
| Texto escrito en el estado del componente, fuera del reductor | El reductor puro se prueba sin DOM y `restart` lo limpia con el resto (S9) |
| Bloques en `src/engines/shared/` desde ya | Un solo motor los usa. Moverlos ahora arrastra `PromptText` y su CSS sin que nadie lo pida |
| Rótulos `Correct` / `Incorrect` en las tarjetas | Se confunden con la retroalimentación sobre la respuesta del alumno |

## Dónde vive el cambio

| Dominio | Archivo | Entrega | Cambio |
|---|---|---|---|
| `content-schema/` | `inline-text.ts` | 1 | Marcas `` ` `` y `«»`, `parseInlineText`, `checkInlineMarks`, `findUnmarkedSpanish` |
| `content-schema/` | `activity.ts` | 1 y 2 | Tipos de texto y `kind` (1); `steps`, bloques, `assessment`, `placement` y reglas de §2.4 (2) |
| `content-schema/` | `sequence.ts` (nuevo) | 2 | Categorías y helpers |
| `engines/shared/` | `InlineText.tsx`, `ui-text.ts` (nuevo) | 1 y 2 | Cita en español; textos fijos |
| `engines/quiz/` | `QuizView.tsx`, `Feedback.tsx`, `Progress.tsx`, `PromptText.tsx`, `SupportText.tsx` | 1 y 2 | Textos (1); pasos, numeración por ítem y `placement` (2) |
| `engines/quiz/` | `state.ts`, `QuizEngine.tsx`, `focus.ts` (nuevo) | 2 | Fase `block`, acciones nuevas, `focusTarget` |
| `engines/quiz/` | `GlossaryCard.tsx`, `ExamplesCard.tsx`, `WritingBlock.tsx`, `SupportTextStep.tsx`, `blocks.module.css` (nuevos) | 2 | Componentes de bloque |
| `app/` | `layout.tsx`, `page.tsx`, `not-found.tsx`, `actividades/[id]/page.tsx`, `_components/ActivityMeta.tsx`, `_lib/activities.ts`, `_lib/ui-text.ts` (nuevo) | 1 y 2 | Textos y `lang` (1); `steps`, conteo y `Not scored` (2) |
| `content/` | `art-1…`, `art-2…`, `art-3-your-opinion` (nueva) | 1 y 2 | Lo produce `learning-designer` |
| Estilos | `globals.css`, `*.module.css`, `diseno-visual.md` | 1 y 2 | Lo produce `ui-designer` |
| Docs | `ARCHITECTURE.md`, ADR-0010 | 1 | Dominios y contrato |

Verificado contra `ARCHITECTURE.md`: `engines/` depende solo de `content-schema/`; `app/` de
`engines/` y `content-schema/`; `scripts/` sigue dependiendo solo de `content-schema/`, y los
módulos nuevos de `content-schema/` usan importaciones relativas `.ts`, porque Node los ejecuta
desde el validador. Ningún motor conoce una actividad concreta, ninguna llamada a Anthropic,
ninguna dependencia nueva.

## Riesgos

- **El traductor de Chrome puede romper React** (§1.9; hipótesis, no verificada aquí) →
  regla de código en la Entrega 1, recorrido de QA con el traductor y plan B decidido por
  Jonattan.
- **La heurística no ve todo el español sin marcar** (frases sin tildes ni palabras de la lista)
  → el auditor compara cada retroalimentación migrada (Casos 2 y 3). Falsos positivos con
  préstamos en la prosa → se citan como forma o se reformulan.
- **El renombre a `steps` toca muchas líneas de tests** (unas 47 y 7 fixtures) → commit
  aislado, sin otro cambio, verificable con `git diff --word-diff`.
- **Un solo ADR para las dos entregas** se acepta antes del merge de la Entrega 1. Si después
  Jonattan quiere cambiar la parte de bloques, hace falta un ADR nuevo (insert-once) → se pide
  revisar las dos partes ahora.
- **El texto escrito se pierde al recargar** (D4) → aviso visible (R12), aceptado en el spec.
- **El teclado del móvil puede tapar el campo** (V5) → lo resuelve `ui-designer`; si necesita
  `viewport.interactiveWidget` en `layout.tsx`, lo pide a `software-engineer`. Lo verifica QA.
- **S6 puede quedar corto para las escenas de FEAT-005** → FEAT-005 lo plantea con un ADR
  nuevo; esta feature no lo anticipa.
- **Las dos ediciones de `content/` por `software-engineer`** (una clave en E1.3, el renombre en
  E2.1) pueden chocar con `learning-designer` → momentos fijos de §3: E1.3 después de E1.2;
  `learning-designer` edita los JSON de la Entrega 2 desde G1.
- **El test del ejemplo deja de validar el de FEAT-002** → es intencional: documenta un contrato
  reemplazado. El nuevo ejemplo vigente se valida en su lugar.
- **Los JSON de ejemplo no se validaron contra un prototipo del esquema** → los valida el test
  al implementar. Si fallan y el diseño no dice otra cosa, se corrige el ejemplo, no el esquema.
- **El tachado no se anuncia en todos los lectores** → el rótulo de texto lleva el significado y
  se lee antes (Caso 12, con lector).

## ADR propuesto

[ADR-0010 — Secuencia de pasos con bloques no evaluados y marcado de idioma con la interfaz en
inglés](../../adr/0010-secuencia-con-bloques-y-marcado-de-idioma.md), en estado **Propuesto**.
Extiende los puntos 1 y 3 de ADR-0004, reemplaza su punto 2 y deja igual el punto 4. Lo acepta
Jonattan antes del merge de la Entrega 1.
