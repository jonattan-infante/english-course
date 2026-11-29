# FEAT-003 — Diseño

> Solo si hay código nuevo (motor de juego o plataforma). Cómo, y por qué así.
> Decisión que restringe el futuro → ADR numerado en `docs/adr/` y enlazado aquí.

## Decisión

<1-3 frases.>

## ¿Se puede reutilizar un motor existente?

<Sí: cuál y por qué no basta | No: qué tiene de distinto esta actividad.>

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|

## Dónde vive el cambio

| Dominio | Módulo/archivo | Naturaleza del cambio |
|---|---|---|

Verificar contra `ARCHITECTURE.md`: dirección de dependencias y límites duros.

## Riesgos

- <riesgo> → <mitigación o guardrail mecánico>

## F1 y D2: estructura (`software-engineer`, 2026-11-29)

> Parte estructural de FEAT-003, sobre `01-spec.md` aprobado (D2 y D3 = sí). Colores,
> tipografía, tokens y CSS de la identidad quedan para `ui-designer`, sobre este marcado.

### F1: cabecera compacta tras «Empezar»

**Decisión.** La página arma dos nodos con el mismo marcado de antes y se los pasa al
motor como `ReactNode`. `header` lleva «Volver al inicio» y el `h1`; `intro` lleva
metadatos, «Objetivos» e «Instrucciones». La vista del motor pinta `header` en todas las
fases e `intro` solo en la fase inicial, dentro de un contenedor que expone la fase:

```text
<main>
  <div class=activity data-phase="intro|question|result">   (QuizView, en el cliente)
    <div class=header>  <p><a>Volver al inicio</a></p> <h1>…</h1>   (siempre)
    <div class=intro>   <ul class=activity-meta>… <h2>Objetivos</h2>… <h2>Instrucciones</h2>…   (solo en intro)
    <section …>         texto de apoyo + Empezar | pregunta | resultado   (como en FEAT-002)
```

| Alternativa | Por qué no |
|---|---|
| Ocultar la cabecera con `:has()` desde el CSS | La descarta el spec: sacaría contenido del árbol de accesibilidad desde la hoja de estilos y ataría la página al marcado interno del motor |
| Dejar la cabecera en `page.tsx` y pasar al motor solo `intro` | Funciona, pero compactar el `h1` durante el juego obligaría a `ui-designer` a usar `main:has([data-phase]) h1` |
| **Pasar `header` e `intro` al motor (elegida)** | El motor sigue sin importar nada de `app/` (recibe nodos ya armados). `ui-designer` compacta con `.activity[data-phase="question"] .header h1`, dentro del CSS Module del motor |

**Restricciones del spec y cómo se cumplen.**

| Restricción | Cumplimiento | Evidencia |
|---|---|---|
| El motor no depende de `app/` | `QuizEngine` y `QuizView` reciben `header?: ReactNode` e `intro?: ReactNode` | `grep` de `_lib`, `_components` y `app` en `src/engines/`: vacío |
| Un solo `h1` en cada fase | El `h1` vive solo en `header`, que se pinta una vez | Tests de F1 (abajo) y medición: `h1Count: 1` antes y después de «Empezar» |
| El foco no cambia | `QuizEngine` conserva las mismas referencias y el mismo efecto | Medición: tras «Empezar», foco en `H2: Pregunta 1 de 16` |
| Nada fijo en pantalla | Sin `position: fixed` ni `sticky` | `grep` en `src/`: vacío |
| `state.ts` no cambia | — | `git diff e70c564 -- src/engines/quiz/state.ts`: vacío |
| Aserciones de la fase inicial de la página sin cambios | Mismo marcado y mismo orden; el servidor pinta la fase inicial | Los 6 tests previos de `src/app/actividades/[id]/page.test.tsx` pasan sin tocarlos |

**Ganchos para `ui-designer`** (CSS Module del motor, `quiz.module.css`):

- `.activity` con `data-phase` (`intro`, `question`, `result`).
- `.header` y `.intro`.

Solo llevan `min-width: 0`, que no cambia nada visible pero garantiza que el módulo
exporte la clase.

