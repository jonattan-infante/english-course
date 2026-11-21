# ARCHITECTURE.md — english-course

Principios, límites y direcciones de dependencia. Router, no enciclopedia. Si una
regla de aquí se viola con frecuencia, la corrección es un guardrail mecánico
(validación de esquema, test, hook), no más prosa.

> Estado al 2026-11-20: **no existe código todavía**. El stack de abajo es la
> propuesta que se confirma en FEAT-001 (`02-design.md` → ADR si se acepta).

## Flujo de punta a punta

```
 DESARROLLO (Claude Code, cubierto por la suscripción)          PRODUCCIÓN (Vercel)
 ┌──────────────────────────────────────────────────────┐      ┌─────────────────────┐
 │ Jonattan: tema + material base  →  00-brief          │      │ App Next.js         │
 │ learning-designer: spec + recomendaciones → 01-spec  │      │  - lee content/     │
 │ Jonattan aprueba alcance                             │      │  - motores de juego │
 │ learning-designer: contenido  → content/<actividad>  │ git  │  - sin API key      │
 │ software-engineer: motor nuevo si hace falta         │ ───► │                     │
 │ language-auditor → 07-review   qa-engineer → 05-qa   │  PR  │ Registro de alumnos │
 └──────────────────────────────────────────────────────┘      │  (pendiente D1, D4) │
                                                               └─────────────────────┘
```

## Stack propuesto (a confirmar en FEAT-001)

| Pieza | Propuesta | Por qué |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Despliegue nativo en Vercel; páginas estáticas para contenido pregenerado |
| Contenido | Archivos JSON en `content/` validados con esquema (Zod) | El esquema es el juez mecánico de que cada actividad tiene nivel, objetivo, clave de respuestas |
| Tests | Vitest (lógica de juegos y esquemas) + Playwright (flujo en móvil) | Cubren los casos de los specs |
| Hosting | Vercel (Hobby mientras alcance) | Pedido por Jonattan |
| Auth | Pendiente (D1) | — |
| Persistencia | Pendiente (D4) | Solo se necesita para el registro de alumnos |

## Dominios

```
src/
  content-schema/   Esquemas de actividad (fuente de verdad de la forma del contenido)
  engines/          Motores de juego reutilizables (quiz, matching, fill-in, listening…)
  app/              Rutas y páginas; compone engines + content
content/            Actividades pregeneradas (datos, no código), una carpeta por actividad
docs/features/      Trabajo por feature (brief → spec → diseño → QA → revisión)
```

Un **motor** es código genérico (p. ej. "quiz de opción múltiple"); una
**actividad** es contenido que usa un motor. La mayoría de los briefs deberían
producir solo contenido; un motor nuevo es la excepción y requiere `02-design.md`.

## Direcciones de dependencia permitidas

- `app/` → puede depender de `engines/` y `content-schema/`.
- `engines/` → puede depender de `content-schema/`. **Nunca** de `app/` ni de una actividad concreta.
- `content/` → solo datos; se valida contra `content-schema/`. Nunca contiene lógica.
- Ningún módulo llama a la API de Anthropic en tiempo de ejecución (ADR-0001).

## Límites duros

1. Contenido pregenerado; sin API key de Anthropic en producción — ADR-0001.
2. Un motor nunca conoce una actividad concreta (cero `if (id === "...")`).
3. Toda actividad valida contra el esquema en el gate (nivel CEFR, objetivo, público, clave de respuestas).
4. Nada privado en el repo público: secretos en variables de entorno de Vercel; datos de alumnos solo en la persistencia (D4); material ajeno fuera de git.
5. Audio con transcripción y video con subtítulos, verificados por el esquema.

## Preocupaciones transversales y sus puntos de entrada

| Preocupación | Punto de entrada | Detalle |
|---|---|---|
| Calidad lingüística y pedagógica | `language-auditor` | `docs/standards/calidad-contenido.md` |
| Calidad funcional y accesibilidad | `qa-engineer` | `docs/features/TEMPLATE/05-qa-report.md` |
| Forma del contenido | `src/content-schema/` (FEAT-001) | Esquema Zod |
| Control de acceso | Pendiente (D1) | `EXECUTION-PLAN.md` → decisiones abiertas |
| Secretos | Variables de entorno de Vercel | Nunca en git |

## Verificación (el juez mecánico)

Pendiente de FEAT-001. Gate objetivo: `lint` + `typecheck` + validación de
esquema de todo `content/` + tests unitarios + build. El mismo gate corre en CI
(GitHub Actions) y en local.

## Decisiones registradas

- **ADRs**: `docs/adr/` — numerados, insert-once.
- **Diseño por feature**: `docs/features/FEAT-XXX/02-design.md`; si la decisión
  restringe el futuro, se promueve a ADR.
