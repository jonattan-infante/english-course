# FEAT-002 — Diseño

> Lo escribe `software-engineer` el 2026-11-28 sobre `01-spec.md` (aprobado por
> Jonattan el 2026-11-28). Estado: **revisado por Jonattan el 2026-11-28**; en implementación.
> Decisiones de Jonattan (2026-11-28):
> 1. Pruebas: **opción A** de §7, sin dependencias nuevas. Playwright sigue diferido
>    (`ARCHITECTURE.md` actualizado).
> 2. **ADR-0004 aceptado**: [`docs/adr/0004-contrato-de-items-y-marcado-de-idioma.md`](../../adr/0004-contrato-de-items-y-marcado-de-idioma.md),
>    con los 4 puntos de "ADR propuesto".

## Decisión

Un motor genérico de cuestionario, `src/engines/quiz/`, con dos tipos de ítem
(opción múltiple de respuesta única y respuesta escrita) y un texto de apoyo
opcional. El esquema Zod suma una unión discriminada de ítems por `type`, objetivos
con id (`O1`…) que cada ítem referencia, la duración estimada y un marcado mínimo
de idioma: comillas invertidas para el inglés dentro de textos en español. Next lee
`content/<id>/activity.json` en el build y genera una página estática por actividad
en `/actividades/<id>`. La corrección corre en el navegador contra la clave
pregenerada, sin servidor ni IA (ADR-0001). No agrega dependencias.

## ¿Se puede reutilizar un motor existente?

No: `src/engines/` está vacío y este es el primer motor. Está pensado para
reutilizarse: no conoce ninguna actividad, recibe `items` y `supportText`, y sirve
para cualquier tema que se evalúe con opción múltiple o con una palabra o frase de
una lista cerrada (spec, "Reutilización").

## 1. Contrato de contenido

### 1.1 Forma final (pseudotipos)

Esta es la referencia para `learning-designer`. El esquema Zod la implementa tal cual.

```text
Activity                       archivo: content/<id>/activity.json  (el id es el nombre de la carpeta, §2)
  title             SpanishText            se muestra en el inicio y como h1
  instructions      SpanishText            un párrafo
  level             "A1" | "A2" | "B1" | "B2" | "C1" | "C2"
  objectives        Objective[]            >= 1; ids únicos; cada objetivo con >= 1 ítem
  audience          Text                   no se muestra al alumno; metadato para revisión
  format            "individual-game"      el único con motor hoy. El esquema sigue aceptando
                                           "competitive-game", "audio" (+ transcript) y
                                           "video" (+ subtitles), pero el build rechaza
                                           publicarlos hasta que tengan motor
  estimatedMinutes  { min: Int, max: Int } enteros 1..120; min <= max. Se muestra "9 a 11 minutos"
  supportText?      SupportText            opcional
  items             Item[]                 >= 1; ids únicos; el orden del JSON es el orden de presentación

Objective
  id                ObjectiveId            /^O[1-9][0-9]*$/: el mismo id del spec (O1, O2...)
  description       SpanishText            se muestra en la pantalla inicial

SupportText  (discriminado por "lang")
  | { lang: "en", title: EnglishText, paragraphs: EnglishText[] }   >= 1 párrafo
  | { lang: "es", title: SpanishText, paragraphs: SpanishText[] }   >= 1 párrafo

Item = MultipleChoiceItem | ShortAnswerItem   (discriminado por "type")

MultipleChoiceItem
  id                Text                   único en la actividad; no se muestra
  type              "multiple-choice"
  objective         ObjectiveId            declarado en objectives
  prompt            EnglishText            0 o 1 hueco
  options           Option[]               de 2 a 4; exactamente una con correct: true
                                           (sin answerKey: la clave es la opción correcta)

Option
  text              EnglishText
  correct           boolean                obligatorio en cada opción
  feedback          SpanishText            por qué esta opción está bien o mal

ShortAnswerItem
  id                Text
  type              "short-answer"
  objective         ObjectiveId
  prompt            EnglishText            exactamente 1 hueco; la pista NO va aquí
  hint              EnglishText            el motor la muestra "(big)" justo después del hueco
  answerKey         EnglishText[]          >= 1. [0] es la forma canónica que se muestra al fallar;
                                           el resto, variantes aceptadas
  feedback          SpanishText            explicación; se muestra acierte o falle

Text         string no vacío después de recortar espacios
EnglishText  Text sin comillas invertidas (`). El campo completo se marca lang="en"
SpanishText  Text. Los fragmentos en inglés van entre comillas invertidas: `bigger`.
             Pares cerrados y no vacíos. Se muestran en cursiva con lang="en"
