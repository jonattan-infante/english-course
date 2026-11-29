# Estándar de diseño visual

Lo aplica `ui-designer` al producir interfaz. `qa-engineer` verifica los requisitos
no negociables (son mecánicos). La dirección visual y el resultado los aprueba
Jonattan: el gusto del producto es suyo, no de un agente.

Origen: FEAT-002 salió funcional y accesible pero visualmente genérica ("está muy
feo", Jonattan, 2026-11-29). Nadie era dueño de la estética y ningún criterio la
evaluaba.

## Principios

1. **Juego para adultos.** Practicar debe sentirse como un juego cuidado: progreso
   visible, respuesta inmediata y satisfactoria, recompensas sobrias. Nada infantil.
2. **El inglés es el protagonista.** Enunciados, opciones y lecturas en inglés tienen
   la mayor jerarquía visual; las instrucciones acompañan, no compiten.
3. **Claridad antes que decoración.** Un adulto entiende qué hacer en cada pantalla
   sin leer un párrafo. La pantalla inicial de una actividad no es un muro de texto.
4. **Una sola identidad.** Todas las pantallas y motores usan los mismos tokens y
   componentes. Un motor nuevo no inventa estilos propios.

## Requisitos no negociables (los verifica `qa-engineer`)

| # | Requisito | Cómo se verifica |
|---|---|---|
| V1 | Contraste WCAG AA: 4.5:1 en texto normal, 3:1 en texto grande y en bordes o íconos que transmiten estado | Medición de cada par de colores usado, en todos los estados |
| V2 | El significado nunca depende solo del color: correcto, incorrecto, elegido y deshabilitado llevan también texto o ícono | Inspección de cada estado |
| V3 | Foco visible en todo control, con contraste 3:1 contra el fondo | Recorrido con teclado |
| V4 | Objetivos táctiles de al menos 44 x 44 px en controles principales (opciones, botones) | Medición a 360 px |
| V5 | 360 px sin scroll horizontal; texto de cuerpo de al menos 16 px | Navegador a 360 px |
| V6 | Animaciones desactivadas o reducidas con `prefers-reduced-motion: reduce` | Emulación de la preferencia |
| V7 | Ninguna solicitud a terceros en tiempo de ejecución (fuentes con `next/font`, sin CDN) | Panel de red |
| V8 | Imágenes originales o con licencia libre citada; nunca obras protegidas | Revisión de cada recurso |

## Severidades

| Severidad | Definición |
|---|---|
| Bloqueante | Incumple V1-V8 o impide completar una actividad |
| Mayor | Se aparta de la identidad vigente o confunde la jerarquía (el alumno no sabe qué hacer) |
| Menor | Pulido: espaciados, alineaciones, consistencia de detalle |

## Identidad vigente: «Mosaico»

Elegida por Jonattan el 2026-11-29 (FEAT-003, dirección C). Es un mosaico que se
completa: color plano, bordes de tinta y sombras sólidas desplazadas. Cada pregunta es
una tesela y el resultado es un mural. Maqueta de referencia:
`docs/features/FEAT-003-identidad-visual/maquetas/direccion-c-mosaico.html`.

Adaptada a la interfaz en inglés en FEAT-004, Entrega 1 (ADR-0008 y ADR-0010): la ficha
amarilla marca la forma que se estudia y no el cambio de idioma, y la cita en español
tiene estilo propio. La maqueta conserva los textos en español de FEAT-003; los nombres
de esta sección son los de la app en inglés.

### Dónde vive

| Qué | Archivo |
|---|---|
| Tokens (color, tipografía, espaciado, forma, íconos) | `src/app/globals.css`, bloque `:root`. Es el **único** lugar con colores literales |
| Marcas dentro de un texto (forma mencionada, cita en español) | `src/app/globals.css`, selectores `i[lang="en"]` e `i[lang="es"]`: el componente `InlineText` no lleva clases |
| Familias tipográficas | `src/app/layout.tsx` (`next/font/google`, clase en `<body>`) |
| Componentes comunes (tarjeta, botón, sufijo) | `src/engines/shared/ui.module.css`. Lo usan la app y los motores |
| Pantallas | `src/app/page.module.css` (inicio), `src/app/actividades/[id]/page.module.css` (bloques iniciales), `src/app/not-found.module.css` |
| Motor de cuestionario | `src/engines/quiz/quiz.module.css`; teselas en `src/engines/quiz/Progress.tsx` |
| Mosaico decorativo | `src/app/_components/Mosaic.tsx` (SVG propio y determinista, `aria-hidden`) |

### Color

| Token | Valor | Uso |
|---|---|---|
| `--color-bg` | `#fbf8f3` | Fondo de página (lienzo) |
| `--color-surface` | `#ffffff` | Tarjetas, opciones, campo, fichas |
| `--color-ink` | `#151515` | Texto principal |
| `--color-line` | `#151515` | Bordes de 2 px |
| `--color-muted` | `#4d4d4d` | Texto secundario, opción atenuada, cita en español |
| `--color-primary` | `#2340d9` | Botón principal, opción elegida, tesela actual, viñetas |
| `--color-on-primary` | `#ffffff` | Texto e íconos sobre cobalto, verde o rojo |
| `--color-link` | `#1f38c4` | Enlaces |
| `--color-focus` | `#2340d9` | Anillo de foco (3 px) |
| `--color-ok` / `--color-ok-tint` | `#0f6e52` / `#dcf2e8` | Correcto: tesela, rótulo, borde / relleno de opción, campo y panel |
| `--color-bad` / `--color-bad-tint` | `#b32e18` / `#fce4de` | Incorrecto y aviso de vacío: tesela, rótulo, borde / relleno |
| `--color-en-bg` | `#ffe69e` | Ficha de la forma mencionada (la palabra que se estudia). El nombre viene de FEAT-003 y se conserva: la ficha sigue marcando `i[lang="en"]` |
| `--color-tomato`, `--color-sun`, `--color-teal`, `--color-pink` | `#f0552f`, `#ffc93c`, `#14a38b`, `#f7a1c4` | Solo teselas decorativas y números del repaso |

**Contrastes medidos** (fórmula WCAG 2.x por script sobre estos tokens; la tabla
completa, con 29 pares, está en el `02-design.md` de FEAT-003). Los pares más bajos son:

- Texto: 5.21:1 (`--color-bad` sobre `--color-bad-tint`, aviso de vacío), 5.26:1 (tinta
  sobre tomate), 6.23:1 (blanco sobre verde, rótulo «Correct answer») y 6.32:1 (blanco sobre
  rojo).
- Texto principal: 17.24:1 sobre el fondo y 18.26:1 sobre blanco.
- No textual: bordes de tinta, 17.24:1; foco, entre 6.16 y 7.48:1 según el fondo; teselas
  verde y roja, 5.88 y 5.97:1.

**Pares de las marcas (FEAT-004, Entrega 1).** Calculados con la misma fórmula sobre los
tokens y comprobados en el DOM (color calculado de cada `i[lang]` contra su primer fondo
opaco, en 11 pantallas de art-1, art-2, inicio y 404, a 360 px y a 1280 px):

| Par | Razón | Uso |
|---|---|---|
| ink / en-bg | 14.84 | Forma mencionada, en cualquier texto (también en las instrucciones atenuadas) |
| muted / bad-tint | 6.96 | Cita en español en el panel «Incorrect» |
| muted / ok-tint | 7.21 | Cita en español en el panel «Correct» |
| muted / surface | 8.45 | Cita en español en el repaso del resultado y en el resumen |
| muted / bg | 7.98 | Cita en español sobre el lienzo (hoy no ocurre) |

El par muted / en-bg (6.87) ya no se usa: la forma va siempre en tinta. La ficha contra su
fondo mide entre 1.01 y 1.23:1 (amarillo sobre blanco, verde o rojo claro). No es un borde
de estado (V1): la forma la distinguen también la negrita y, en alto contraste, un borde
del sistema (V2).

**Reglas de uso del color:**

1. El texto va siempre sobre `bg`, `surface`, un tinte (`ok-tint`, `bad-tint`, `en-bg`) o
   un color sólido medido (cobalto, verde, rojo con texto blanco). Sobre `en-bg`, solo
   tinta.
2. Tomate, sol, turquesa y rosa son solo para teselas. Sobre ellas solo puede ir texto en
   tinta.
3. Un color nuevo entra como token, con su par medido en la tabla. Ningún CSS Module
   escribe colores literales (Caso 1 de FEAT-003: `grep` de hexadecimales en `src/**/*.css`).
4. Verde y rojo nunca van solos: siempre acompañan un texto o un ícono (V2).

### Tipografía

| Rol | Familia | Tamaño (token) |
|---|---|---|
| Títulos, botones y **todo el inglés de juego** (enunciados, opciones, respuestas, campo) | Bricolage Grotesque 700/800 (`--font-display`) | Enunciado 26 px (`--text-prompt`; 28 px desde 30 rem), opción y campo 22 px (`--text-option`), h1 de la actividad 33 px (`--text-h1`), h1 del inicio 46 px (`--text-hero`) |
| Interfaz y explicaciones (en inglés: instrucciones, objetivos, retroalimentación y resumen) | Figtree 400/600/700 (`--font-body`) | 17 px (`--text-body`); metadatos y rótulos, 16 px (`--text-sm`), nunca menos |
| Lectura (texto de apoyo `reading`, con `lang="en" translate="no"`) | Figtree | 18 px |
| Forma mencionada y cita en español | Figtree, al tamaño del texto que las contiene | Ver «Marcas dentro de un texto» |

### Marcas dentro de un texto

Con la app en inglés, la prosa de interfaz y de explicación tiene tres niveles: la forma
que se estudia manda, la prosa acompaña y el español es apoyo. Se distinguen por peso,
estilo y signos, no solo por color (V2).

| Marca | Marcado (ADR-0010) | Estilo | Alto contraste (`forced-colors`) | Dónde aparece |
|---|---|---|---|---|
| Forma mencionada: la palabra que se estudia, también una forma incorrecta citada («not `more bigger`») | `` `than` `` → `<i lang="en" translate="no">` | Ficha amarilla (`--color-en-bg`), Figtree 700, siempre en tinta, sin cursiva. Relleno lateral de 2 px y radio de 4 px; si se parte en dos líneas, cada trozo conserva su ficha | El sistema quita el amarillo; la ficha recupera su caja con un borde de 1 px en `CanvasText` y sigue en negrita | Instrucciones, objetivos, títulos, retroalimentación y resumen |
| Cita en español | `«más grande que»` → `<i lang="es" translate="no">` | Cursiva de peso 400 en `--color-muted`, entre comillas angulares que dibuja el CSS (`::before` y `::after`, con texto alternativo vacío: el lector de pantalla no las anuncia). Sin ficha: no compite con el inglés | Cursiva y comillas en `CanvasText` | Solo en explicaciones: retroalimentación (tras «Check» y en el repaso), reglas, notas y resumen. Hoy, solo en retroalimentaciones: art-1 q6 y art-2 q1, q4, q5 y q6 |

- Un sufijo con guion inicial (`-er`) no se corta tras el guion (`ui.suffix`).
- La forma no usa Bricolage: en un párrafo, su altura de línea mayor desordena el
  interlineado (probado en el resumen de art-2: 43 px más alto a 360 px).
- La cursiva de la cita es sintética, porque Figtree se carga sin cursiva. Si se quiere una
  cursiva dibujada, se agrega `style: ["normal", "italic"]` a Figtree en `layout.tsx`
  (`software-engineer`).
- El equivalente en español de glosas y ejemplos (`SpanishText`, Entrega 2 de FEAT-004) es
  un campo entero, sin comillas, y se publica como `<span>`, así que estas reglas no lo
  alcanzan. Propuesta para E2.3: la misma familia (cursiva y `--color-muted`).

### Espaciado y forma

- **Espaciado:** múltiplos de 4 px (`--space-1` 4 px … `--space-8` 32 px). Columna de
  `40rem` como máximo (`--content-max`) y margen lateral de 16 px.
- **Bordes y radios:** borde de 2 px en tinta (`--border-width`). Radios de 6, 12 y 14 px
  (`--radius-sm`, `--radius-md`, `--radius-lg`) y píldora (`--radius-pill`).
- **Sombras:** sólidas, sin difuminar: 3, 4 y 5 px en tinta (`--shadow-sm`, `--shadow-md`,
  `--shadow-lg`). Los estados las tiñen de cobalto, verde o rojo.
- **Objetivos táctiles:** de 44 px como mínimo (`--tap-min`). Opciones de 58 px y botón
  de 56 px.

### Íconos

Son SVG propios guardados en tokens (`--icon-check`, `--icon-cross`, `--icon-arrow-right`,
`--icon-arrow-left`, `--icon-chevron`, `--icon-book`, `--icon-alert`, `--icon-clock`,
`--icon-list`, `--icon-level`).

- Se aplican como `mask` sobre un pseudo-elemento con `content: ""`, así que nunca agregan
  texto al nombre accesible.
- El color sale de `currentColor` o de un token.
- En alto contraste del sistema (`forced-colors`), cada ícono lleva `forced-color-adjust:
  none` y un color que el sistema controla: `CanvasText` en general, y `currentColor` en
  las flechas de enlaces y botones, para que sigan al texto (`LinkText`, `VisitedText` o
  `ButtonText`, H4 de QA). La regla repite la especificidad de la regla
  base del ícono; si no, la base le gana y el ícono desaparece (H1 de QA de FEAT-003).

### Componentes y estados

| Componente | Base | Estados |
|---|---|---|
| Tarjeta (`ui.card`) | Blanco, borde de tinta, radio de 14 px, sombra de 4 px. Su primer `h2` lleva una tesela | `data-tile`: sol (cuadrado, por defecto), turquesa (círculo), tomate (cuarto de círculo) |
| Botón principal (`ui.button`) | Cobalto, texto blanco Bricolage de 19 px, borde de tinta, sombra de 4 px y flecha. Ancho completo por debajo de 30 rem | Pulsado: se hunde 4 px y pierde la sombra. Foco: anillo con 5 px de separación |
| Enlace «Back to all activities» | Color de enlace, negrita, flecha a la izquierda, 44 px de alto | Hover: subrayado |
| Fichas de metadatos (`.activity-meta`) | Píldora blanca con borde de tinta e ícono (nivel, reloj, lista) | — |
| Tarjeta de actividad (inicio) | Mosaico arriba, título Bricolage de 23 px, fichas y flecha en tesela cobalto. Toda la tarjeta es el enlace | Foco: anillo alrededor de la tarjeta. Hover: título subrayado y flecha que avanza |
| Cabecera de la actividad | Pantalla inicial: tira de teselas y `h1` de 33 px | Tras «Start» (`data-phase` question o result): `h1` de 18 px y línea de tinta debajo |
| «Read the text again» (`<details>`) | Barra blanca con libro y flecha; el rótulo y el título fluyen como un párrafo | Abierto: flecha girada y texto debajo |
| Resumen (texto de apoyo `summary`) | Explicación en inglés, traducible y sin `lang` propio. Reglas numeradas con teselas de color; el número no se lee. Lleva formas mencionadas y puede llevar citas en español | — |
| Teselas de progreso | Una por ítem, `aria-hidden` | Pendiente: blanca. Acertada: cuadrado verde con ✓. Fallada: círculo rojo con ✗. Actual: levantada con contorno cobalto |
| Opción | Blanca, borde de tinta, sombra de 3 px, radio propio | Hover: se levanta. Elegida: borde y sombra cobalto. Comprobada: fallada en tinte rojo, correcta en tinte verde, el resto atenuado (`data-outcome` wrong, correct, other). Sin respuesta: bordes rojos |
| Rótulos «Your answer» / «Correct answer» | Ficha sólida con ícono, texto blanco de 16 px, sin partirse | Verde con ✓; rojo con ✗ si es la elegida y fallada. A 360 px, cuando la opción lleva los dos, bajan bajo el texto y se apilan |
| Campo de respuesta | Blanco, Bricolage de 22 px, borde y sombra | Inválido: rojo. Comprobado: verde (`correct`) o rojo y tachado (`wrong`) |
| Aviso de vacío | Texto rojo sobre tinte rojo, con ícono de alerta | — |
| Retroalimentación | Panel con tinte del estado, borde de tinta, sombra de 5 px; «Correct» o «Incorrect» de 30 px con tesela-ícono | Filas «Your answer:» (tachada en rojo) y «Correct answer:» (en verde) separadas por una línea. La explicación lleva formas mencionadas y citas en español |
| Resultado | Tarjeta con mural (una tesela por pregunta, en filas de 4) y el puntaje de 80 px, ambos `aria-hidden`, y «You got X of N right.» | Sin fallos: franja verde «You got all the questions right.». Con fallos: «Review these questions», una tarjeta por pregunta |
| Mosaico decorativo | Teselas de 40 px con cuarto de círculo, círculo, medio círculo o triángulo, en la paleta | Determinista por `seed`; `aria-hidden` |

### Movimiento

| Qué | Duración | Con `prefers-reduced-motion: reduce` |
|---|---|---|
| Tesela de la pregunta al comprobar (giro) | 400 ms | Quieta |
| Tesela de «Correct» o «Incorrect» (giro) | 450 ms | Quieta |
| Mural del resultado (aparición en cascada) | 350 ms + 45 ms por tesela | Visible desde el inicio |
| Botón y opción (hundirse, levantarse); flecha de la tarjeta | 100-150 ms | Sin transición |

La regla global de `globals.css` anula animaciones y transiciones. Ninguna animación
repite en bucle ni distrae de la lectura.

### Cómo cumple V1-V8

| # | Cómo |
|---|---|
| V1 | Pares medidos arriba; todos pasan AA |
| V2 | Rótulos en texto, ícono y forma (cuadrado frente a círculo) además del color. Forma mencionada frente a cita en español: negrita en ficha frente a cursiva entre comillas |
| V3 | `:focus-visible` de 3 px en cobalto, de 6.16 a 7.48:1 según el fondo; en la tarjeta del inicio, sobre `a::after` |
| V4 | Controles de 44 px o más |
| V5 | Texto de 16 px o más; columna fluida sin anchos fijos |
| V6 | Regla global de movimiento reducido |
| V7 | `next/font` sirve las fuentes desde el propio sitio; íconos en `data:` |
| V8 | Solo SVG y CSS propios |
