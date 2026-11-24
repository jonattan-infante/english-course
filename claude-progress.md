# claude-progress.md — Bitácora de sesiones de desarrollo

Continuidad entre sesiones de agente. **Leer al inicio, actualizar al final.**
La sesión nueva confía en lo escrito solo si dice cómo se verificó.

## Estado verificado actual

- Rama base: `main` @ `1c02f55` en https://github.com/jonattan-infante/english-course
  (público), verificado con `git ls-remote origin main` el 2026-11-24.
- Rama en curso: `feat/FEAT-001-esqueleto-y-gate`.
- Build/gate: no existe todavía (llega con FEAT-001).
- Baseline: harness fundacional aprobado por Jonattan (2026-11-20).
- Decisiones abiertas: D1–D6 en `EXECUTION-PLAN.md`.

## Próximo paso

FEAT-001: `software-engineer` implementa esqueleto + gate según
`docs/features/FEAT-001-esqueleto-y-gate/01-spec.md`; luego `qa-engineer` escribe
`05-qa-report.md`. El Caso 4 (deploy) requiere que Jonattan autorice el repo en
la app de Vercel en GitHub.

---

## Historial (más reciente primero)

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