Hueco        3 o más guiones bajos seguidos. Escribir ___
```

### 1.2 Qué pasa con `answerKey` en cada tipo

| Tipo | ¿Lleva `answerKey`? | Dónde está la clave | Qué se muestra si falla |
|---|---|---|---|
| `multiple-choice` | No. Si aparece: `items[i].answerKey: campo no reconocido` | La única opción con `"correct": true` | El texto de la opción correcta |
| `short-answer` | Sí, obligatorio, con al menos un elemento | `answerKey`: todas las respuestas aceptadas, comparadas después de normalizar (§4.1) | `answerKey[0]` |

Por qué: una sola fuente de verdad por tipo. En opción múltiple, la clave junto a su
texto y su explicación es justo lo que lee el auditor; repetirla en `answerKey`
permitiría que las dos no coincidan. `answerKey` conserva el significado que tenía
en FEAT-001 ("todas las respuestas aceptadas"); solo deja de existir donde el alumno
no escribe nada.

### 1.3 Reglas que impone el esquema

Mensajes en español con la ruta del campo, como en FEAT-001. Los tests afirman estos textos.

| Regla | Campo reportado | Mensaje | Caso |
|---|---|---|---|
| 2 a 4 opciones | `items[i].options` | `debe tener al menos 2 opciones` / `debe tener como máximo 4 opciones` | 2 |
| Ninguna correcta | `items[i].options` | `ninguna opción es correcta: marca exactamente una con "correct": true` | 2 |
| Dos o más correctas | `items[i].options` | `hay N opciones correctas: debe haber exactamente una` | 2 |
| Texto de opción repetido, comparado con la normalización de §4.1 (mayúsculas, espacios, apóstrofo tipográfico, punto final; H3 de QA, ronda 1) | `items[i].options[j].text` | `opción repetida: "<texto>"` | 2 |
| `feedback` ausente o vacío (opción o ítem escrito) | `...feedback` | `falta el campo obligatorio` / `no puede estar vacío` | 3 |
| Escrito: exactamente un hueco | `items[i].prompt` | `debe tener exactamente un hueco (___)` | 4 |
| Opción múltiple: como máximo un hueco | `items[i].prompt` | `puede tener como máximo un hueco (___)` | — |
| `type` ausente | `items[i].type` | `falta el campo obligatorio` | — |
| `type` desconocido | `items[i].type` | `tipo de ítem inválido: se esperaba multiple-choice o short-answer` | — |
| Campo de otro tipo (p. ej. `answerKey` en opción múltiple, `options` en escrito) | `items[i].<campo>` | `campo no reconocido` | 2 |
| Id de objetivo con otra forma | `objectives[j].id` o `items[i].objective` | `id de objetivo inválido: usa O1, O2…` | 10 |
| Id de objetivo repetido | `objectives[j].id` | `id de objetivo repetido: "O1"` | 10 |
| Ítem con objetivo no declarado | `items[i].objective` | `objetivo no declarado en objectives: "O5"` | 10 |
| Objetivo sin ítems | `objectives[j].id` | `ningún ítem trabaja este objetivo: "O2"` | 10 |
| Comilla invertida sin cerrar o par vacío en texto en español | el campo | ``comilla invertida (`) sin cerrar o vacía: marca el inglés así: `bigger` `` | Accesibilidad (spec) |
| Comilla invertida en texto en inglés | el campo | ``el texto en inglés no lleva comillas invertidas (`)`` | Accesibilidad (spec) |
| `estimatedMinutes` | `estimatedMinutes.min` / `.max` | entero de 1 a 120; `min no puede ser mayor que max` | 9 |
| `supportText.lang` | `supportText.lang` | `idioma del texto de apoyo inválido: se esperaba en o es` | Accesibilidad (spec) |

Detalle que protege los tests de FEAT-001: los cruces entre objetivos e ítems corren
solo si la actividad tiene al menos un objetivo y al menos un ítem, y Zod no los
ejecuta si ya hay errores de tipo. Así una actividad con `objectives: []` sigue
reportando solo `objectives` (verificado, ver "Verificación hecha para este diseño").

### 1.4 Idioma de cada campo

El idioma lo fija el campo; el contenido no lo declara, salvo en `supportText`.

| Campo | Idioma | Cómo se muestra |
|---|---|---|
| `title`, `instructions`, `objectives[].description`, `options[].feedback`, `feedback` | Español | Página en `lang="es"`; cada `` `fragmento` `` se convierte en `<i lang="en" translate="no">` |
| `prompt`, `options[].text`, `hint`, `answerKey` | Inglés | Dentro de un elemento con `lang="en" translate="no"` |
| `supportText` | El que declare `lang` | `en`: bloque completo con `lang="en" translate="no"`. `es`: como los campos en español |
| `audience` | Español | No se muestra |

Comillas invertidas: es el marcador más corto, no necesita escape en JSON y no choca
con el asterisco con que la lingüística marca formas incorrectas. Se muestra en
cursiva, la convención tipográfica para palabras extranjeras o citadas. `translate="no"`
evita que el traductor automático del navegador cambie el inglés que se está practicando.

### 1.5 Cómo usa el motor cada texto (guía para quien escribe el contenido)

- **Opción múltiple, acierto**: "Correcto" + `feedback` de la opción correcta.
- **Opción múltiple, fallo**: "Incorrecto" + `feedback` de la opción elegida +
  "Respuesta correcta: <texto>" + `feedback` de la opción correcta. Por eso el
  `feedback` de la correcta explica la regla por sí solo, y el de cada distractor
  nombra el error concreto.
- **Escrito**: "Correcto" o "Incorrecto" + (si falla) "Tu respuesta: …" y
  "Respuesta correcta: `answerKey[0]`" + `feedback`.
- El `feedback` no empieza con "Correcto", "Incorrecto", "Sí" ni "No": el motor ya lo dice.
- Las opciones salen en el orden del JSON y no se barajan: conviene variar la
  posición de la correcta.
- La pista va en `hint`, no en `prompt`. Si el alumno debe escribir "the biggest",
  el `the` no va en el enunciado; si el enunciado ya trae `the`, la clave es "biggest".
- Para formas incorrectas, mejor "no se dice `more bigger`" que un asterisco: el
  lector de pantalla lo pronuncia. Lo mismo con →, / o +: si cabe una palabra, una palabra.

### 1.6 Ejemplo completo y válido

Validado contra un prototipo del esquema de §1.1 (ver "Verificación hecha para este
diseño"). Muestra un ítem de cada tipo, objetivos con id, duración y texto de apoyo
en inglés. Es un ejemplo de forma, no contenido de la feature.

```json
{
  "title": "Ejemplo: comparar dos pinturas",
  "instructions": "Lee el texto. Después responde cada pregunta y elige Comprobar. Tienes un solo intento por pregunta.",
  "level": "A2",
  "objectives": [
    {
      "id": "O1",
      "description": "Comprender un texto corto sobre arte: qué compara el autor y qué prefiere."
    },
    {
      "id": "O3",
      "description": "Escribir el comparativo de un adjetivo, por ejemplo de `big` a `bigger`."
    }
  ],
  "audience": "Adultos hispanohablantes con nivel A2 que practican por su cuenta, sin profesor.",
  "format": "individual-game",
  "estimatedMinutes": { "min": 2, "max": 3 },
  "supportText": {
    "lang": "en",
    "title": "Two Paintings",
    "paragraphs": [
      "My sister has two paintings in her living room. The first one is small and dark. The second one is bigger and more colorful.",
      "I like the second painting more than the first one because it is brighter."
    ]
  },
  "items": [
    {
      "id": "reading-1",
      "type": "multiple-choice",
      "objective": "O1",
      "prompt": "Which painting does the writer like more?",
      "options": [
        {
          "text": "The small, dark painting",
          "correct": false,
          "feedback": "El texto describe así la primera pintura, pero el autor prefiere la otra: `I like the second painting more than the first one`."
        },
        {
          "text": "The bigger, more colorful painting",
          "correct": true,
          "feedback": "El autor lo dice con `I like the second painting more than the first one` y da la razón: `because it is brighter`."
        },
        {
          "text": "The writer likes both paintings the same",
          "correct": false,
          "feedback": "`more than` compara: indica que una le gusta más que la otra, no lo mismo."
        }
      ]
    },
    {
      "id": "grammar-1",
      "type": "short-answer",
      "objective": "O3",
      "prompt": "The second painting is ___ than the first one.",
      "hint": "big",
      "answerKey": ["bigger"],
      "feedback": "`big` termina en consonante + vocal + consonante: se duplica la última letra y se agrega `-er`. No se dice `more big` ni `more bigger`."
    }
  ]
}
```

Para `far`, la clave lleva la forma americana primero: `"answerKey": ["farther", "further"]` (spec, P7).

### 1.7 No relaja nada de lo que ya exige el gate (Caso 14)

| Exigencia de FEAT-001 | Después de FEAT-002 |
|---|---|
| `level` CEFR obligatorio | Igual |
| `objectives` con al menos uno, no vacío | Igual, ahora como objetos `{ id, description }`; mismo mensaje con la lista vacía; además, cada objetivo necesita ítems |
| `audience` obligatorio | Igual |
| Clave por ítem | Opción múltiple: exactamente una opción correcta (antes bastaba una lista no vacía). Escrito: `answerKey` con al menos un elemento, como antes |
| Ids de ítem únicos | Igual |
| Objetos estrictos (campos desconocidos rechazados) | Igual, y se extiende a ítems, opciones, `supportText` y `estimatedMinutes` |
| Audio exige `transcript`; video, `subtitles` | Igual |
| `title` e `instructions` no vacíos | Igual, más comillas invertidas balanceadas |

Tests de FEAT-001: **ninguna aserción cambia**. Cambian solo las entradas, para que
tengan la forma nueva:

- `src/content-schema/activity.test.ts`: `validGame()` (el ejemplo válido, como
  permite el Caso 14) y los ítems escritos en línea de "sin clave", "vacíos" e "ids
  repetidos", que pasan a ser ítems `short-answer` completos salvo el campo que
  cada test quita. En "vacíos", la versión inicial dejó `objectives: [""]`, que
  ahora fallaba por tipo y no por texto vacío (H1 de QA, ronda 1). Corregido: la
  entrada es `[{ id: "O1", description: "" }]` y la ruta esperada,
  `objectives[0].description`, la nueva ubicación del texto del objetivo. Es la misma
  regla con la misma comparación exacta de la lista, y más estricta: la ruta anterior
  también aceptaba un rechazo por tipo. Dos tests nuevos cubren la descripción en
  blanco (con mensaje) y la forma vieja de texto suelto.
- `scripts/__fixtures__/content/**`: los 8 fixtures se migran; cada inválido sigue
  produciendo exactamente su único problema esperado.
- `src/app/page.test.tsx`, `src/app/not-found.test.tsx` y
  `scripts/validate-content.test.ts`: sin cambios en lo existente; se agregan casos nuevos.

## 2. Dónde vive el contenido y cómo se carga

- **Ubicación**: `content/<id>/activity.json`, una carpeta por actividad (ADR-0002).
  Otros archivos de la carpeta (audio futuro) se ignoran.
- **Id**: es el nombre de la carpeta y no se repite dentro del JSON; con una sola
  fuente de verdad no puede haber desajuste. Patrón `^[a-z0-9]+(?:-[a-z0-9]+)*$`
  (minúsculas, números y guiones). Convención `<tema>-<n>-<descripción>` en inglés.
  Para esta feature: `content/art-1-museum-or-murals/` (lectura) y
  `content/art-2-comparatives-superlatives/` (gramática). `learning-designer` puede
  ajustarlos antes del primer merge; después son URL estables.
- **Orden en el inicio**: por id con orden natural (`Intl.Collator("en", { numeric: true })`,
  que pone `art-2` antes que `art-10`). El número del id fija el orden pedagógico sin
  agregar un campo.
- **Regla nueva del validador** (`npm run validate:content`): todo `.json` bajo
  `content/` tiene que estar en `<id>/activity.json` con un id válido. Mensaje:
  `fuera de la convención content/<id>/activity.json (id: minúsculas, números y guiones)`.
  Evita que un archivo pase el gate y nunca se publique. La función es pura y vive
  en `src/content-schema/content-layout.ts`: la usan el validador y la app, y
  `scripts/` no depende de `app/`. Se aplica en el CLI, sin alterar
  `validateContentDir`, para que sus tests de FEAT-001 sigan intactos.
- **Carga en build**: `src/app/_lib/activities.ts` lee de forma síncrona desde
  `path.join(process.cwd(), "content")`, el patrón que la documentación de Next 16.4.6
  usa para leer archivos locales. Valida cada archivo con `validateActivity` y lanza
  un error con archivo y campo si algo falla: es una segunda red, porque el gate ya
  validó antes del build. Un formato sin motor (hoy, todo menos `individual-game`)
  también hace fallar el build con un mensaje claro, en vez de publicar una
  actividad que no se puede jugar.
- **Estático**: `generateStaticParams` + `dynamicParams = false`. Cada actividad es
  HTML generado en `next build` y un id desconocido da el 404 en español. En tiempo
  de ejecución no se lee `content/` ni se llama a ningún servicio: Vercel sirve
  archivos estáticos (ADR-0001).
- **Síncrono a propósito**: `Home` sigue siendo un componente síncrono, y su test
  (`renderToStaticMarkup(<Home />)`) no cambia.

## 3. Rutas y componentes

```text
/                       src/app/page.tsx (servidor)
  listActivities() ──►  h1 "Práctica de inglés" (sin cambios) + h2 "Actividades"
                        + lista: título (enlace), nivel, duración, n.º de preguntas
                        (sin actividades: el texto actual de "se publicarán aquí")

/actividades/[id]       src/app/actividades/[id]/page.tsx (servidor)
  getActivity(id) ───►  "Volver al inicio" · h1 título · nivel, duración, n.º de preguntas
                        · h2 Objetivos · h2 Instrucciones
                        └► <QuizEngine items supportText />   (cliente, "use client")
                              intro ──Empezar──► question ──…──► result ──Repetir──► question 1
```

| Módulo | Servidor o cliente | Responsabilidad |
|---|---|---|
| `src/app/_lib/activities.ts` | Servidor (build) | `listActivities()`, `getActivity(id)`, `formatDuration()` |
| `src/app/_components/ActivityMeta.tsx` | Servidor | Nivel, duración y n.º de preguntas como lista, sin separadores tipográficos que el lector pronuncie; la usan el inicio y la página de actividad |
| `src/app/page.tsx` | Servidor | Lista de actividades |
| `src/app/actividades/[id]/page.tsx` | Servidor | Cabecera común a cualquier motor; elige el motor por `format`; `generateMetadata` con `<título> · Práctica de inglés` |
| `src/engines/quiz/QuizEngine.tsx` | Cliente | Estado (`useReducer` sobre el reductor puro), foco y composición de las vistas |
| `src/engines/quiz/QuestionView.tsx`, `FeedbackPanel.tsx`, `ResultSummary.tsx`, `SupportText.tsx`, `Prompt.tsx` | Sin estado (se renderizan dentro del cliente) | Vistas presentacionales; se prueban con `renderToStaticMarkup` |
| `src/engines/shared/InlineText.tsx` | Sin estado | Muestra los segmentos de `` `…` ``; lo usan el motor y la app |

La cabecera queda en `app/` porque todo motor futuro (audio, video) la necesita
igual. El motor recibe solo `items` y `supportText`: no conoce título, id ni tema.

Por fase del motor:

- **intro**: el texto de apoyo completo (h2 = su `title`) y el botón "Empezar".
- **question**: h2 "Pregunta k de N", `<details>` "Releer el texto: <title>" (si hay
  texto de apoyo), el ítem y el botón "Comprobar"; tras comprobar, el panel de
  retroalimentación y "Siguiente" ("Ver resultado" en el último).
- **result**: h2 "Resultado", "Acertaste X de N", h3 "Para repasar" con cada ítem
  fallado (enunciado, tu respuesta, respuesta correcta, explicación) y el botón
  "Repetir actividad". Si no hubo fallos: "Acertaste todas las preguntas".

## 4. Lógica pura y testeable

### 4.1 Normalización de respuestas escritas (`src/content-schema/answer-normalization.ts`)

Ronda 1 de QA (H3): vive en `content-schema` porque es parte del contrato del
contenido; el esquema la usa para detectar opciones repetidas y el motor la
reexporta desde `src/engines/quiz/answers.ts` para corregir.

`normalizeAnswer(raw)` se aplica a la vez a lo que escribe el alumno y a cada
elemento de `answerKey`. Se acepta si alguna coincide exactamente. Pasos, en orden:

1. `normalize("NFC")`: unifica la representación Unicode (no cambia letras).
2. `‘` (U+2018) y `’` (U+2019) pasan a `'`.
3. Todo tramo de espacios en blanco (`\s`, incluido el espacio duro U+00A0 y el
   tabulador) pasa a un espacio; se recorta inicio y final.
4. Se quita **un** punto final y se vuelve a recortar.
5. Minúsculas (`toLowerCase`).

No se hace: coincidencia aproximada, quitar acentos u otra puntuación, ni quitar
más de un punto. "bigger.." y "bigger!" son incorrectas. Una respuesta que queda
vacía tras normalizar (" . ") cuenta como vacía y no consume el intento.

`evaluate(item, response)` devuelve `true` si la opción elegida tiene `correct`
(opción múltiple) o si la respuesta normalizada está en la clave normalizada (escrito).
`correctAnswerText(item)` devuelve el texto de la opción correcta o `answerKey[0]`.

### 4.2 Estado del flujo (`src/engines/quiz/state.ts`)

```ts
type Response =
  | { type: "multiple-choice"; optionIndex: number }
  | { type: "short-answer"; text: string };          // tal como lo escribió

interface CheckedAnswer { response: Response; correct: boolean }
interface Draft { optionIndex: number | null; text: string }

type QuizState =
  | { phase: "intro" }
  | { phase: "question"; index: number; draft: Draft; emptyError: boolean;
      current: CheckedAnswer | null; answers: CheckedAnswer[] }  // answers: ítems anteriores
  | { phase: "result"; answers: CheckedAnswer[] };               // uno por ítem, en orden

type QuizAction =
  | { type: "start" } | { type: "select"; optionIndex: number } | { type: "input"; text: string }
  | { type: "check" } | { type: "next" } | { type: "restart" };

quizReducer(items, state, action): QuizState    // puro, sin efectos
scoreOf(answers): number
failedOf(items, answers): { index: number; item: Item; answer: CheckedAnswer }[]
```

| Estado | Acción | Resultado |
|---|---|---|
| `intro` | `start` | `question` 0, borrador vacío |
| `question` sin comprobar | `select` / `input` | Actualiza el borrador; borra `emptyError` |
| `question` sin comprobar | `check` con borrador vacío | `emptyError = true`; no consume el intento |
| `question` sin comprobar | `check` con respuesta | `current = { response, correct }` |
| `question` comprobada | `select` / `input` / `check` | Sin cambio: la respuesta no se puede cambiar y el doble envío no cuenta |
| `question` comprobada | `next` | `question` k+1, o `result` si era el último |
| `question` sin comprobar | `next` | Sin cambio |
| cualquiera | `restart` | `question` 0 con todo vacío |

Acciones que no corresponden (`select` en un ítem escrito, índice fuera de rango) no
cambian el estado.

### 4.3 Comportamientos que el spec no fija (decididos aquí)

1. Tras comprobar el último ítem, el botón dice "Ver resultado": el alumno lee primero
   la retroalimentación de ese ítem. Es mi lectura del Caso 6 ("cuando comprueba el
   último ítem, ve aciertos sobre total"): el resultado queda a un paso, sin ocultar
   la última explicación.
2. Comprobar sin responder muestra "Elige una opción" o "Escribe tu respuesta" y no
   consume el intento.
3. "Repetir actividad" vuelve a la pregunta 1, no a la pantalla inicial; el texto de
   apoyo sigue disponible en "Releer el texto".
4. Al fallar una opción múltiple se muestran las dos explicaciones (§1.5).
5. Las opciones no se barajan (§1.5).

## 5. Accesibilidad

**Foco y anuncio (Casos 5 y 7).** El foco se mueve solo tras una acción del
alumno, nunca al cargar la página.

| Acción | Foco va a | Qué oye el lector de pantalla |
|---|---|---|
| Empezar | h2 "Pregunta 1 de N" (`tabIndex={-1}`) | "Pregunta 1 de N, encabezado" |
| Comprobar sin respuesta | Escrito: el campo, con `aria-invalid` y el mensaje en `aria-describedby`. Opción múltiple: el primer radio; el grupo (`<fieldset role="radiogroup">`) lleva `aria-invalid` y cada radio, el mensaje en `aria-describedby` (ver nota) | La etiqueta y el mensaje |
| Comprobar con respuesta | Encabezado del panel: "Correcto" o "Incorrecto" (`tabIndex={-1}`) | El resultado, sin buscarlo; con flecha abajo, la respuesta correcta y la explicación |
| Siguiente | h2 "Pregunta k de N" | El número de pregunta |
| Ver resultado | h2 "Resultado" | "Resultado"; luego "Acertaste X de N" |
| Repetir actividad | h2 "Pregunta 1 de N" | El número de pregunta |

Mover el foco al resultado, en vez de a "Siguiente", tiene una ventaja más: un
doble Enter sobre "Comprobar" no se salta la retroalimentación, porque el segundo
Enter cae en un encabezado y no en un botón.

**Nota de la ronda 1 de QA (H4), corrige una afirmación de este diseño.** La versión
anterior de la tabla pedía `aria-invalid` en el primer radio. ARIA 1.2 no admite
`aria-invalid` en el rol `radio` (sí en `radiogroup`); la regla
`jsx-a11y/role-supports-aria-props` del gate lo rechaza (verificado con aria-query
5.3.2). Por eso el estado inválido va en el grupo, que pasa a `role="radiogroup"` con
`aria-labelledby` hacia su leyenda, y el mensaje se vincula a cada radio: el foco va al
primero, y quien entra con Mayús+Tab cae en el último. El grupo no repite el mensaje
en `aria-describedby`, para que no se lea dos veces.

**Respuesta bloqueada tras comprobar.** Opción múltiple: `<fieldset disabled>`.
Escrito: `readOnly`, que sigue siendo legible y enfocable. Las etiquetas suman
"(tu respuesta)" y "(respuesta correcta)" en texto, no solo color.

**Controles nativos (Caso 7).** `<form noValidate>` (sin globos de validación del
navegador, que salen en su idioma), `<fieldset>` + `<legend>` con el enunciado,
`<input type="radio">` con `<label>`, `<input type="text">` con `<label>` "Tu
respuesta" y el enunciado en `aria-describedby`, y `<button type="submit">`. Con
teclado: Tab y Mayús+Tab, flechas dentro del grupo de radios, Espacio para elegir,
Enter para comprobar (también desde el campo) y Enter o Espacio en `<summary>`. Sin
`tabIndex` positivos. El foco visible ya existe (`:focus-visible` global de 3 px); el
CSS del motor no lo quita.

**Inglés marcado (spec, "Necesidad funcional del motor" → "Accesibilidad"; no es un
caso numerado).** Enunciado, opciones, pista,
"Respuesta correcta", "Tu respuesta" y el texto de apoyo en inglés van con
`lang="en" translate="no"`; los fragmentos `` `…` `` de los textos en español, con
`<i lang="en" translate="no">`. El hueco se muestra como una línea, oculta para
el lector, seguida de un texto visualmente oculto "(espacio en blanco)" con `lang="es"`.

**360 px y teclado del móvil (Caso 8).** Flujo normal del documento: sin
`position: fixed`, sin `100vh`, sin anchos fijos; `overflow-wrap: anywhere` en
textos largos; opciones y botones con un área táctil de al menos 44 px de alto;
campo con `font-size` de al menos 16 px (evita el zoom de iOS al enfocar) y
`spellCheck={false}`, `autoCorrect="off"`, `autoCapitalize="none"`,
`autoComplete="off"`: el corrector del móvil delataría o corregiría la ortografía
que evalúa O3. Contraste de al menos 4.5:1 en texto y 3:1 en bordes e indicadores.

**Releer sin perder respuestas (Caso 8).** El texto de apoyo vive en un `<details>`
fuera del bloque del ítem; queda montado entre preguntas y conserva si está abierto
o cerrado. El estado del cuestionario está en el reductor, así que abrir, cerrar o
desplazarse no lo toca.

## 6. Plan de pruebas

| Caso | Qué se prueba | Dónde | Tipo |
|---|---|---|---|
| 1 | El gate termina en 0 con las dos actividades; nivel A2 y formato `individual-game` | `npm run gate`; QA: `jq '{level, format, objectives: (.objectives\|length), audience}' content/*/activity.json` | Gate + QA |
| 2 | Cero y dos correctas rechazadas; 1 y 5 opciones rechazadas; 2 y 4 aceptadas; `answerKey` en opción múltiple rechazado; opción repetida rechazada | `src/content-schema/activity.test.ts` | Automático. Distractor correcto en otra variante: 07-review |
| 3 | `feedback` ausente o vacío, en opción y en ítem escrito, rechazado | `src/content-schema/activity.test.ts` | Automático; que explique el porqué: 07-review |
| 4 | "Bigger", "  bigger ", "bigger." aceptadas; "biger", "more bigger", "more big" rechazadas; "it’s" = "it's"; bordes: espacio duro y tabulador aceptados ("the biggest ." también), "bigger.." y "bigger!" rechazadas, " . " cuenta como vacía; `correctAnswerText` = `answerKey[0]` | `src/engines/quiz/answers.test.ts` | Automático |
| 5 | Tras comprobar, `select`, `input` y `check` no cambian nada; el panel muestra "Correcto"/"Incorrecto" en texto, la explicación y, si falló, la respuesta correcta | `src/engines/quiz/state.test.ts`, `src/engines/quiz/QuizEngine.test.tsx` | Automático (lógica y marcado). Anuncio y foco: QA con un lector de pantalla real |
| 6 | Recorrido completo: aciertos/total y fallados en orden; `restart` deja todo vacío en la pregunta 1; `ResultSummary` muestra "Acertaste X de N", cada fallado con su explicación y "Repetir actividad" | `state.test.ts`, `QuizEngine.test.tsx` | Automático; clic real: QA |
| 7 | Controles nativos (`fieldset`/`legend`, radios con `label`, `button type="submit"`), sin `tabIndex` positivo | `QuizEngine.test.tsx` | Estructura automática; recorrido completo con teclado: QA |
| 8 | `<details>` con el texto de apoyo en la fase de pregunta, fuera del bloque del ítem | `QuizEngine.test.tsx` | Automático; 360 px, releer sin perder respuestas y teclado del móvil: QA |
| Accesibilidad (spec, sin número) | `lang="en"` en enunciado, opciones, pista y texto de apoyo en inglés; `<i lang="en">` en los fragmentos marcados; parser y balance de comillas invertidas | `QuizEngine.test.tsx`, `src/content-schema/inline-text.test.ts` | Automático; pronunciación real: QA con lector de pantalla |
| 9 | El inicio lista cada actividad de `content/` con título, nivel, duración y enlace `/actividades/<id>`; `generateStaticParams` devuelve los mismos ids; cada página muestra su h1; orden natural; id desconocido da `notFound` | `src/app/page.test.tsx` (`describe` nuevo), `src/app/_lib/activities.test.ts` (directorios temporales con datos sintéticos), `src/app/actividades/[id]/page.test.tsx` | Automático; que sean "las dos": QA con el contenido real |
| 10 | Ítem con objetivo no declarado y objetivo sin ítems, rechazados | `activity.test.ts` | Automático; mínimos por objetivo y progresión: 07-review (QA puede contar con `jq`) |
| 11 | Inglés americano, nivel A2, clave de `far` | — | 07-review |
| 12 | Contenido original y repo limpio | — | QA |
| 13 | Sin IA ni red al comprobar | `check:deps`, `check:anthropic`, `check:anthropic:build` en el gate; QA con el panel de red | Gate + QA |
| 14 | Regresión cero | Gate; diff de los tests de FEAT-001 (§1.7) | Gate + QA |

Tests de apoyo: `src/content-schema/content-layout.test.ts` (patrón de id y ruta),
`scripts/validate-content.test.ts` (casos nuevos de la regla de ubicación) y
`formatDuration` ("9 a 11 minutos", "10 minutos", "1 minuto").

## 7. Dependencias

Ninguna nueva; `scripts/approved-dependencies.json` no cambia. Los CSS Modules
vienen con Next, y Vitest 5.1.1 los resuelve en tests sin configuración (devuelve
un Proxy con nombres de clase estables; visto en su código fuente).

ADR-0002 anticipaba Playwright "hasta el primer motor (previsto en FEAT-002)". Es
una previsión, no un mandato; la decisión es de Jonattan:

| Opción | Qué automatiza | Costo |
|---|---|---|
| **A. Sin dependencias nuevas (recomendada)**: lógica pura + marcado con `react-dom/server` en Vitest; QA a mano para los Casos 5, 7 y 8, que el spec ya asigna a `05-qa-report` | Casos 2, 3, 4, 6, 9 y 10, y la estructura accesible (lang, controles nativos) | Ninguno; el gate dura lo mismo |
| B. + Testing Library y jsdom (3 dependencias de desarrollo) | Además: clics y teclas simulados, foco tras Comprobar y Siguiente, campo bloqueado | 3 altas en la lista blanca; jsdom no calcula diseño, así que 360 px sigue siendo manual |
| C. + Playwright (1 dependencia de desarrollo + navegadores) | Además: 360 px real, teclado real y red (Caso 13) | Descarga de navegadores en local y en CI; gate más lento |

Recomiendo A: cubre todo lo que el spec pide como "test", y B o C se justifican
cuando QA encuentre regresiones de foco o lleguen más motores.

## Dónde vive el cambio

| Dominio | Módulo/archivo | Naturaleza del cambio |
|---|---|---|
| `content-schema/` | `activity.ts` | Extiende: ítems discriminados, objetivos con id, `estimatedMinutes`, `supportText`, cruces entre objetivos e ítems |
| `content-schema/` | `inline-text.ts` (nuevo) | Sintaxis del contenido: hueco `___` y marcado `` `…` ``. Parser puro que comparten esquema y motor |
| `content-schema/` | `content-layout.ts` (nuevo) | Convención `content/<id>/activity.json` y patrón de id. Puro, sin `fs` |
| `content-schema/` | `activity.test.ts` (entradas adaptadas + casos nuevos), `inline-text.test.ts`, `content-layout.test.ts` | Tests |
| `engines/` | `quiz/answers.ts`, `quiz/state.ts` (+ tests) | Lógica pura |
| `engines/` | `quiz/QuizEngine.tsx` (`"use client"`), vistas, `quiz.module.css` (+ `QuizEngine.test.tsx`) | Interfaz del motor |
| `engines/` | `shared/InlineText.tsx` | Muestra el marcado de idioma |
| `app/` | `_lib/activities.ts` (+ test), `_components/ActivityMeta.tsx` | Carga en build y metadatos visibles |
| `app/` | `page.tsx` (+ `describe` nuevo en el test) | Lista de actividades |
| `app/` | `actividades/[id]/page.tsx` (+ test) | Ruta estática por actividad |
| `scripts/` | `validate-content.ts` (+ tests nuevos), `__fixtures__/content/**` | Regla de ubicación; fixtures con la forma nueva |
| `content/` | `art-1-museum-or-murals/activity.json`, `art-2-comparatives-superlatives/activity.json` | Los produce `learning-designer` |
| `docs/` | `ARCHITECTURE.md`, `docs/features/TEMPLATE/01-spec.md`, ADR-0004 (`EXECUTION-PLAN.md` y `claude-progress.md` los lleva el coordinador) | Ver "Cambios en documentos al implementar" |

Direcciones de dependencia (`ARCHITECTURE.md`): `content-schema` solo usa Zod;
`engines` usa `content-schema`; `app` usa `engines` y `content-schema`; `scripts` usa
`content-schema`. Los módulos de `content-schema` siguen con importaciones relativas
`.ts`, sin `@/`, porque Node los ejecuta desde `scripts/`. Ningún motor tiene un
`if` sobre un id de actividad.

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Clave de opción múltiple en `answerKey` (texto o id de la opción) | Dos fuentes de verdad, más indirección y un error de tipeo posible; `correct: true` queda junto al texto y su explicación |
| Ítems sin `type` (la forma de FEAT-001 como tercer tipo) | El motor no sabría cómo mostrarlos |
| `objectives: string[]` con prefijo "O1:" en el texto | Ids implícitos sacados de la prosa |
| Markdown, MDX o HTML en los textos | MDX mezcla lógica con datos (ADR-0002 lo descarta) y el HTML exige sanear; solo hace falta marcar el idioma |
| `lang` por ítem u opción | El spec fija los enunciados en inglés; se agrega cuando un tema lo pida |
| Registro de actividades en código (imports estáticos) | Agregar una actividad obligaría a tocar código |
| JSON en `public/` y `fetch` en el cliente | Una solicitud de red más y la clave igual de visible; el HTML estático es más simple |
| Corrección en el servidor (Server Action) | Una función por cada "Comprobar" y más latencia; sin puntajes registrados no hay nada que proteger. Se reevalúa con D1 y D4 |
| Coincidencia aproximada | El spec la prohíbe: la ortografía es parte de O3 |
| Barajar las opciones | El orden es una decisión del contenido; los tests quedan deterministas |
| Campo `order` para el inicio | Otro campo que mantener; el número del id basta |
| Guardar el avance en `localStorage` | El spec acepta que recargar reinicie (D4) |

## Riesgos

- **Contenido producido en paralelo con un contrato todavía en revisión** → este
  contrato y su ejemplo están validados con un prototipo. Si la revisión de Jonattan
  lo cambia, se avisa a `learning-designer` antes de que siga, y `validate:content`
  dirá archivo y campo.
- **La clave viaja al navegador** (la corrección es local): un alumno puede verla con
  las herramientas del navegador. Se acepta mientras no se registren puntajes; R10
  (ranking) obliga a revisarlo junto con D1 y D4.
- **Renombrar una carpeta cambia la URL y el orden** → no importa antes del
  despliegue; después rompería enlaces. Los ids quedan estables desde el primer merge.
- **Cada lector de pantalla anuncia el foco a su manera** → QA prueba con al menos
  uno real. Plan B, si falla: una región `role="status"` permanente con el resultado.
- **El teclado del móvil tapa el campo** → flujo normal sin elementos fijos. Si QA lo
  reproduce: `viewport.interactiveWidget = "resizes-content"`.
- **La migración de fixtures debilita tests sin querer** → solo cambian entradas,
  nunca aserciones (§1.7); QA revisa el diff de los tests.
- **`dynamicParams` no existe con Cache Components** (documentación incluida en Next
  16.4.6) → si algún día se activa, migrar a la variante documentada.
- **Build sin actividades**: sin Cache Components, `generateStaticParams` puede
  devolver una lista vacía (misma documentación). **Verificado en la
  implementación (2026-11-29)**: `npm run gate` termina en 0 en una copia del árbol
  sin `content/` (0 archivos de contenido; `/actividades/[id]` sin páginas).
- **Rastreo de Turbopack** (hallado en la implementación): con la carpeta de
  contenido recibida por parámetro, `next build` advertía "Dynamic filesystem access
  causes tracing of the whole project" (4 advertencias), es decir, todo el proyecto
  quedaba como dependencia del servidor. → El cargador escribe siempre
  `path.join(process.cwd(), "content", …)` y los tests cambian `process.cwd()`.
  Resultado: 0 advertencias y 0 archivos del proyecto rastreados fuera de `.next` y
  `node_modules` en `page.js.nft.json`.

## ADR propuesto (aceptado como ADR-0004 el 2026-11-28)

**ADR-0004 — Contrato de ítems evaluables y marcado de idioma del contenido.** Fija lo
que todo motor y todo contenido futuro deben respetar:

1. Todo ítem es una variante tipada (`type`) con una clave que se verifica sin IA:
   opción múltiple con exactamente una correcta; respuesta escrita con una lista
   cerrada comparada después de normalizar.
2. El idioma de cada texto lo fija su campo; el inglés dentro de un texto en español
   va entre comillas invertidas.
3. Los objetivos llevan id `O<n>` y el esquema exige la cobertura en los dos sentidos.
4. Cada actividad vive en `content/<id>/activity.json` y se publica en `/actividades/<id>`.

Los bloques no evaluados de R7 (aceptados por Jonattan para una feature futura)
extenderían el punto 1 con un ADR nuevo.

## Cambios en documentos al implementar

- `ARCHITECTURE.md`: dominios (`engines/quiz`, `engines/shared`, `app/_lib`), id =
  carpeta = URL, regla de ubicación en "Verificación" y la línea de Playwright según
  la opción que eligió Jonattan (A: sigue diferido).
- `docs/features/TEMPLATE/01-spec.md`: objetivos con id `O1`, `O2`… (el esquema lo exige).
- `EXECUTION-PLAN.md` y `claude-progress.md`: estado de FEAT-002 con evidencia (los actualiza el coordinador, no `software-engineer`).
- ADR-0004 (escrito: aceptado por Jonattan el 2026-11-28).

## Verificación hecha para este diseño

Prototipo desechable fuera del repo (scratchpad de la sesión, no versionado), con el
Zod 4.6.7 instalado en el proyecto:

- `node run.ts` sobre el esquema de §1.1: el ejemplo de §1.6 da `VÁLIDO`. Rechazos
  con su ruta: cero correctas y dos correctas → `items.0.options`; 1 y 5 opciones →
  `items.0.options`; `answerKey` en opción múltiple → `unrecognized_keys`; ítem sin
  `type` o con `type` desconocido → `items.1.type`; ítem escrito sin hueco →
  `items.1.prompt`; objetivo no declarado y objetivo sin ítems → `items.1.objective`
  y `objectives.1.id`; comilla invertida sin cerrar o en texto en inglés → el campo;
  `min > max` → `estimatedMinutes.max`.
- La entrada del test "vacíos" de FEAT-001 da exactamente `title`, `objectives.0` e
  `items.0.answerKey.0`: el cruce de objetivos no agrega ruido.
- `node run2.ts`: con `objectives: []` el cruce **sí** corría y agregaba
  `items.N.objective`, lo que habría roto la aserción exacta de `validate-content.test.ts`.
  Con la guarda "solo si hay objetivos e ítems", da solo `objectives`. La guarda es
  parte del diseño (§1.3).
- `activitySchema.options.map(o => o.shape.format.value)` sigue dando los cuatro
  formatos después de `superRefine`: el test de FEAT-001 "cubre exactamente los cuatro
  formatos" no cambia.
- `node norm.ts`: los 14 casos de §4.1 (los del Caso 4 y los bordes) dan el resultado esperado.
- Documentación de Next 16.4.6 en `node_modules/next/dist/docs/`: `dynamicParams = false`
  devuelve 404 para ids no generados; una lista vacía en `generateStaticParams` es
  válida sin Cache Components; `join(process.cwd(), …)` + `fs` es el patrón
  documentado; `PageProps<'/ruta/[param]'>` tipa `params` como promesa.

No verificado todavía (se verifica al implementar): el build real con lectura síncrona
de `content/`, el build con `content/` vacío y el comportamiento del foco con
lectores de pantalla reales (QA).
