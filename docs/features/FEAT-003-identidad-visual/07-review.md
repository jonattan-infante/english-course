# FEAT-003 — Revisión lingüística y pedagógica

> Lo llena `language-auditor`, nunca el autor, con la rúbrica de
> `docs/standards/calidad-contenido.md`. Los hallazgos se verifican antes de aplicarse.

- Contenido revisado: `content/art-2-comparatives-superlatives/activity.json`, solo el cambio de H5 (commit `e029542`) · Fecha: 2026-11-29
- Rama `feat/FEAT-003-identidad-visual`, HEAD `e029542`. Versión revisada (coincide con `git ls-tree HEAD`; árbol de trabajo limpio):

  | Archivo | `git hash-object` |
  |---|---|
  | `content/art-2-comparatives-superlatives/activity.json` | `e0cffa1e8eb90b4e364915fec0db107ab6235bbb` (antes: `292da6c…`) |
  | `content/art-1-museum-or-murals/activity.json` | `3c808813e049347216540ee070c7330b60c0c06a` (sin cambios; se leyó solo para comparar las comillas) |

- Variante de inglés aplicada: americano (ADR-0003)
- Autor del cambio: `learning-designer`. Revisor: `language-auditor`, que no escribió este cambio. Una aclaración: en la ronda 2b de FEAT-002 aprobé el repaso con la `w` marcada como inglés y tampoco señalé este problema. Lo encontró QA en su ronda 3 (H5 de `05-qa-report.md` de FEAT-002).
- Mandato: D4 de `01-spec.md` ("Aprobación de Jonattan"): "H5 con la opción 1 para las letras sueltas ahora (comillas latinas, sin marca de inglés); los sufijos se deciden con la evidencia del paso 9 de M1". Los sufijos (`-er`, `-est`, `-r`, `-st`) quedan fuera de esta revisión.
- Alcance: las 8 líneas que cambian (repaso, párrafos 2 y 3, líneas 23-24; q2, opción correcta, línea 73; q9, 194; q10, 203; q11, 212; q12, 221; q13, 230), leídas enteras. También la convivencia de las «» con las demás comillas de las dos actividades.

## Verificación del cambio

| Comprobación | Comando o método | Resultado |
|---|---|---|
| Solo cambian las 14 letras | `diff` entre `git show e029542^:…/activity.json` y el archivo actual, después de volver a convertir `«X»` en `` `X` `` con `sed -E` | Idénticos: no cambió ningún otro carácter. Los textos, las claves, las opciones y los objetivos son los mismos que se aprobaron en FEAT-002 |
| Las 14 letras | `grep -o "«[^»]*»"` | «e» ×2, «g» ×2, «i» ×2, «u» ×2, «w» ×1, «y» ×5. Coinciden con H5 de QA: `e`, `w`, `y` e `i` en el repaso; `g` en las líneas 73 y 194; `y` e `i` en la 203; `e` en la 212; `u` dos veces en la 221; `y` en la 230 |
| No quedan letras sueltas marcadas como inglés | `` grep -n -o -E '`-?[A-Za-z]{1,2}`' `` sobre las dos actividades | art-2: `-er` ×9, `-r` ×2, `-st` ×1 (sufijos que se deciden con M1), `in` ×5, `of` ×1, `to` ×3. art-1: `to` ×1. Ninguna letra suelta. Antes del cambio, la misma búsqueda devolvía además las 14 letras |
| Ninguna palabra inglesa perdió su marca | Pares de comillas invertidas en art-2 | Pasan de 185 a 171, exactamente 14 menos. Siguen marcadas `in` (5), `of` (1) y `to` (3), y también `-est` y todas las palabras y frases inglesas |
| Tipografía de las «» | Script sobre el archivo | Son los caracteres correctos: U+00AB y U+00BB, no ‹ › ni < >. No hay espacio por dentro. Después del cierre solo hay espacio, `,`, `.`, `:` o `;`, sin espacio delante del signo, como pide el DPD |
| Esquema | `npm run validate:content` | `Contenido válido: 2 archivo(s) de actividad revisado(s).` (código de salida 0) |

## Revisión de las 8 líneas

