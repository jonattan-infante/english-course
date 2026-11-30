# ADR-0008 — Interfaz e instrucciones en inglés

- Estado: **Aceptado**
- Fecha: 2026-11-29
- Decide: Jonattan (reemplaza el límite duro 5 de `CLAUDE.md`, "interfaz e
  instrucciones en español", y la regla equivalente de la rúbrica y de los agentes)

## Contexto

Desde el inicio, la app tuvo la interfaz, las instrucciones y la retroalimentación en
español, y el inglés solo en el contenido de aprendizaje (límite duro 5; ADR-0004
define cómo se marca el inglés dentro de un texto en español). Al arrancar FEAT-004,
Jonattan pidió: "apunta que todo lo escrito debe estar en inglés" (2026-11-29). Ante la
pregunta de a qué se aplica, eligió dos alcances: "Interfaz de la app" (instrucciones,
botones y retroalimentación) y "README y About del repo". Descartó "Todo el repo": la
documentación interna (specs, ADRs, agentes, `CLAUDE.md`) sigue en español.

## Decisión

1. **La app se escribe en inglés:** títulos, instrucciones, botones, retroalimentación,
   repasos, mensajes de error y páginas de la plataforma.
2. **La cara pública del repo va en inglés:** `README.md` y el About de GitHub.
3. **La documentación interna sigue en español.**

## Consecuencias

- **Público sin cambios:** adultos hispanohablantes. Las instrucciones se escriben en
  un inglés claro y simple, a un nivel igual o inferior al CEFR declarado de la
  actividad, para que un alumno A2 sepa qué hacer sin ayuda.
- **Apoyo en español, pendiente:** si se admite apoyo puntual en español (glosas de
  vocabulario, explicaciones de gramática) lo plantea el spec de FEAT-004 como duda, y
  lo decide Jonattan. Mientras no se decida, el contenido nuevo va todo en inglés.
- **Marcado de idioma (ADR-0004):** el documento pasa a `lang="en"`, y lo que quede en
  español (si se admite) necesita `lang="es"`. El mecanismo lo diseña FEAT-004
  (`02-design.md`); si cambia el contrato de contenido, un ADR nuevo reemplaza la parte
  de marcado de ADR-0004.
- **Migración:** art-1, art-2 y los textos de la plataforma (inicio, botones, 404)
  están hoy en español. Se migran en FEAT-004 o en una feature aparte, según lo que
  apruebe Jonattan en el spec. Hasta entonces, la app publicada sigue en español.
- **Identidad visual:** la sección "Identidad vigente" de
  `docs/standards/diseno-visual.md` describe componentes pensados para texto en
  español (ficha del inglés dentro de un texto en español, repaso en español);
  `ui-designer` la actualiza al implementar.
- **Rúbrica y agentes:** `docs/standards/calidad-contenido.md` (criterio 4),
  `learning-designer`, `language-auditor`, `game-designer`, `software-engineer` y
  `ui-designer` pasan a exigir la interfaz en inglés.
