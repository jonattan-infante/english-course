# EXECUTION-PLAN.md — Plan maestro

Fuente de verdad del estado de features y del catálogo de actividades. Cada
sesión de agente **lee este archivo antes de empezar y lo actualiza antes de terminar.**

> Estados verificados el 2026-11-28 contra GitHub (`gh pr checks 1`, `gh run view`). CI activo en PRs.
> Regla: ninguna fila cambia de estado sin evidencia (PR, run, comando, reporte).

## Prioridad 0 — Salud de la línea base

| Ítem | Estado | Evidencia |
|---|---|---|
| Harness fundacional (docs, agentes, plantillas, hook) | `DONE` | Commit `1c02f55` en `main`; aprobado por Jonattan el 2026-11-20 ("Ok con todo") |
| Repo en GitHub (público) | `DONE` | https://github.com/jonattan-infante/english-course — `visibility: PUBLIC`, `main` @ `1c02f55` |
| Esqueleto + gate mecánico | `REVISIÓN` (FEAT-001) | QA ronda 3 apto para PR (`05-qa-report.md`); PR en `feat/FEAT-001-esqueleto-y-gate` |

## Decisiones abiertas

Cada una se cierra con un ADR. Las que bloquean algo lo indican.

| ID | Decisión | Opciones evaluadas | Bloquea | Evidencia reunida |
|---|---|---|---|---|
| D1 | Control de acceso a la app | Clerk por invitación · Auth.js + lista de emails · contraseña compartida | Registro de alumnos, juegos competitivos | Vercel Password Protection: no disponible en Hobby, USD 20/mes/proyecto en Pro ([Vercel](https://vercel.com/docs/deployment-protection/usage-and-pricing), act. 2026-09-15). Invitaciones de Clerk gratis en todos los planes; si el modo invite-only exige plan pago: [no verificado 2026-11-20] |
| D2 | Origen del audio | TTS del navegador (gratis, calidad variable) · TTS pregenerado con servicio externo (pago) · grabaciones de Jonattan | Actividades de audio | Claude no genera audio |
| D3 | Origen del video | Videos de Jonattan · embeds de terceros (YouTube) · generados | Actividades de video | Claude no genera video |
| D4 | Persistencia del registro de alumnos | Postgres (Neon/Supabase vía Vercel Marketplace) · Redis (Upstash) | Registro de alumnos | Depende de D1 |
| D5 | Modalidad competitiva | Asíncrona (rankings) · en vivo (requiere servicio de tiempo real; las funciones de Vercel no mantienen websockets) | Juegos competitivos | — |
| D6 | Variante de inglés | Americano · británico · ambos marcados | Auditoría lingüística consistente | — |

## Features en vuelo

| Feature | Estado | Rama/PR | Evidencia |
|---|---|---|---|
| FEAT-001 Esqueleto y gate | `REVISIÓN` | PR #1 (https://github.com/jonattan-infante/english-course/pull/1) | 3 rondas de QA; H1-H12 cerrados, H13-H16 aceptados por Jonattan (2026-11-28); ADR-0002 aceptado; CI verde en `98d5edc` (https://github.com/jonattan-infante/english-course/actions/runs/46196572413) |

## Catálogo de actividades publicadas

Registro de toda actividad que llegó a producción. Solo se agrega una fila con
`07-review` aprobado y `05-qa-report` en verde.

| Actividad | Feature | Formato | Nivel | Revisión | QA | Publicada |
|---|---|---|---|---|---|---|

## Entregado (verificado — no re-trabajar)

| Feature | Evidencia |
|---|---|
| Harness fundacional | Commit `1c02f55` (firmado) en `main`, publicado el 2026-11-24 |

## Riesgos y deuda conocida

- **Repo público vs acceso restringido**: el control de acceso protege la app, no
  el repo. Todo lo que esté en git es público. Mitigación: límite duro 3 de `CLAUDE.md`.
- **Derechos de autor del material base**: si Jonattan aporta material ajeno
  (libros, canciones, videos), no se versiona; se referencia por enlace y las
  actividades usan contenido original inspirado en él.
- **Sin gate mecánico hasta FEAT-001**: mientras tanto, la única verificación es la
  rúbrica de `docs/standards/calidad-contenido.md` aplicada por `language-auditor`.
- **La app de Vercel en GitHub tiene acceso restringido a repos elegidos**
  (`git_namespaces`: `jonattan-infante`, `isAccessRestricted: true`, verificado
  2026-11-24). Cuando se decida desplegar, hay que autorizar `english-course`
  en esa app para que funcione el deploy automático.
- **Clave SSH con passphrase en el `ssh-agent` de systemd**: se vacía con cada
  reinicio; el push y la firma de commits fallan hasta correr `ssh-add`.

## Backlog (sin arrancar)

- Endurecer `check:deps` (H13-H16 de FEAT-001, aceptados por Jonattan el
  2026-11-28): prohibir o recorrer workspaces, aceptar solo rangos semver del
  registro, validar `approvedIn` en el propio chequeo, solo `.json` en `content/`.
- Despliegue en Vercel (ex Caso 4 de FEAT-001): diferido por Jonattan el
  2026-11-24. Requiere autorizar el repo en la app de Vercel en GitHub.
- FEAT-002 Primer motor de juego individual + primera actividad (tema a definir por Jonattan).
- Cerrar D1–D6 con ADRs (D6 y D1 primero: desbloquean auditoría y registro).
- `.claude/rules/` por path (`content/**`, `src/engines/**`) cuando exista código.
- Hook de pre-flight que corra el gate antes de commitear.
- CI en GitHub Actions con el mismo gate.

## Cómo se agrega una feature

1. Invocar `/nueva-actividad` (contenido) o copiar `docs/features/TEMPLATE/` a
   `docs/features/FEAT-XXX-slug/` (plataforma).
2. Agregar fila en "Features en vuelo" con estado `ESPEC`.
3. Estados: `ESPEC` → `DISEÑO` → `PRODUCCIÓN` → `REVISIÓN` (PR) → `DONE`.
   Un estado solo avanza con evidencia; `DONE` lo declara Jonattan.