Las 8 siguen siendo correctas y claras para un adulto A2. El texto es el mismo que se aprobó en FEAT-002 (ronda 2b de `07-review.md` para el repaso y q12; ronda 1 para el resto). Solo cambia cómo se marcan las letras. Las comillas también resuelven una ambigüedad que sin marca sería grave: "la y cambia por i" se leería como la conjunción "y". Con «y», se ve que es la letra.

| Línea | Texto con el cambio | Resultado |
|---|---|---|
| 23, repaso | "…salvo si terminan en «w» (`new`, `newer`). Si terminan en «e», solo agregan `-r` o `-st` (`nice`, `nicer`)." | OK |
| 24, repaso | "Si terminan en «y», la «y» cambia por «i» y agregan `-er` o `-est` (`easy`, `the easiest`)." | OK |
| 73, q2 (opción correcta) | "…y aquí se duplica la «g»: `bigger than`." | OK |
| 194, q9 | "…`bigger`, con dos «g»." El símbolo de la letra no cambia en plural, así que "dos «g»" es correcto | OK |
| 203, q10 | "`Easy` termina en «y»: la «y» cambia por «i» y se agrega `-est`, `easiest`." | OK |
| 212, q11 | "`Nice` ya termina en «e», así que solo se agrega `-r`: `nicer`." | OK |
| 221, q12 | "…que lo escribe sin «u»; la británica sí lleva «u», así que no es un error en inglés…" | OK |
| 230, q13 | "`Famous` tiene dos sílabas y no termina en «y», así que…" | OK |

Que las letras ya no estén marcadas como inglés es correcto. Son letras que comparten los dos alfabetos y se nombran dentro de una oración en español, así que el alumno las nombra en español. Esto no toca ADR-0003: no aparece ninguna forma británica, y la «u» de q12 sigue sin escribir la forma completa.

## Hallazgos

| # | Ítem/ubicación | Severidad | Problema | Corrección propuesta | Evidencia | Respuesta del autor | Estado |
|---|---|---|---|---|---|---|---|
| H1 | Las dos actividades: comillas que mencionan formas en español | Menor | **Hay dos tipos de comillas de primer nivel para la misma función.** Las letras van entre comillas latinas («y»), pero las palabras y frases en español que se citan o se traducen van entre comillas rectas: hay 12 pares en art-2 (q1 ×4, q3 ×3, q4 ×1, q5 ×3, q6 ×1) y 1 en art-1 (q6, "pintura"). En los dos casos se menciona una forma, no se usa (uso metalingüístico). El sistema es regular (letra entre «»; palabra o frase entre "") y no confunde, pero no es uniforme. Una precisión sobre el recuento del autor: los 24 caracteres de art-2 son esos 12 pares, todos en español. De los 6 caracteres de art-1, solo 2 (1 par) están en español. Los otros 4 están en enunciados en inglés (q4 `"realistic"`, q5 `"mural"`), donde las comillas dobles son la convención del inglés americano y no deben cambiarse por «» | **Recomendada:** pasar los 13 pares en español a «» en el próximo cambio de contenido, sin tocar los enunciados en inglés de art-1. No cabe en FEAT-003, cuyo spec excluye "Cambios de contenido, salvo H5". Por eso, o se registra en el backlog, o Jonattan amplía D4. **No recomendada:** pasar las 14 letras a comillas rectas. Unificaría ya, pero contradice el texto aprobado en D4 ("comillas latinas") y la preferencia del DPD | Rúbrica, severidades: "Puntuación inconsistente" es Menor. RAE, DPD, *comillas*, 1: "En los textos impresos, se recomienda utilizar en primera instancia las comillas angulares, reservando los otros tipos para cuando deban entrecomillarse partes de un texto ya entrecomillado". DPD, *comillas*, 2e: para el comentario metalingüístico, en textos no manuscritos se prefiere "un tipo de letra diferente", es decir, cursiva. Aquí la cursiva ya marca el inglés (`<i lang="en">`), así que usar comillas para el español es una adaptación razonable. Recuento con un script sobre los campos en español | — | Cerrado en la ronda 2 (`8effc48`) |

## Hipótesis para M1 (sin verificar)

