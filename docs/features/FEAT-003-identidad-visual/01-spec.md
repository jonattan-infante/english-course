# FEAT-003 — Identidad visual de la plataforma

> Qué y para quién. Lo escribe `ui-designer` (Fase A: dirección visual). Feature de
> plataforma: no hay objetivos de aprendizaje ni nivel CEFR; en su lugar van objetivos
> visuales. Estado: **aprobado por Jonattan el 2026-11-29** (dirección C y D2-D4 como se
> recomendaron; ver "Aprobación de Jonattan"). Fecha: 2026-11-29. HEAD de partida: `7114963`.

**Recomendación: dirección C, «Mosaico».** Es la que más se siente juego sin dejar de
ser clara: cada pregunta es una tesela, el texto va siempre sobre fondo claro y los
bordes de tinta hacen inconfundibles los estados y el foco. Las tres maquetas, con las
pantallas reales y el contenido real, están en `maquetas/`. Hay que abrirlas en un
navegador.

| Decide Jonattan | Recomendación |
|---|---|
| **D1.** Dirección visual: A, B o C | **C, «Mosaico»** |
| **D2.** Rótulos de opción sin paréntesis («Tu respuesta», «Correcta»). Cambia 2 aserciones de `QuizView.test.tsx` | Sí |
| **D3.** Cabecera compacta tras «Empezar» (cambio de flujo **F1**, lo hace `software-engineer`) | Sí: es la mejora de más impacto |
| **D4.** Tratamiento de H5 (letras sueltas y sufijos marcados como inglés), con la evidencia de M1 | Opción 1 si M1 confirma el problema |

## Diagnóstico del estado actual (con evidencia)

Medido sobre el build local existente (`.next/BUILD_ID` de las 10:14:38, posterior a
`4972738`, el último commit que tocó `src/` o `content/`, de las 10:14:29). Ese código es
idéntico al de `main` (`e70c564`) y al de HEAD: `git diff --stat 4972738 HEAD -- src content` y
`git diff --stat e70c564 HEAD -- src content` salen vacíos. Se usaron las capturas de
QA (ronda 3), capturas propias con Firefox headless a 360 px y a 1280 px, y un script
WebDriver BiDi a 360x740 sobre `next start`.

| # | Problema | Evidencia | Causa raíz |
|---|---|---|---|
| P1 | Sin identidad: texto casi negro sobre blanco, letra del sistema y un botón azul | `globals.css:11` `font-family: system-ui…`, `:14` `color: #1a1a1a`; `quiz.module.css:136` `background-color: #1d4ed8` | Nadie era dueño de la estética. No hay tokens ni tipografía propia (`diseno-visual.md`, «Origen») |
| P2 | La pantalla inicial de art-2 es un muro de texto | A 360x740, la página mide 1814 px y «Empezar» está a 1741 px. Objetivos, instrucciones (74 palabras) y repaso (147 palabras) van seguidos, con la misma jerarquía | Todo es párrafo y `h2` del mismo peso; no hay bloques ni énfasis |
| P3 | **Esa cabecera se repite en cada pregunta** | Tras «Empezar», el encabezado «Pregunta 1 de 16» está a **985 px** y el enunciado a **1132 px**: fuera del primer viewport de 740 px (medido). El foco salta al encabezado, pero arriba quedan casi 1000 px de objetivos e instrucciones en las 16 preguntas | `page.tsx` pinta la cabecera fuera del motor y la deja en todas las fases |
| P4 | La opción elegida muestra «(tu respuesta) (respuesta correcta)» | `QuizView.tsx:210-212`. Además, una opción elegida y fallada se pinta del mismo azul que una selección (`.option:has(input:checked)`, `quiz.module.css:82-84`), así que el color no distingue acierto de error | Los estados se añadieron como texto, sin un componente de estado |
| P5 | No se siente progreso ni juego | Durante el juego solo está el texto «Pregunta k de N». El resultado es «Acertaste 8 de 16.» en texto plano y una lista | Faltan piezas de juego: indicador de progreso, retroalimentación con presencia, puntaje visual |
| P6 | El inglés no es el protagonista | El enunciado mide 18 px (`quiz.module.css:54`) frente a 16 px del cuerpo. El inglés dentro del español solo va en cursiva | No hay escala tipográfica |

