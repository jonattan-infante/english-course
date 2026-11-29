# ADR-0005 — Modalidad competitiva: asíncrona con ranking

- Estado: **Aceptado**
- Fecha: 2026-11-29
- Decide: Jonattan (cierra la decisión abierta D5)

## Contexto

Jonattan pidió juegos competitivos con historia (2026-11-29, tras ver FEAT-003: "falta
más. Un juego, algo competitivo"). D5 ofrecía tres modalidades. Hoy la app no tiene
cuentas (D1), persistencia (D4) ni despliegue (diferido desde 2026-11-24), y la
corrección corre en el navegador contra la clave pregenerada (ADR-0001, ADR-0004).

## Decisión

Los juegos competitivos son **asíncronos con ranking**: cada alumno juega cuando quiere
y su mejor puntaje entra en una tabla compartida con los demás alumnos invitados.

## Alternativas evaluadas

| Alternativa | Por qué no |
|---|---|
| Local por turnos (2-4 jugadores en un dispositivo) | No necesitaba servidor, pero no permite competir a distancia, que es lo que Jonattan eligió |
| En vivo (misma partida simultánea) | Exige un servicio de tiempo real además de D1 y D4 (las funciones de Vercel no mantienen websockets); la más cara y lenta |

## Consecuencias

- **Dependencias:** el ranking necesita D1 (identidad de cada alumno), D4 (dónde se
  guardan los puntajes) y el despliegue en Vercel. Se cierran antes de la feature del
  ranking; un juego puede construirse antes con puntaje local, diseñado para enchufarse
  al ranking después.
- **Confianza del puntaje:** con la clave en el navegador, un alumno puede ver las
  respuestas o enviar un puntaje falso. La feature del ranking decide cómo validarlo
  en el servidor (por ejemplo, corregir allí las respuestas enviadas) o deja el riesgo
  aceptado por escrito.
- **Privacidad:** en la tabla se muestra un alias, no el nombre real ni el correo. Los
  datos de alumnos viven en la base de datos, nunca en el repo (límite duro 3).
- **ADR-0001 sigue vigente:** el ranking guarda y ordena puntajes; no genera contenido
  ni llama a modelos de IA.
- **Diseño de juego:** sin puntuar velocidad salvo que el spec lo justifique, para no
  castigar a quien lee despacio (`.claude/agents/game-designer.md`).
