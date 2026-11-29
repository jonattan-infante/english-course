# claude-progress.md — Bitácora de sesiones de desarrollo

Continuidad entre sesiones de agente. **Leer al inicio, actualizar al final.**
La sesión nueva confía en lo escrito solo si dice cómo se verificó.

## Estado verificado actual

- Rama base: `main` @ `e70c564` (merge de PR #4, FEAT-002) en
  https://github.com/jonattan-infante/english-course (público), verificado con
  `gh pr view 4` (`MERGED 2026-11-29T15:35:09Z`); CI verde en `main` sobre `e70c564`
  (https://github.com/jonattan-infante/english-course/actions/runs/46279246333).
- FEAT-001 y FEAT-002 `DONE`. Dos actividades A2 en el catálogo, sin desplegar.
  ADR-0001 a ADR-0004 aceptados.
- Riesgo aceptado: M1 (lector de pantalla) y M2 (móvil real) de FEAT-002 aplazadas a FEAT-003.
- Decisiones abiertas: D1–D5 en `EXECUTION-PLAN.md`.
- Material base de FEAT-002: copia local ignorada en `materials/private/FEAT-002/`.

## Próximo paso

FEAT-003 identidad visual en la rama `feat/FEAT-003-identidad-visual`: agente nuevo
`ui-designer`, maquetas para que Jonattan elija dirección, luego M1, M2 y H5.

---

## Historial (más reciente primero)

### 2026-11-29 — Cierre de FEAT-002

- PR #4 mergeada con merge commit (`e70c564`); los 11 SHAs citados en los reportes
  están en `main` (`git merge-base --is-ancestor`). CI verde en `main`.
- Done de FEAT-002: Jonattan pidió el merge y arrancar FEAT-003 ("Mérgeala y arranca FEAT-003").

### 2026-11-28 a 2026-11-29 — FEAT-002 primer motor y actividades de arte

- Material base: taller "Art and Creative Expression" (A2.2), ajeno; copia local fuera
  de git. El enlace de Drive no se publica.
- `learning-designer` propuso el spec y Jonattan lo aprobó con las opciones recomendadas;
  `software-engineer` diseñó e implementó el motor `quiz` (ADR-0004, sin dependencias nuevas).
- Revisión lingüística: rechazada en ronda 1 (H1-H2 mayores); ronda 2 cerró H1-H8;
  como el autor adoptó textos del auditor, una instancia independiente los revisó
  (H9-H11 menores); ronda 3 aprobada. QA: rojo en ronda 1 (H1 Media: un test de
  FEAT-001 perdió cobertura al migrar fixtures), verde con riesgo aceptado en ronda 3.
- Decisiones de Jonattan: pruebas sin Playwright (opción A), ADR-0004, aplicar
  menores, aceptar el cambio de aserción del Caso 14, límite de 120 palabras solo en
  español, M1 y M2 aplazadas a FEAT-003 tras ver que la interfaz "está muy fea".
- Aprendizajes: (1) faltaba un rol de diseño visual: nadie tenía la estética y ningún
  criterio la evaluaba. (2) Un revisor que propone redacciones literales no puede
  aprobarlas; pedir al autor redacción propia evita la revisión extra. (3) Migrar
  fixtures puede vaciar un test sin tocar su aserción: QA lo detectó con mutaciones.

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
