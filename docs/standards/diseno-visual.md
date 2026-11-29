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
   la mayor jerarquía visual; las instrucciones en español acompañan, no compiten.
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

## Identidad vigente

Pendiente de FEAT-003: la dirección que elija Jonattan se codifica aquí (tokens de
color, tipografía, espaciado, radios, componentes y estados).