1. **Con voz española, la «y» suelta podría leerse como la conjunción.** La hipótesis del autor es pertinente y la anoto sin darla por cierta.
   - Por qué podría pasar: los sintetizadores suelen leer una "y" aislada como la palabra "y", que suena igual que la letra "i". Entonces "la «y» cambia por «i»" podría sonar "la i cambia por i", y el alumno que solo escucha perdería la regla. Pasa en el repaso, línea 24, y en q10.
   - Por qué no afecta a las otras letras: con «e», «i» y «u» el nombre de la letra suena igual que la palabra, así que no cambia nada. Con «g» y «w» la voz suele deletrear el nombre de la letra.
   - Qué hacer si M1 lo confirma: escribir el nombre de la letra, por ejemplo "la «y» (ye)" o "la i griega". El DPD, *y*: "Su nombre es femenino: la ye o la i griega".
   - En cualquier caso, es mejor que antes: la voz inglesa leía "why".
   - Se comprueba en el paso 9 de M1 de `05-qa-report.md` de FEAT-002.
2. **No sé si el lector pronuncia las «».** Con algunos niveles de puntuación, el lector puede decir "abre comillas" antes de cada letra, y la explicación se haría más pesada. Se registra en el mismo paso 9. No es una cuestión lingüística.

## Nota para `qa-engineer` (Caso 13 de `01-spec.md`)

El Caso 13 pide que la búsqueda `` `-?[A-Za-z]{1,2}` `` "solo devuelva los sufijos que se decidió conservar". Esa expresión también encuentra las palabras inglesas de dos letras `in`, `of` y `to`, que deben seguir marcadas. Hoy devuelve 12 sufijos y 9 de esas palabras. Hay que leer el Caso 13 como "ninguna letra suelta". Si se ajusta la búsqueda (por ejemplo, `` `[A-Za-z]` `` para las letras), lo decide quien mantiene el spec.

## Cobertura de objetivos

El cambio no toca enunciados, opciones, claves ni objetivos (ver "Verificación del cambio"). Por eso la cobertura de art-2 es la que se aprobó en FEAT-002.

| Objetivo del spec | Ítems que lo cubren |
|---|---|
| FEAT-003, D4 y Caso 13: letras sueltas sin marca de inglés (opción 1) | Las 8 líneas cambiadas: repaso (párrafos 2 y 3), q2 (opción correcta), q9, q10, q11, q12 y q13. Las 14 letras quedan entre «» y no queda ninguna letra suelta marcada como inglés |
| FEAT-002, O3: escribir el comparativo y el superlativo | art-2 q7-q16 (10), sin cambios |
| FEAT-002, O4: elegir la estructura sin calcar el español | art-2 q1-q6 (6), sin cambios |

## Veredicto

- [x] Aprobado (sin bloqueantes ni mayores abiertos): el cambio de H5 en art-2 `e0cffa1e8eb90b4e364915fec0db107ab6235bbb`. Queda abierto H1, menor, que no bloquea y está fuera del alcance de contenido de FEAT-003.
- [ ] Rechazado — corregir: —

Esta aprobación cubre solo la parte lingüística de las letras. Para cerrar el Caso 13 faltan dos cosas que esta revisión no sustituye: el paso 9 de M1, repetido, y la decisión sobre los sufijos. Si un cambio posterior en `content/` produce otro `git hash-object`, esta aprobación deja de valer para lo que cambie.

## Ronda 2

- Fecha: 2026-11-29 · Rama `feat/FEAT-003-identidad-visual`, HEAD `8effc48`. Jonattan incluyó H1 en la feature y `learning-designer` lo aplicó en ese commit.
- Versión revisada (coincide con `git ls-tree HEAD`):

  | Archivo | `git hash-object` |
  |---|---|
  | `content/art-1-museum-or-murals/activity.json` | `d5bf7b2a0804c2ec61ce8b351c0d3edb5bee3867` (antes: `3c80881…`) |
  | `content/art-2-comparatives-superlatives/activity.json` | `52540d939350fcb27691f78365f1a7e161d8c7aa` (antes: `e0cffa1…`) |

- Base de comparación: el padre de `8effc48`. `git diff --stat e029542 8effc48^ -- content/` sale vacío, así que esa base es exactamente la versión aprobada en la ronda 1 (art-1 `3c80881…`, art-2 `e0cffa1…`).

