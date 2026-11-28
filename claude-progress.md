# claude-progress.md — Bitácora de sesiones de desarrollo

Continuidad entre sesiones de agente. **Leer al inicio, actualizar al final.**
La sesión nueva confía en lo escrito solo si dice cómo se verificó.

## Estado verificado actual

- Rama base: `main` @ `1c02f55` en https://github.com/jonattan-infante/english-course
  (público), verificado con `git ls-remote origin main` el 2026-11-24.
- Rama en curso: `feat/FEAT-001-esqueleto-y-gate` con PR abierta a `main`.
- Gate: `npm run gate` (8 pasos) en 0 en clon limpio según QA ronda 3 sobre
  `6dde289` (`docs/features/FEAT-001-esqueleto-y-gate/05-qa-report.md`).
  CI: verde en PR #1 sobre `98d5edc`, los 8 pasos en el log (https://github.com/jonattan-infante/english-course/actions/runs/46196572413).
- ADR-0002 (stack + lista blanca de dependencias) aceptado por Jonattan el 2026-11-28.
- Decisiones abiertas: D1–D6 en `EXECUTION-PLAN.md`.

## Próximo paso

Jonattan revisa la PR de FEAT-001 (con CI verde) y la mergea; tras su "done":
FEAT-001 a `DONE` en el plan y elegir el tema de FEAT-002 (primer motor + actividad).
Antes de FEAT-002 conviene cerrar D6 (variante de inglés).

---

## Historial (más reciente primero)

### 2026-11-24 a 2026-11-28 — FEAT-001 esqueleto y gate

- `software-engineer` implementó; `qa-engineer` verificó en 3 rondas (maker y
  checker separados). Commits `05fd550`, `99776d5`, `6dde289`; reportes de QA
  `d6f5dfc`, `e5ca88b`, `d26816e`.
- Ronda 1: H1-H7 (guardrail solo veía `@anthropic-ai/` y `src/`, 404 en inglés).
  Ronda 2: H8-H12 (Claude vía Vercel AI Gateway pasaba el gate). Ronda 3: lista
  blanca de dependencias por decisión de Jonattan; quedan H13-H16 aceptados.
- Decisiones de Jonattan: Caso 4 (despliegue) diferido (2026-11-24); lista
  blanca de dependencias; H13-H16 al backlog; ADR-0002 aceptado (2026-11-28).
- Incidente: con la cuota del scratchpad llena, QA creó por error un archivo de
  prueba en el repo real; lo detectó y lo borró (verificado: `src/app/api` no
  existe). Mitigación: borrar copias de trabajo grandes del scratchpad entre rondas.
- Aprendizaje: perseguir proveedores con lista negra no converge; la lista blanca
  cierra por estructura. Cada ronda maker+QA costó ~400-600 mil tokens de subagentes.

### 2026-11-24 — Publicación del harness y arranque de FEAT-001

- Commit firmado `1c02f55` (harness, 23 archivos) y push a `main` del repo
  público `jonattan-infante/english-course` (`gh repo view`: `visibility: PUBLIC`).
- Bloqueos resueltos: token de `gh` inválido (Jonattan reautenticó) y clave SSH
  con passphrase fuera del agente (Jonattan corrió `ssh-add`).
- Corrección: la hipótesis de que Vercel estaba enlazado a otra cuenta de GitHub
  era falsa; el ID `8558872` es la instalación en `jonattan-infante`, con acceso
  restringido a repos elegidos.
- Hallazgo del harness: el hook mostró "sin commits" porque no se actualizó este
  archivo tras el commit. Regla: actualizar la bitácora en el mismo commit que
  cambia el estado.

### 2026-11-20 — Harness fundacional

- Creados: `CLAUDE.md`, `PRODUCT.md`, `ARCHITECTURE.md`, `EXECUTION-PLAN.md`,
  `AGENTS.md`, 4 agentes en `.claude/agents/`, skill `/nueva-actividad`, hook
  `SessionStart`, rúbrica de calidad, plantillas de feature, ADR-0001, spec de FEAT-001.
- Decisiones de Jonattan en la sesión: contenido pregenerado (ADR-0001); público
  adultos hispanohablantes; "registro de actividades" = registro por alumno;
  control de acceso queda abierto (D1).
- Hechos verificados con fuente:
  - La suscripción de Claude no incluye uso de la API; Max, Ultra y Team traen
    créditos mensuales de API ([soporte de Claude, art. 9876003](https://support.claude.com/en/articles/9876003)).
  - Vercel Password Protection no está disponible en Hobby; en Pro cuesta USD 20
    por mes y proyecto ([Vercel docs](https://vercel.com/docs/deployment-protection/usage-and-pricing), act. 2026-09-15).
- Riesgos abiertos: repo público vs acceso restringido; derechos de autor del material base.

## Checklist de fin de sesión

1. Actualizar "Estado verificado actual" y "Próximo paso".
2. Actualizar estados + evidencia en `EXECUTION-PLAN.md` (incluido el catálogo de actividades).
3. Registrar riesgos o bloqueos nuevos.
4. Working tree limpio: commitear o descartar; nada de archivos sueltos en raíz.
5. Si hubo código: gate corrido con evidencia, o el motivo anotado.