## Objetivos visuales

| ID | Objetivo | Cómo se observa |
|---|---|---|
| OV1 | Una identidad propia y única en todas las pantallas | Tokens en `globals.css`, dos familias con `next/font` y los mismos componentes en inicio, actividad, motor y 404 (Caso 1) |
| OV2 | Un adulto entiende cada pantalla sin leer un párrafo | Bloques con encabezado, metadatos como fichas y repaso en reglas numeradas. Con F1, la pregunta arranca en el primer viewport (Casos 3 y 4) |
| OV3 | Practicar se siente como un juego cuidado | Progreso por pregunta, retroalimentación con ícono y color además del texto, y resultado gráfico (Casos 6 y 7) |
| OV4 | Los estados de una opción se leen de un vistazo | Rótulo en texto, ícono y color por estado, sin paréntesis (Caso 5) |
| OV5 | El inglés manda en la jerarquía | Enunciados de 23 px o más y opciones de 20 px o más, por encima de los 16-17 px del español; el inglés dentro del español, destacado (Caso 8) |
| OV6 | Accesibilidad igual o mejor que hoy | V1-V8 y ningún test de accesibilidad relajado (Casos 2 y 9) |

## Direcciones propuestas

Cada maqueta muestra cinco pantallas con contenido real: inicio, pantalla inicial de
art-2, opción múltiple con «Incorrecto» (pregunta 4), respuesta escrita con «Correcto»
(pregunta 9) y resultado (partida de ejemplo de 12 de 16). En escritorio van como
teléfonos lado a lado; en un móvil, en una columna. Arriba de cada una hay una ficha con
la paleta, los contrastes medidos, la tipografía y qué la hace «juego».

| | A · Tinta y sello | B · Marcador nocturno | **C · Mosaico (recomendada)** |
|---|---|---|---|
| Maqueta | `maquetas/direccion-a-tinta-y-sello.html` | `maquetas/direccion-b-marcador-nocturno.html` | `maquetas/direccion-c-mosaico.html` |
| Idea | Cuaderno de estudio editado: papel cálido, tinta y sellos | Marcador de juego nocturno: índigo, lima y ámbar | Mosaico que se completa: color plano, bordes de tinta y sombra desplazada |
| Tipografía | Fraunces (inglés y títulos) + Atkinson Hyperlegible (español) | Space Grotesk (títulos y números) + Manrope (texto) | Bricolage Grotesque (inglés y títulos) + Figtree (español) |
| Qué la hace juego | Sellos de corrección, una perforación por pregunta con ✓/✗ y un boleto de resultado | Barra de progreso con contador y aciertos, teclas A/B/C y anillo de puntaje | Fila de teselas (cuadrado ✓, círculo ✗, blanca pendiente), fichas de estado y un mural de 4×4 en el resultado |
| Movimiento | Solo el sello (340 ms) | Barra, panel, anillo y botón que se hunde | Tesela que se voltea, cascada del resultado y botón que se hunde |
| Contraste de texto más bajo | 5.54:1 (verde sobre su tinte) | 6.41:1 (coral sobre su tinte) | 5.21:1 (rojo sobre su tinte) |
| Contraste no textual más bajo (mín. 3:1) | 3.54:1 (borde sobre el papel) | 3.75:1 (borde sobre el panel) | 5.88:1 (tesela verde sobre el lienzo) |
| Riesgo | Puede sentirse «de estudio», poco juego | Solo tiene tema oscuro y cansa más en explicaciones largas; es la más «gamer» | Ruidosa o infantil si el color sale de los estados y acentos |

Todas las fuentes son de licencia OFL. Las ilustraciones son SVG y CSS propios y no hay
imágenes rasterizadas.

**Por qué C:**

1. **Principio 1 (juego para adultos).** La metáfora sale de los datos del motor: una
   tesela por ítem, coloreada según el acierto. Progreso y resultado dicen lo mismo sin
   rachas ni presión. Además, la metáfora sirve para cualquier tema y cualquier motor
   futuro (principio 4).
2. **Principio 3 (claridad).** El texto va siempre sobre blanco o sobre tintes claros, lo
   que importa con explicaciones en español de 14 a 49 palabras (mediana de 26, medida
   sobre las 52 de `content/`). B obliga a leerlas sobre fondo oscuro.
