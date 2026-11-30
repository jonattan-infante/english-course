# EXECUTION-PLAN.md — Plan maestro

Fuente de verdad del estado de features y del catálogo de actividades. Cada
sesión de agente **lee este archivo antes de empezar y lo actualiza antes de terminar.**

> Estados verificados el 2026-11-29 contra GitHub (`gh pr view`, `gh run view`). CI activo en PRs y en `main`.
> Regla: ninguna fila cambia de estado sin evidencia (PR, run, comando, reporte).

## Prioridad 0 — Salud de la línea base

| Ítem | Estado | Evidencia |
|---|---|---|
| Harness fundacional (docs, agentes, plantillas, hook) | `DONE` | Commit `1c02f55` en `main`; aprobado por Jonattan el 2026-11-20 ("Ok con todo") |
| Repo en GitHub (público) | `DONE` | https://github.com/jonattan-infante/english-course — `visibility: PUBLIC`, `main` @ `1c02f55` |
| Esqueleto + gate mecánico | `DONE` (FEAT-001) | PR #1 mergeada en `main` @ `a54c64c`; CI de `main` verde (https://github.com/jonattan-infante/english-course/actions/runs/46197069542) |

## Decisiones abiertas

Cada una se cierra con un ADR. Las que bloquean algo lo indican.

| ID | Decisión | Opciones evaluadas | Bloquea | Evidencia reunida |
|---|---|---|---|---|
| D2 | Origen del audio | TTS del navegador (gratis, calidad variable) · TTS pregenerado con servicio externo (pago) · grabaciones de Jonattan | Actividades de audio | Claude no genera audio |
| D3 | Origen del video | Videos de Jonattan · embeds de terceros (YouTube) · generados | Actividades de video | Claude no genera video |
| D4 | Persistencia del registro de alumnos | Postgres (Neon/Supabase vía Vercel Marketplace) · Redis (Upstash) | Registro de alumnos, ranking (ADR-0005) | Depende de D7 |
| D7 | Identidad para el ranking (el acceso ya es abierto, ADR-0006) | Alias con cuenta (Clerk, Auth.js) · enlace mágico por correo · alias local sin cuenta (sin garantía) | Ranking (ADR-0005), registro de alumnos | Invitaciones de Clerk gratis en todos los planes [no verificado 2026-11-20] |

### Decisiones cerradas

| ID | Decisión | Resultado | Evidencia |
|---|---|---|---|
| D1 | Control de acceso a la app | Abierto, sin restricción; despliegue en `english.jonattan.dev` | `docs/adr/0006-acceso-abierto-y-dominio.md` (Jonattan, 2026-11-29: "Abierto a todo, no importa") |
| D5 | Modalidad competitiva | Asíncrona con ranking | `docs/adr/0005-competitivo-asincrono-con-ranking.md` (Jonattan, 2026-11-29) |
| D6 | Variante de inglés | Americano | `docs/adr/0003-ingles-americano.md` (Jonattan, 2026-11-28) |
| D8 | Idioma de la interfaz | Inglés (interfaz, instrucciones y retroalimentación); README y About en inglés; docs internos en español. Apoyo en español pendiente (FEAT-004) | `docs/adr/0008-interfaz-en-ingles.md` (Jonattan, 2026-11-29: "todo lo escrito debe estar en inglés") |

## Features en vuelo

