# CLAUDE.md — english-course

Plataforma de material alternativo para aprender inglés (juegos individuales y
competitivos, audio, video) dirigida a adultos hispanohablantes. Jonattan aporta
el tema y el material base; los agentes recomiendan, producen, auditan y
garantizan la calidad. Despliegue en Vercel con contenido pregenerado.

Este archivo es un router: resumen, límites duros y enlaces. El detalle vive en
los documentos enlazados. Mantenerlo por debajo de ~100 líneas.

## Antes de empezar una sesión

1. Leer `claude-progress.md` → "Estado verificado actual" y "Próximo paso"
   (el hook de `SessionStart` los inyecta; si no aparecen, leerlo a mano).
2. Leer `EXECUTION-PLAN.md` → qué está en vuelo y qué decisiones siguen abiertas.
3. Cargar contexto según la tarea:
   - Material nuevo o cambio de contenido → skill `/nueva-actividad` + `docs/standards/calidad-contenido.md`.
   - Código o infraestructura → `ARCHITECTURE.md` + `docs/adr/`.
   - Interfaz o aspecto visual → agente `ui-designer` + `docs/standards/diseno-visual.md`.
   - Juegos e historias → agente `game-designer` + ADR-0005 (competitivo asíncrono con ranking).
   - Producto, público o alcance → `PRODUCT.md`.
4. Al cerrar: checklist de fin de sesión en `claude-progress.md`.

## Mapa de documentos

| Documento | Para qué |
|---|---|
| `PRODUCT.md` | Por qué existe, para quién, qué NO es, vocabulario desambiguado |
| `ARCHITECTURE.md` | Stack, dominios, dependencias permitidas, verificación |
| `EXECUTION-PLAN.md` | Estado de features con evidencia, decisiones abiertas, backlog |
| `claude-progress.md` | Bitácora de sesiones de desarrollo y próximo paso |
| `AGENTS.md` | Catálogo de agentes (maker/checker) y flujo por feature |
| `docs/standards/calidad-contenido.md` | Rúbrica de calidad lingüística y pedagógica |
| `docs/standards/diseno-visual.md` | Principios visuales, requisitos V1-V8 e identidad vigente |
| `docs/features/TEMPLATE/` | Plantillas por feature (brief, spec, diseño, QA, revisión) |
| `docs/adr/` | Decisiones durables, numeradas, insert-once |

## Límites duros (no negociables)

1. **Nada se publica sin doble revisión**: `language-auditor` (07-review) y
   `qa-engineer` (05-qa-report), ambos distintos al autor. El autor nunca se aprueba.
2. **Sin API key de Anthropic en producción** (ADR-0001). El contenido se genera
   y audita en desarrollo con Claude Code; Vercel sirve contenido estático revisado.
3. **Repo público: nada privado en git.** Sin secretos, sin datos de alumnos, sin
   material base con derechos de autor (se referencia por enlace o vive fuera del repo).
4. **Toda actividad declara** nivel CEFR (A1–C2), objetivo(s) de aprendizaje y
   público. Sin esos tres campos no pasa el gate.
5. **La app va en inglés: interfaz, instrucciones y contenido** (ADR-0008), con
   instrucciones a nivel igual o inferior al CEFR de la actividad. Docs internos en español.
6. **Accesibilidad mínima**: audio con transcripción, video con subtítulos,
   juegos usables en móvil y con teclado.
7. **Un estado del plan solo avanza con evidencia** (PR, comando, reporte).
8. **Jonattan aprueba el alcance (01-spec) antes de producir y declara "done".**
   Los agentes presentan resultado y evidencia; no se autodeclaran terminados.
9. **Decisiones durables → ADR** en `docs/adr/`. Un ADR aplicado no se edita;
   se reemplaza con uno nuevo.
10. **Hallazgos de revisores se verifican** contra el contenido o el código antes
    de aplicarse: los revisores también alucinan.

## Git

- Rama base: `main`. Ramas: `feat/FEAT-XXX-slug`, `fix/...`, `docs/...`, `chore/...`.
- Conventional Commits en imperativo y minúsculas. Merge a `main` vía PR.
- Cuenta GitHub: `jonattan-infante`.

## Comandos

Node 26.x y npm (`package.json` → `engines`).

| Comando | Para qué |
|---|---|
| `npm ci` | Instalar dependencias exactas del lockfile |
| `npm run dev` | App en local (http://localhost:3000) |
| `npm run gate` | Juez mecánico: lista blanca de dependencias, guardrail ADR-0001 (fuente y build), validación de `content/`, lint, typecheck, tests y build. Debe terminar en 0 antes de entregar; CI corre el mismo |
| `npm run validate:content` | Solo el esquema sobre `content/` (dice archivo y campo) |
| `npm run check:deps` | Solo la lista blanca: una dependencia nueva se aprueba en `scripts/approved-dependencies.json` con motivo. Ningún SDK de IA (ADR-0001) |

Pasos del gate y qué verifica cada uno: `ARCHITECTURE.md` → "Verificación".
La calidad lingüística no es mecánica: sigue siendo la rúbrica.