3. **V1 y V3 con margen.** Texto 17.24:1, bordes 18.26:1 y foco 7.06:1. A queda más
   justa en los bordes (3.54:1).
4. **Distinta.** Ni la estética verde y redondeada de las apps de idiomas conocidas ni la
   de una app corporativa genérica.

Elegir A si Jonattan prefiere calma y lectura por encima de energía. Elegir B solo si
acepta un tema oscuro único.

### Contrastes medidos (V1)

Se calcularon con la fórmula WCAG 2.x de luminancia relativa en un script del
scratchpad, desde los mismos tokens que escribe el `:root` de cada maqueta. Después, un
segundo script independiente leyó cada HTML publicado, recalculó las 65 filas de las
fichas y confirmó que todas pasan y coinciden con lo impreso. Ninguna maqueta tiene
colores hexadecimales fuera de `:root`. Cada ficha trae la tabla completa por par y por
uso. Resumen:

| Par | A | B | C |
|---|---|---|---|
| Texto principal / fondo | 13.73 | 16.35 | 17.24 |
| Texto / tarjeta | 15.21 | 14.19 | 18.26 |
| Texto secundario / tarjeta | 6.79 | 7.99 | 8.45 |
| Texto del botón / botón | 6.34 | 14.16 | 7.48 |
| Enlace / fondo | 6.21 | 12.55 | 8.19 |
| Estado correcto: texto / tinte | 5.54 | 7.67 | 5.31 |
| Estado incorrecto: texto / tinte | 5.61 | 6.41 | 5.21 |
| Borde de control (mín. 3) | 3.92 | 3.75 | 18.26 |
| Foco / fondo (mín. 3) | 5.94 | 12.55 | 7.06 |

## Lo común a las tres direcciones

- **Mismo orden y mismos textos que hoy.** Las direcciones cambian el aspecto, no el
  contenido ni el flujo, salvo F1 y D2.
- **Inicio.** El `h1` sigue siendo exactamente «Práctica de inglés». Cada actividad es una
  tarjeta entera clicable con el mismo enlace (un pseudo-elemento del `<a>` cubre la
  tarjeta). Los metadatos van como fichas con ícono por CSS, sin tocar el `<li>Nivel A2</li>`.
- **Pantalla inicial.** Objetivos, instrucciones y repaso van en bloques con encabezado.
  Un repaso en español se muestra como reglas numeradas; la numeración usa
  `content: counter(rule) / ""` para que no se lea. Una lectura en inglés (art-1) no se
  numera.
- **Juego.** Cabecera compacta (F1). Progreso derivado del estado que ya existe,
  `aria-hidden`; el texto «Pregunta k de N» se queda. Rótulos de estado (D2). Filas
  «Tu respuesta» y «Respuesta correcta» diferenciadas: tachado y rojo para la tuya, verde
  para la correcta. Puntaje gráfico `aria-hidden` junto al texto «Acertaste X de N.».
- **Íconos.** Máscaras CSS con SVG propio en `data:`, que toman el color del token
  (`currentColor`). No hay imágenes rasterizadas ni recursos externos.
- **Escritorio.** La misma columna, centrada como hoy (`max-width: 40rem`), sobre el fondo
  de la identidad.
- **Estados que no aparecen en las maquetas y entran en la Fase B** con los mismos
  tokens: aviso de respuesta vacía (opción múltiple y escrita), opción seleccionada antes
  de comprobar, hover y foco de cada control, «Releer el texto» abierto, la lectura de
  art-1, el resultado sin fallos («Acertaste todas las preguntas.») y la página 404.

## Alcance

**Incluye:**

- La identidad elegida en inicio, página de actividad, motor de cuestionario (pantalla
  inicial, pregunta de opción múltiple y escrita, aviso de vacío, retroalimentación
  correcta e incorrecta, resultado con y sin fallos) y 404.
- Tokens, fuentes con `next/font` y la sección «Identidad vigente» de
  `docs/standards/diseno-visual.md`.
- F1 y D2 si Jonattan los aprueba.
- M1 y M2 de FEAT-002 sobre el aspecto final.
- La decisión sobre H5.

**NO incluye:**