| Feature | Estado | Rama/PR | Evidencia |
|---|---|---|---|
| FEAT-004 Material didáctico en la unidad de arte | `REVISIÓN` (Entrega 1) | `feat/FEAT-004-material-didactico-arte`, [PR #9](https://github.com/jonattan-infante/english-course/pull/9) | `01-spec.md` aprobado por Jonattan el 2026-11-29 ("Apruebo lo recomendado"): Entrega 1 migración a inglés, Entrega 2 bloques didácticos (P1, P3, art-3); P2 aparte. Diseño en `02-design.md`; ADR-0010 aceptado por Jonattan el 2026-11-29. Entrega 1: `07-review.md` aprobado (rondas 1, 2 y 2b) y `05-qa-report.md` verde (rondas 1 y 2); menores H13, H14 y QA H2 pasan a la Entrega 2 |

## Catálogo de actividades publicadas

Registro de toda actividad mergeada en `main`; la columna "Publicada" dice si ya está
desplegada. Solo se agrega una fila con `07-review` aprobado y `05-qa-report` en verde
(o verde con riesgo aceptado por Jonattan, que se indica en la fila).

| Actividad | Feature | Formato | Nivel | Revisión | QA | Publicada |
|---|---|---|---|---|---|---|
| Lectura: ¿museo o murales? (`art-1-museum-or-murals`) | FEAT-002 | Juego individual (quiz) | A2 | [07-review](docs/features/FEAT-002-arte-y-expresion-creativa/07-review.md) aprobado | [05-qa-report](docs/features/FEAT-002-arte-y-expresion-creativa/05-qa-report.md) verde con riesgo aceptado (M1, M2) | Sí, en https://english.jonattan.dev (desde `f0b65fe`, 2026-11-29) |
| Comparativos y superlativos: comparar arte (`art-2-comparatives-superlatives`) | FEAT-002 | Juego individual (quiz) | A2 | [07-review](docs/features/FEAT-002-arte-y-expresion-creativa/07-review.md) aprobado | [05-qa-report](docs/features/FEAT-002-arte-y-expresion-creativa/05-qa-report.md) verde con riesgo aceptado (M1, M2) | Sí, en https://english.jonattan.dev (desde `f0b65fe`, 2026-11-29) |

## Entregado (verificado — no re-trabajar)

| Feature | Evidencia |
|---|---|
| Harness fundacional | Commit `1c02f55` (firmado) en `main`, publicado el 2026-11-24 |
| Despliegue en https://english.jonattan.dev | Proyecto de Vercel enlazado al repo (cada merge a `main` publica), sin variables de entorno (`envs: []`, sin claves de IA). Deployment de producción `READY` sobre `f0b65fe` y dominio con `misconfigured: false`, verificado el 2026-11-29: inicio y actividades 200, ruta inexistente 404, ninguna URL externa en el HTML, fuentes `woff2` servidas desde el sitio. DNS en Cloudflare, CNAME en modo DNS only (`docs/adr/0006-acceso-abierto-y-dominio.md`, `docs/adr/0009-dns-sin-proxy.md`); el proxy de ADR-0007 provocó un bucle de redirecciones y se retiró el 2026-11-29 |
| FEAT-003 Identidad visual «Mosaico» y agentes `ui-designer` y `game-designer` | PR #5 (merge `f0b65fe`, 2026-11-29), CI verde en `main` (https://github.com/jonattan-infante/english-course/actions/runs/46293510539); revisión en `docs/features/FEAT-003-identidad-visual/07-review.md`, QA en `05-qa-report.md` (ronda 3 en verde; M1 y M2 por declaración de Jonattan); done declarado por Jonattan ("Si me gusta, aunque le falta material didactico" y "mergealo tu", 2026-11-29) |
| FEAT-002 Primer motor (quiz) y actividades de arte | PR #4 (merge `e70c564`, 2026-11-29), CI verde en `main` (https://github.com/jonattan-infante/english-course/actions/runs/46279246333); revisión en `docs/features/FEAT-002-arte-y-expresion-creativa/07-review.md`, QA en `05-qa-report.md`; done declarado por Jonattan ("Mérgeala y arranca FEAT-003", 2026-11-29) |
| FEAT-001 Esqueleto y gate | PR #1 (merge `a54c64c`, 2026-11-28), CI verde en `main` (https://github.com/jonattan-infante/english-course/actions/runs/46197069542); QA en `docs/features/FEAT-001-esqueleto-y-gate/05-qa-report.md`; done declarado por Jonattan ("Hazlo tú", 2026-11-28) |

## Riesgos y deuda conocida

- **Repo y app públicos** (ADR-0006): todo lo que esté en git es público.
  Mitigación: límite duro 3 de `CLAUDE.md`; la app no muestra datos personales.
- **Derechos de autor del material base**: si Jonattan aporta material ajeno
  (libros, canciones, videos), no se versiona; se referencia por enlace y las
  actividades usan contenido original inspirado en él.
- **La app de Vercel en GitHub tiene acceso restringido a repos elegidos**: Jonattan
  autorizó `english-course` el 2026-11-29 y el deploy automático funciona. Un repo nuevo
  necesita la misma autorización.
- **DNS en Cloudflare sin proxy** (ADR-0009): reactivar el proxy exige el modo SSL/TLS
  "Full (strict)"; con "Flexible" el sitio entra en un bucle de redirecciones (pasó el
  2026-11-29, entre las 20:27 y las 21:38 UTC aproximadamente).
- **La clave de respuestas llega al navegador** (corrección local, ADR-0001): aceptable
  mientras no haya puntajes; el ranking (R10) obliga a revisarlo con D7 y D4.
- **Clave SSH con passphrase en el `ssh-agent` de systemd**: se vacía con cada
  reinicio; el push y la firma de commits fallan hasta correr `ssh-add`.

## Backlog (sin arrancar)

- Endurecer `check:deps` (H13-H16 de FEAT-001, aceptados por Jonattan el
  2026-11-28): prohibir o recorrer workspaces, aceptar solo rangos semver del
  registro, validar `approvedIn` en el propio chequeo, solo `.json` en `content/`.
- Hoja de ruta acordada con Jonattan el 2026-11-29 ("Didáctico, luego juego"; ranking asíncrono):
  1. FEAT-004 material didáctico en la unidad de arte: bloque no evaluado (R7, con ADR que
     amplíe ADR-0004), presentación antes de practicar (P1) y escritura guiada con modelo
     (P3); repasar los fallados + art-3 (P2) si cabe. Propuestas de `learning-designer`.
  2. FEAT-005 primer juego con historia (`game-designer`), con puntaje local listo para ranking;
     reutiliza el bloque no evaluado para las escenas.
  3. Cerrar D7 (identidad para el ranking) y D4 (persistencia) con ADRs. D1 y el despliegue
     ya están resueltos (ADR-0006, ADR-0007).
  4. Ranking asíncrono (ADR-0005), con validación del puntaje en el servidor o riesgo aceptado.
- Cerrar D2 y D3 con ADRs (audio y video).
- `.claude/rules/` por path (`content/**`, `src/engines/**`) cuando exista código.
- Hook de pre-flight que corra el gate antes de commitear.

## Cómo se agrega una feature

1. Invocar `/nueva-actividad` (contenido) o copiar `docs/features/TEMPLATE/` a
   `docs/features/FEAT-XXX-slug/` (plataforma).
2. Agregar fila en "Features en vuelo" con estado `ESPEC`.
3. Estados: `ESPEC` → `DISEÑO` → `PRODUCCIÓN` → `REVISIÓN` (PR) → `DONE`.
   Un estado solo avanza con evidencia; `DONE` lo declara Jonattan.