### D2: rótulos de estado sin paréntesis

Una opción comprobada lleva sus rótulos dentro del `<label>`, en un contenedor que
empieza con un espacio:

```html
<label …><input …><span><span lang="en" translate="no">than</span><span class="badges"> <span class="badge" data-badge="chosen">Tu respuesta</span></span></span></label>
```

- La elegida lleva «Tu respuesta» (`data-badge="chosen"`); la correcta, «Correcta»
  (`data-badge="correct"`); si coinciden, los dos.
- **El espacio inicial** hace que el nombre accesible del radio sea «than Tu respuesta»
  y no «thanTu respuesta», sin depender del CSS.
- **El contenedor con clase** conserva la aserción `QuizView.test.tsx:168`
  (`"Fixture wrong</span><span class="`), como pide el spec.
- **`data-badge`** permite que el ícono ✗/✓ y el color se agreguen por CSS. El ícono va
  en un pseudo-elemento con texto alternativo vacío (`content: … / ""`), para no cambiar
  el nombre accesible.
- **Estilos mínimos:** `.badges { font-weight: 600 }` (el mismo que tenía `.mark`) y
  `.badge { white-space: nowrap }`, para que un rótulo no se parta en dos líneas a 360 px.

### Tests

| Qué | Dónde |
|---|---|
| F1: fase inicial con cabecera y bloque inicial, en ese orden y con un solo `h1` | `src/engines/quiz/QuizView.test.tsx`, «FEAT-003 F1» |
| F1: en pregunta, pregunta comprobada, pregunta escrita y resultado queda solo la cabecera, con un `h1`, sin metadatos, objetivos ni instrucciones | Ídem (4 casos) |
| F1: el encabezado que recibe el foco no cambia (`<h2 id tabindex="-1">`, sin clase) | Ídem |
| F1: sin `header` ni `intro` no hay envoltorios vacíos | Ídem |
| F1 con las props reales de la página: tras «Empezar» y en el resultado, un `h1` y «Volver al inicio», sin metadatos, objetivos ni instrucciones | `src/app/actividades/[id]/page.test.tsx`, «tras Empezar, la página deja solo la cabecera compacta (F1)» |
| D2: «Tu respuesta» y «Correcta» en su `label`, con el nombre accesible separado; las dos en la elegida si acierta; ninguna etiqueta con «(»; sin rótulos antes de comprobar | `QuizView.test.tsx`, «FEAT-003 D2» (4 tests) |
| D2: las dos aserciones aceptadas por Jonattan (`:169-170`) | `QuizView.test.tsx`, «la respuesta comprobada queda bloqueada…» |

### Medición a 360x740 (Firefox 160 headless, WebDriver BiDi, `next start` del build)

| Medida | Antes de «Empezar» | Después de «Empezar» | Línea base del spec |
|---|---|---|---|
| Alto del documento | 1814 px | 740 px | 1814 px |
| «Objetivos» / «Empezar» | 279 / 1741 px | no se muestran | 279 / 1741 px |
| «Pregunta 1 de 16», desde el borde superior del documento | — | **217 px** (Caso 4: ≤ 260) | 985 px |
| Enunciado (`legend`) | — | **364 px** | 1132 px |
| Foco | `BODY` | `H2: Pregunta 1 de 16` | — |
| `h1` / «Volver al inicio» | 1 / sí | 1 / sí | — |
| Scroll horizontal (`scrollWidth`) | 348 | 360 | — |

La pantalla inicial queda idéntica a la línea base del spec (1814 / 279 / 1741 px). Las
posiciones de después se midieron con el CSS actual: los estilos de `ui-designer` tienen
que mantener «Pregunta 1 de 16» a 260 px o menos.

### Riesgos

- **La Fase B quita un gancho o fija la cabecera** → los tests de F1 fijan el contenedor
  con `data-phase` y el orden de la cabecera; el spec prohíbe `fixed` y `sticky` (M2).
- **Un ícono por CSS cambia el nombre accesible del radio** → usar `content: url(…) / ""`
  o una máscara en un pseudo-elemento sin texto; lo confirma M1 (Caso 11, punto a).