- Cambios de contenido, salvo H5 si se decide la opción 1.
- Modo oscuro automático (`prefers-color-scheme`); B ya es solo oscura.
- Nombre de marca: el `h1` no cambia.
- Motores nuevos, sonidos, persistencia o despliegue.
- Playwright: sigue diferido, por decisión de FEAT-002.

### Quién hace qué

| # | Cambio | Naturaleza | Quién | Tests que toca |
|---|---|---|---|---|
| 1 | Tokens de color, tipografía, espaciado y radios en `src/app/globals.css`; CSS Modules del motor reescritos con `var(--…)` | Visual | `ui-designer` (Fase B) | Ninguno |
| 2 | Dos familias con `next/font/google` en `layout.tsx`, con la clase en `<body>` | Visual | `ui-designer` | Ninguno. `page.test.tsx` exige `^<html lang="es">`, así que la clase **no** puede ir en `<html>` |
| 3 | Marcado presentacional: envoltorios de bloques, clases de estado (`is-wrong`, `is-correct`, `is-dim`, `is-ok`), filas de retroalimentación y decoración `aria-hidden` (progreso, puntaje, mosaico, insignias) | Visual | `ui-designer` | Ninguno, si se respetan las restricciones de abajo |
| 4 | **D2:** rótulos «Tu respuesta» y «Correcta» sin paréntesis, con ícono por CSS, dentro del `<label>` | Visual con cambio de test | `ui-designer`, tras la aprobación | `QuizView.test.tsx:169-170` |
| 5 | **F1:** cabecera compacta tras «Empezar» | Flujo | `software-engineer` | Tests nuevos de fase. Las aserciones de la fase inicial en `page.test.tsx` no cambian |
| 6 | H5 (opción 1) | Contenido | `learning-designer` + `language-auditor` | Ninguno: lo valida `validate:content` |
| 7 | «Identidad vigente» en `diseno-visual.md` | Documentación | `ui-designer` | — |
| 8 | M1 y M2 | Verificación manual | Jonattan | — |

**Restricciones de marcado que fijan los tests (Fase B).** Se estilan con selectores
estructurales, sin añadir atributos:

- `<main>` sin atributos (`^<main>`).
- `<h1>` sin atributos.
- `<h2>Objetivos</h2><ul><li>`, `<h2>Instrucciones</h2><p>`, `<h2>Actividades</h2>` y
  `<h3>Para repasar</h3>` exactos.
- `<h2 id tabindex="-1">` para «Pregunta k de N» y «Resultado», sin `class`.
- `<h2 id>` del texto de apoyo, sin `class`.
- `<p>Acertaste X de N.</p>` sin `class`.
- `<a href>` del inicio sin `class`.
- `<li>` de los metadatos sin contenido extra.
- `<label …>Tu respuesta</label>` seguido de inmediato por el `<input>`, sin envoltorio.
- En las opciones, `<label …><input` seguidos; una insignia decorativa (las teclas A/B/C
  de B) va **después** del `input`.
- `<legend>` justo después del `<fieldset>`.
- `<h3 …>Correcto</h3>` sin hijos: el ícono va en pseudo-elementos.

### F1 — Cabecera compacta (para `software-engineer`)

- **Qué:** en las fases de pregunta y de resultado, la cabecera muestra solo «Volver al
  inicio» y el `h1`, compacto. Metadatos, «Objetivos» e «Instrucciones» se muestran solo
  en la fase inicial.
- **Por qué no es visual:** la cabecera la pinta `page.tsx` en el servidor y la fase vive
  en el reductor del motor, en el cliente. Ocultarla con `:has()` sacaría contenido del
  árbol de accesibilidad desde la hoja de estilos y ataría la página al marcado interno
  del motor.
- **Restricciones:**
  - El motor no depende de `app/` (`ARCHITECTURE.md`). Por ejemplo, el motor puede
    recibir el bloque de la fase inicial como prop y pintarlo solo en esa fase; el
    mecanismo lo decide `software-engineer`.
  - Un solo `h1` en cada fase.
  - El foco no cambia (FEAT-002, `02-design.md` §5).
  - Sin posiciones fijas ni `sticky`, para no tapar el campo con el teclado del móvil (M2).
  - `state.ts` no cambia.
- **Efecto medido en las maquetas:** a 360x740, «Pregunta k de N» queda a 156-158 px del
  borde superior de la pantalla y el enunciado a 281-285 px. Hoy están a 985 y 1132 px.

