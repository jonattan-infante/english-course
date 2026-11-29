# ADR-0004 — Contrato de ítems evaluables y marcado de idioma del contenido

- Estado: **Aceptado** (por Jonattan el 2026-11-28)
- Fecha: 2026-11-28
- Propone: `software-engineer` (FEAT-002) · Decide: Jonattan

## Contexto

FEAT-002 trae el primer motor de juego. Hasta ahora un ítem era solo `id`, `prompt`
y `answerKey`: no había lugar para el tipo de ítem, las opciones, la
retroalimentación por opción, el objetivo de cada ítem ni el idioma de cada texto.
Lo que se decida aquí condiciona a todo el contenido y a todo motor que venga
después: cómo se escribe una clave, cómo sabe un lector de pantalla qué partes están
en inglés en una página declarada en español y cómo se verifica que cada objetivo
tenga ítems. ADR-0002 ya establece que los motores extienden el esquema; este ADR
fija las convenciones transversales de esa extensión. Detalle y alternativas en
[`FEAT-002/02-design.md`](../features/FEAT-002-arte-y-expresion-creativa/02-design.md).

## Decisión

1. **Todo ítem es una variante tipada (`type`) con una clave que se verifica sin
   IA.** Opción múltiple: exactamente una opción con `"correct": true` (sin
   `answerKey`). Respuesta escrita: `answerKey` con una lista cerrada de respuestas
   aceptadas, que se comparan después de normalizar (mayúsculas, espacios,
   apóstrofo tipográfico, un punto final), nunca por aproximación.
2. **El idioma de cada texto lo fija su campo.** Enunciados, opciones, pistas y
   claves están en inglés; títulos, instrucciones, objetivos y retroalimentación, en
   español. Dentro de un texto en español, el inglés va entre comillas invertidas
   (`` `bigger` ``) y se muestra con `lang="en"`. El texto de apoyo declara su idioma.
3. **Los objetivos llevan id `O<n>`** (el mismo del spec) y cada ítem declara a cuál
   sirve. El esquema exige la cobertura en los dos sentidos: ningún ítem apunta a un
   objetivo no declarado y ningún objetivo queda sin ítems.
4. **Cada actividad vive en `content/<id>/activity.json` y se publica en
   `/actividades/<id>`.** El id es el nombre de la carpeta (minúsculas, números y
   guiones) y no se repite dentro del JSON.

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Clave de opción múltiple en `answerKey` (texto o id de opción) | Dos fuentes de verdad que pueden no coincidir |
| Markdown, MDX o HTML en los textos | MDX mezcla lógica con datos (ADR-0002); el HTML exige sanear; solo hace falta marcar el idioma |
| `lang` declarado en cada ítem u opción | El spec fija los enunciados en inglés; se puede agregar cuando un tema lo pida |
| Objetivos como texto con prefijo "O1:" | Ids implícitos sacados de la prosa |
| Id repetido dentro del JSON | Dos fuentes de verdad (carpeta e id) que pueden divergir |

## Consecuencias

- Un ítem nuevo de otro tipo (emparejar, ordenar) entra como variante nueva de la
  unión, con su propia clave verificable, en la feature que lo necesite.
- Los bloques no evaluados (R7 de FEAT-002, aceptados por Jonattan para una feature
  futura) extienden el punto 1 con un ADR nuevo.
- Renombrar la carpeta de una actividad cambia su URL: los ids quedan estables desde
  el primer merge.
- La corrección corre en el navegador, así que la clave llega al cliente. Se acepta
  mientras no haya puntajes registrados; el ranking (D1, D4) obliga a revisarlo.