### Verificación

| Comprobación | Método | Resultado |
|---|---|---|
| No cambió nada más | Script en Python sobre el JSON interpretado, antes y después: compara todas las rutas y todos los valores. Para cada campo cambiado, aplica al valor anterior la sustitución `"X"` → `«X»` y comprueba que da el valor nuevo | Las rutas son idénticas (121 campos en art-1 y 168 en art-2). Cambian 7 campos, todos `feedback` en español: art-1 `items[5].options[0]` (q6, 1 par) y art-2 `items[0].options[0]` (q1 "that", 2), `items[0].options[2]` (q1 "then", 2), `items[2].options[1]` (q3 "the most good", 3), `items[3].options[0]` (q4 "of", 1), `items[4].options[1]` (q5 "than", 3) y `items[5].options[0]` (q6, 1). En total son 13 pares, y en todos el único cambio es la sustitución. No cambió ningún campo en inglés ni estructural. El diff de texto tiene 7 líneas cambiadas en cada sentido. Confirma lo que dijo el autor |
| No quedan comillas rectas en español | El mismo script: busca `"`, `“` y `”` en todos los campos en español (título, instrucciones, objetivos, público, retroalimentación y repaso de art-2) | Ninguna. Las únicas comillas rectas están en los enunciados en inglés de art-1, q4 (`What does "realistic" mean in the text?`) y q5 (`What is a "mural"?`). Ahí se conservan, como se recomendó |
| Tipografía de cada cita | El mismo script, sobre las 27 citas entre «» (26 en art-2: las 14 letras y 12 citas; 1 en art-1) | No hay espacios por dentro ni comillas anidadas, y todas están balanceadas. Antes de «» solo hay un espacio. Después del cierre hay espacio o un signo pegado: `,` («más grande que», «el mural más colorido de la ciudad», «prefiero los murales a las pinturas»), `.` («entonces», «la mejor pintora», «que», «me gustan más los murales que las pinturas») y `:` («mejor»). Cumple el DPD, *comillas*, 1: "si lo que sigue a las comillas de cierre es un signo de puntuación, no se deja espacio entre ambos" |
| Esquema | `npm run validate:content` | `Contenido válido: 2 archivo(s) de actividad revisado(s).` (código de salida 0) |

Una nota, sin severidad: en q1 ("then"), «después» y «entonces» son significados. En obras de lingüística, el DPD (*comillas*, 2f) reserva las comillas simples para los significados. En un texto para alumnos, usar un solo tipo de comillas es más claro, y eso es lo que pedía H1. No pido cambiarlo.

### Estado de H1

**Cerrado.** Las letras y las palabras o frases en español que se mencionan van ahora entre las mismas comillas angulares, el tipo que el DPD recomienda "en primera instancia". Las comillas dobles se conservan solo dentro del inglés.

### Hallazgos nuevos

Ninguno: ni bloqueantes, ni mayores, ni menores.

### Para M1

La hipótesis 2 de la ronda 1 (que el lector pronuncie las «») ahora afecta a 27 citas, no a 14. Conviene escucharlo en el paso 9 de M1, junto con la hipótesis 1, que se mantiene: la «y» leída como la conjunción. Las dos siguen sin verificar.

### Veredicto final de la revisión lingüística de FEAT-003

- [x] **Aprobado** (sin bloqueantes ni mayores abiertos): los cambios de contenido de FEAT-003, H5 (`e029542`) y H1 (`8effc48`), sobre art-1 `d5bf7b2a0804c2ec61ce8b351c0d3edb5bee3867` y art-2 `52540d939350fcb27691f78365f1a7e161d8c7aa`. No queda ningún hallazgo abierto.
- [ ] Rechazado — corregir: —
- La casilla "Aprobado" de la sección "Veredicto" ya estaba marcada desde la ronda 1, y sigue marcada. Lo único que cambié fuera de esta sección es la celda "Estado" de H1, que ahora dice "Cerrado en la ronda 2".
- Alcance: esto aprueba solo la parte lingüística del contenido. Para el Caso 13 faltan el paso 9 de M1, repetido, y la decisión sobre los sufijos. Si un cambio posterior en `content/` produce otro `git hash-object`, esta aprobación deja de valer para lo que cambie.