## Decisiones para Jonattan

**D1. Dirección.** A, B o C. Recomendada C (ver «Por qué C»).

**D2. Rótulos sin paréntesis.** Hoy una opción comprobada dice
«than (tu respuesta) (respuesta correcta)». La propuesta usa un rótulo «Tu respuesta» o
«Correcta» con ícono ✗/✓ y el color del estado.

- `QuizView.test.tsx:169-170` buscan `"> (tu respuesta)</span>"` y
  `"> (respuesta correcta)</span>"`; pasarían a buscar `">Tu respuesta</span>"` y
  `">Correcta</span>"`. La aserción `:168` (`"Fixture wrong</span><span class="`) sigue
  igual.
- **Equivalencia:** el estado sigue en texto y dentro del `<label>`, es decir, en el
  nombre accesible del radio (V2). Se añade un ícono y no se quita ninguna comprobación.
- M1 confirma que se lee una sola vez.

**D3. F1, cabecera compacta.** Es lo que más cambia la experiencia: sin F1, las 16
preguntas siguen con unos 985 px de cabecera encima (medido hoy).

**D4. H5.** La decisión se toma con la evidencia del paso 9 de M1. Opciones:

| Opción | Qué | Quién | Recomendada |
|---|---|---|---|
| 1 | Las letras que se nombran en español dejan de ir entre comillas invertidas y se escriben con comillas latinas o con «la letra»: «la «y» cambia por «i»», «sin «u»», «con dos «g»». Los sufijos (`-er`, `-est`, `-r`, `-st`) siguen marcados si M1 muestra una lectura aceptable. Si el guion se lee «minus» o «guion», se saca de la marca (-`er`) y se repite el paso 9 | `learning-designer` + `language-auditor` | **Sí, si M1 confirma el problema** |
| 2 | Una sintaxis nueva para «letra o símbolo» sin `lang="en"` | `software-engineer` + ADR nuevo (amplía ADR-0004) | No: cambia el esquema para 13 apariciones en una sola actividad |
| 3 | Dejarlo como está | — | Sí, si M1 muestra que se entiende bien |

La identidad visual no resuelve H5 por sí sola: la pronunciación depende de `lang`, no
del estilo. En las tres direcciones, el inglés dentro del español va destacado (marcador
o ficha) y una letra entre «» queda como texto en español.

## Criterios de aceptación

Caso 1. La identidad elegida se aplica con tokens (OV1)
- Dado: la dirección elegida en D1 / Cuando: se revisa `src/` / Entonces:
  - `grep -rnE '#[0-9a-fA-F]{3,8}\b' src --include=*.css` solo devuelve líneas del
    bloque `:root` de `globals.css`.
  - Las dos familias se cargan con `next/font` en `layout.tsx`, con la clase en `<body>`.
  - Inicio, página de actividad, todas las fases del motor y la 404 usan los mismos
    tokens y componentes.

Caso 2. Requisitos V1-V8 de `docs/standards/diseno-visual.md`
- Dado: la app construida con la identidad / Cuando: `qa-engineer` la recorre a 360x740
  y en escritorio / Entonces:
  - **V1:** cada par de colores usado, en todos los estados, mide al menos 4.5:1 en texto
    y 3:1 en bordes, íconos de estado y foco. Los números coinciden con la tabla de
    «Identidad vigente».
  - **V2:** correcto, incorrecto, elegido, deshabilitado y aviso de vacío llevan texto o
    ícono además del color. En el progreso, acertada y fallada se distinguen por forma o
    ícono.
  - **V3:** foco visible con 3:1 en opciones, campo, botones, enlaces y «Releer el
    texto». En las opciones de B, el foco va en el `label` mediante
    `:has(input:focus-visible)`.
  - **V4:** opciones, botones, «Releer el texto» y «Volver al inicio» miden al menos
    44 x 44 px. En las maquetas, lo más bajo es 44 px (el enlace).
  - **V5:** a 360 px no hay scroll horizontal en ninguna fase, y el texto visible mide
    al menos 16 px.
  - **V6:** con `prefers-reduced-motion: reduce` no hay animaciones ni transiciones.
  - **V7:** durante la carga y el juego no hay solicitudes a terceros, ni siquiera a
    `fonts.googleapis.com` o `fonts.gstatic.com` (panel de red o BiDi).
    `grep -rl "fonts.googleapis\|fonts.gstatic" .next/static .next/server` sale vacío.
  - **V8:** solo SVG y CSS propios; ninguna imagen de terceros.

