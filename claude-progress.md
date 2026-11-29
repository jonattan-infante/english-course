# claude-progress.md — Bitácora de sesiones de desarrollo

Continuidad entre sesiones de agente. **Leer al inicio, actualizar al final.**
La sesión nueva confía en lo escrito solo si dice cómo se verificó.

## Estado verificado actual

- Rama base: `main` @ `a54c64c` (merge de PR #1, FEAT-001) en
  https://github.com/jonattan-infante/english-course (público), verificado con
  `git log` y `gh pr view 1` (`MERGED 2026-11-28T22:31:18Z`).
- Gate: `npm run gate` (8 pasos); CI verde en `main` sobre `a54c64c` (https://github.com/jonattan-infante/english-course/actions/runs/46197069542).
- FEAT-001 `DONE`. ADR-0001 y ADR-0002 aceptados.
- Decisiones abiertas: D1–D5 en `EXECUTION-PLAN.md`. D6 cerrada: inglés americano (ADR-0003).

## Próximo paso

Jonattan elige el tema de FEAT-002 (primer motor de juego + primera actividad,
vía `/nueva-actividad`).

---

## Historial (más reciente primero)

### 2026-11-28 — D6 cerrada: inglés americano

- Jonattan eligió inglés americano. ADR-0003; actualizados `PRODUCT.md`, la rúbrica,
  la plantilla `07-review.md` y los agentes `language-auditor` y `learning-designer`.

### 2026-11-28 — Cierre de FEAT-001

- PR #1 mergeada con merge commit (`a54c64c`) para conservar los SHAs citados en
  los reportes de QA; verificado con `git merge-base --is-ancestor` (8 SHAs en `main`).
- Rama `feat/FEAT-001-esqueleto-y-gate` borrada en local y en el remoto.
- CI verde en la PR (`98d5edc`, `e4b9e9f`) y en `main` (`a54c64c`).
- Done de FEAT-001: Jonattan delegó el merge y el cierre ("Hazlo tú").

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