Caso 3. La pantalla inicial tiene jerarquía (OV2)
- Dado: art-2 a 360x740 / Cuando: carga / Entonces:
  - El primer viewport muestra el título, el nivel, la duración, el número de preguntas
    y el encabezado «Objetivos». En las maquetas, los objetivos empiezan a 272-321 px.
  - Objetivos, instrucciones y repaso van en bloques diferenciados.
  - El repaso en español aparece como reglas numeradas y la numeración no se lee. La
    lectura en inglés de art-1 no se numera.
  - Los textos y el orden son los de hoy: las aserciones de `page.test.tsx` y de la
    pantalla inicial de `QuizView.test.tsx` no cambian.
  - Límite declarado: la página no se acorta (en las maquetas mide 2214-2360 px frente a
    1814 px hoy). Acortarla es decisión de contenido (Recomendación 3).

Caso 4. Cabecera compacta (F1; si Jonattan aprueba D3)
- Dado: art-2 / Cuando: el alumno pulsa «Empezar» / Entonces:
  - Ya no se muestran metadatos, objetivos ni instrucciones. Siguen «Volver al inicio»
    y exactamente un `h1`.
  - A 360x740, «Pregunta 1 de 16» está a 260 px o menos del borde superior del
    documento. Hoy está a 985 px.
  - El foco va al encabezado de la pregunta, como hoy.
  - Hay un test nuevo que lo fija en las fases de pregunta y de resultado.

Caso 5. Estados de opción sin paréntesis (D2)
- Dado: una opción múltiple comprobada / Entonces:
  - La elegida y fallada lleva el rótulo «Tu respuesta», ícono ✗ y el color de
    incorrecto. La correcta lleva «Correcta», ícono ✓ y el color de correcto. Si la
    elegida es la correcta, lleva los dos rótulos.
  - Ninguna etiqueta contiene «(».
  - Los rótulos están dentro del `<label>`.
  - Las demás opciones se atenúan, pero conservan AA.
  - `QuizView.test.tsx` comprueba los rótulos nuevos.

Caso 6. Progreso visible (OV3)
- Dado: cualquier pregunta / Entonces:
  - Un indicador muestra la posición y el resultado de las preguntas anteriores: forma o
    ícono en A y C; barra, contador y aciertos en B.
  - El indicador es `aria-hidden`, y el texto «Pregunta k de N» sigue presente.
  - Se deriva del estado existente: `git diff main -- src/engines/quiz/state.ts` sale
    vacío.

Caso 7. Retroalimentación y resultado con presencia (OV3)
- Dado: una respuesta comprobada o el resultado / Entonces:
  - «Correcto» o «Incorrecto» va en texto, con ícono y color.
  - «Tu respuesta» y «Respuesta correcta» se diferencian por tachado e ícono o color.
  - El resultado muestra un puntaje gráfico `aria-hidden` y el `<p>Acertaste X de N.</p>`
    sin cambios. Cada pregunta para repasar va en su tarjeta, y «Repetir actividad»
    funciona como hoy.

Caso 8. El inglés manda en la jerarquía (OV5)
- Dado: cualquier pregunta / Entonces:
  - Los enunciados miden 23 px o más y las opciones 20 px o más, en la letra que la
    dirección asigna al inglés (A: 24 y 21 px; B: 23 y 20 px; C: 26 y 22 px).
  - Las explicaciones en español miden 16-17 px.
  - Los fragmentos en inglés dentro del español se destacan visualmente (marcador o
    ficha) y conservan `lang="en" translate="no"`.

Caso 9. Regresión cero
- Dado: la rama lista para la PR / Entonces:
  - `npm run gate` sale con código 0 en sus 8 pasos.
  - El número de tests no baja de 195, el de FEAT-002 ronda 3.
  - `git diff main -- '*.test.ts*'` solo cambia las dos líneas de D2 y agrega tests; no
    elimina ni relaja ninguna aserción de accesibilidad.
  - `eslint.config.mjs`, `src/content-schema/`, `scripts/` y `state.ts` no cambian.
    `content/` solo cambia si se aplica H5.
  - El recorrido con teclado de FEAT-002 (casos 5 a 8) da los mismos destinos de foco.

Caso 10. La identidad queda codificada
- Dado: la Fase B terminada / Entonces: `docs/standards/diseno-visual.md`, en
  «Identidad vigente», lista:
  - tokens (nombre, valor, uso);
  - tipografía y escala;
  - espaciado y radios;
  - componentes y sus estados;
  - la tabla de contrastes medidos;
  - las reglas de uso del color (en C: color fuerte solo en teselas y estados).

Caso 11. M1 de FEAT-002: lector de pantalla (lo verifica Jonattan)
- Dado: el HEAD de FEAT-003 / Cuando: Jonattan sigue el procedimiento M1 de
  `docs/features/FEAT-002-arte-y-expresion-creativa/05-qa-report.md` (ronda 3, pasos 1 a
  11) con al menos una combinación de lector y navegador / Entonces: pasan los pasos 3,
  5, 7, 8 y 10, y además:
  - (a) los rótulos de D2 se leen una sola vez, como parte de la opción;
  - (b) el progreso, el puntaje gráfico y la numeración del repaso no se leen;
  - (c) con F1, al pulsar «Empezar» se oye «Pregunta 1 de 16, encabezado».
- El paso 9 registra la evidencia para D4.

Caso 12. M2 de FEAT-002: móvil real (lo verifica Jonattan)
- Dado: el HEAD de FEAT-003 en un Android con Chrome y un iPhone con Safari / Cuando:
  Jonattan sigue el procedimiento M2 de la misma ronda 3 (pasos 1 a 6) / Entonces:
  - el campo y el enunciado quedan visibles sobre el teclado;
  - iOS no hace zoom (la letra del campo mide 22-23 px);
  - la cabecera compacta no tapa nada, porque no es fija;
  - no hay scroll horizontal ni en vertical ni en horizontal.

Caso 13. H5 decidido con evidencia
- Dado: el paso 9 de M1 registrado / Cuando: Jonattan elige una opción de D4 / Entonces:
  - con la opción 1, `` grep -n -o -E '`-?[A-Za-z]{1,2}`' content/art-2-comparatives-superlatives/activity.json ``
    solo devuelve los sufijos que se decidió conservar;
  - `language-auditor` aprueba los textos cambiados en `07-review.md`;
  - el paso 9 de M1, repetido, pasa;
  - con la opción 3, H5 se cierra con la evidencia del paso 9.

## Riesgos

- **`next/font/google` descarga las fuentes en el build.** CI y Vercel necesitan red al
  compilar, igual que hoy con npm. Un build sin red fallaría. Mitigación si molesta:
  `next/font/local` con los archivos OFL y su licencia en el repo.
- **Peso de las fuentes.** Limitar a 2-3 pesos por familia y al subconjunto `latin`, que
  cubre á, é, í, ó, ú, ñ, ü, ¿ y ¡. QA mide el tamaño en el build.
- **Texto alternativo vacío en `content`** (`/ ""`). Lo soportan Chrome, Safari 17.4+ y
  Firefox 128+. En navegadores más viejos se lee el número de la regla, lo cual es
  inocuo.
- **C ruidosa** si el color fuerte invade el texto. La regla de uso queda en «Identidad
  vigente» y QA la revisa como severidad Mayor.
- **Las maquetas no son la app.** Son estáticas, y la Fase B puede encontrar casos
  (textos largos, art-1) que pidan ajustes. Se resuelven con los mismos tokens y se
  muestran a Jonattan.

## Recomendaciones del diseñador

1. **Elegir C** (ver «Por qué C»), y **aprobar F1**: sin F1, cualquier dirección mejora
   el aspecto pero no el muro que se repite en cada pregunta (P3).
2. **Aprobar D2.** El rótulo con ícono comunica lo mismo sin el ruido de los paréntesis y
   deja de depender de un azul que no distingue acierto de error (P4).
3. **Contenido, para una pasada futura de `learning-designer`:** las instrucciones de
   art-2 tienen 74 palabras, y parte de ellas («un solo intento», «puedes releer») ya la
   muestra la interfaz. Dos frases bastarían, y la pantalla inicial se acortaría sin
   tocar el diseño. Queda fuera de FEAT-003.
4. **Idea para más adelante:** al acertar, completar el hueco del enunciado con la
   respuesta («Diego's new mural is **bigger** than…»). Da mucha sensación de juego, pero
   toca `PromptText` y el texto que oye el lector de pantalla: requiere a
   `software-engineer` y su propia verificación.
5. **Modo oscuro:** fuera de alcance. Si se quiere, es una feature aparte con su propia
   paleta medida.

## Cómo se verificó esta fase (Fase A)

Los scripts están en el scratchpad de la sesión, no en el repo.

| Verificación | Método | Resultado |
|---|---|---|
| Estado actual | Capturas de QA ronda 3 y capturas propias con Firefox headless (360 y 1280 px) sobre `next start` del build de `main` | P1-P6 confirmados |
| Posiciones de la línea base | Script BiDi a 360x740 sobre la app: altura del documento, posición de «Objetivos», de «Empezar» y, tras un clic en «Empezar», de «Pregunta 1 de 16» y del enunciado | 1814 / 279 / 1741 / 985 / 1132 px |
| Contraste | Fórmula WCAG 2.x desde los tokens; después, un script independiente que relee el HTML publicado | 65 de 65 filas pasan y coinciden; ningún hexadecimal fuera de `:root` |
| 360 px y tamaños | Script BiDi sobre cada maqueta a 360x740 y 1600x1000: `scrollWidth`, desborde dentro de cada pantalla, tamaño mínimo de texto visible, alto mínimo de controles y fuentes cargadas | 0 desbordes; texto mínimo de 16 px; controles de 44 px o más; las 6 familias cargadas |
| Recursos externos | `grep` de `src=` y `href=` en las maquetas | Solo Google Fonts (permitido en las maquetas, no en producción) |

## Aprobación de Jonattan

- Fecha: 2026-11-29 · Cambios pedidos: ninguno. Jonattan vio las tres maquetas servidas en
  su red local y eligió las opciones recomendadas.
- D1: dirección **C, «Mosaico»**.
- D2: rótulos «Tu respuesta» y «Correcta» sin paréntesis; se acepta el cambio equivalente de
  las aserciones `QuizView.test.tsx:169-170`.
- D3: F1 aprobado (cabecera compacta; metadatos, objetivos e instrucciones solo en la
  pantalla inicial).
- D4: H5 con la opción 1 para las letras sueltas ahora (comillas latinas, sin marca de
  inglés); los sufijos se deciden con la evidencia del paso 9 de M1.

- Aspecto implementado (Fase B, `56d1d2a`): aprobado por Jonattan el 2026-11-29 tras verlo
  servido en su red local ("Aprobado, lanza QA e incluye las comillas").
- Alcance ampliado el 2026-11-29: el hallazgo menor H1 de `07-review.md` (las palabras en
  español citadas pasan de comillas rectas a «», 13 pares) entra en esta feature.

- Decisiones tras el QA (2026-11-29): acepta el cambio de la aserción de `-er` en
  `QuizView.test.tsx` (ahora exige además la clase de sufijo) como equivalente y más
  estricto; los hallazgos menores H1-H3 de `05-qa-report.md` se corrigen en esta feature.

- M1 y M2 (2026-11-29): Jonattan los hizo sobre el build de `d200a0f` servido en su red
  local y reportó "Sí, todo OK" (dispositivo y lector no especificados). Paso 9: "Todo se
  entiende bien". D4: los sufijos (`-er`, `-est`, `-r`, `-st`) quedan como están (opción 3).

## Definición de terminado

- [ ] Jonattan eligió la dirección y decidió D2 y D3 (este spec)
- [ ] Fase B aplicada por `ui-designer`; «Identidad vigente» escrita (Caso 10)
- [ ] F1 implementado por `software-engineer` (si D3 = sí)
- [ ] `05-qa-report.md` en verde por `qa-engineer` (Casos 1-10)
- [ ] M1 y M2 hechos por Jonattan (Casos 11 y 12)
- [ ] H5 decidido (Caso 13); si cambia contenido, `07-review.md` aprobado por `language-auditor`
- [ ] PR mergeado y Jonattan declaró done
- [ ] Fila en el catálogo de `EXECUTION-PLAN.md`
