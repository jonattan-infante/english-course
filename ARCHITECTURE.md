# ARCHITECTURE.md — english-course

Principios, límites y direcciones de dependencia. Router, no enciclopedia. Si una
regla de aquí se viola con frecuencia, la corrección es un guardrail mecánico
(validación de esquema, test, hook), no más prosa.

> Estado al 2026-11-29: esqueleto de la app y gate mecánico implementados en
> FEAT-001; primer motor (`src/engines/quiz/`) en FEAT-002. El stack de abajo está
> registrado en ADR-0002 (aceptado por Jonattan el 2026-11-28), el contrato de
> ítems en ADR-0004 y el marcado de idioma con la interfaz en inglés en ADR-0010
> (FEAT-004, Entrega 1).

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

## Stack (confirmado en FEAT-001; ADR-0002 propuesto)

| Pieza | Elección | Por qué |
|---|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript 5.9 | Despliegue nativo en Vercel; páginas estáticas para contenido pregenerado |
| Runtime | Node 26.x (`engines.node`) + npm | LTS activa y versión por defecto de Vercel; la misma en local, CI y producción |
| Contenido | Archivos JSON en `content/` validados con Zod 4 (`src/content-schema/activity.ts`) | El esquema es el juez mecánico de que cada actividad tiene nivel, objetivo, público y clave de respuestas |
| Lint | ESLint 9 + `eslint-config-next` | Reglas de Next, React Hooks y un subconjunto de jsx-a11y (accesibilidad) |
| Estilos | CSS propio, sin framework: tokens en `src/app/globals.css` (`:root`, único lugar con colores literales), componentes comunes en `src/engines/shared/ui.module.css` y CSS Modules por página o motor (FEAT-003) | La identidad vigente vive en `docs/standards/diseno-visual.md`; un motor nuevo reutiliza tokens y componentes, no inventa estilos |
| Fuentes | Bricolage Grotesque y Figtree (OFL) con `next/font/google` en `src/app/layout.tsx`, clase en `<body>` (FEAT-003) | Se descargan en el build y se sirven desde el propio sitio: ninguna solicitud a terceros en tiempo de ejecución (V7). El build necesita red, como `npm ci` |
| Tests | Vitest (esquema, scripts, lógica de motores y marcado con `react-dom/server`). Un test que renderiza `layout.tsx` sustituye `next/font/google` con `vi.mock` (`src/app/page.test.tsx`), porque el módulo real solo existe dentro del compilador de Next. Playwright sigue diferido (FEAT-002, decisión de Jonattan del 2026-11-28): foco, teclado y 360 px los verifica `qa-engineer` a mano | Cubren los casos de los specs; Playwright o Testing Library entran cuando QA encuentre regresiones de foco o lleguen más motores (`docs/features/FEAT-002-arte-y-expresion-creativa/02-design.md`, §7) |
| Hosting | Vercel (Hobby mientras alcance), enlazado al repo: cada merge a `main` publica en https://english.jonattan.dev, con el DNS en Cloudflare en modo DNS only (ADR-0006, ADR-0009) | Pedido por Jonattan |
| Auth | Sin control de acceso (ADR-0006); identidad para el ranking pendiente (D7) | — |
| Persistencia | Pendiente (D4) | Solo se necesita para el registro de alumnos |

Versiones y justificación de cada dependencia: `docs/features/FEAT-001-esqueleto-y-gate/02-design.md`.

## Dominios

```
src/
  content-schema/   Esquemas de actividad (fuente de verdad de la forma del contenido),
                    sintaxis del contenido (hueco ___, forma mencionada entre `…`, cita en
                    español entre «…»: inline-text.ts), normalización de respuestas y
                    convención de content/
  engines/          Motores de juego reutilizables
    quiz/           Opción múltiple + respuesta escrita, con texto de apoyo (FEAT-002)
    shared/         Piezas comunes a motores y app (marcado de idioma: InlineText; textos
                    fijos del motor en inglés: ui-text.ts; componentes visuales comunes:
                    ui.module.css)
  app/              Rutas y páginas; compone engines + content
    _lib/           Carga y valida content/ en el build y guarda los textos fijos de la app
                    en inglés: ui-text.ts (no es una ruta)
content/            Actividades pregeneradas (datos, no código): content/<id>/activity.json,
                    publicada en /actividades/<id> (ADR-0004)
scripts/            Herramientas del gate: validador de content/ y guardrail ADR-0001
docs/features/      Trabajo por feature (brief → spec → diseño → QA → revisión)
```

Contrato de ítems y objetivos con id: ADR-0004. Marcado de idioma: ADR-0010 (reemplaza
el punto 2 de ADR-0004): el tipo de texto de cada campo (contenido, interfaz,
explicación, español) fija qué marcas admite, y el validador lo hace cumplir. ADR-0010
también fija la secuencia de pasos con bloques no evaluados (Entrega 2 de FEAT-004).
Los textos fijos de la interfaz están en los dos `ui-text.ts` (ADR-0008). Las páginas
de actividad son HTML estático generado en `next build` (`generateStaticParams` +
`dynamicParams = false`); en tiempo de ejecución no se lee `content/`.

Un **motor** es código genérico (p. ej. "quiz de opción múltiple"); una
**actividad** es contenido que usa un motor. La mayoría de los briefs deberían
producir solo contenido; un motor nuevo es la excepción y requiere `02-design.md`.

## Direcciones de dependencia permitidas

- `app/` → puede depender de `engines/` y `content-schema/`.
- `engines/` → puede depender de `content-schema/`. **Nunca** de `app/` ni de una actividad concreta.
- `content/` → solo datos; se valida contra `content-schema/`. Nunca contiene lógica.
- `scripts/` → puede depender de `content-schema/`. Nunca de `app/` ni de `engines/`; nada en `src/` depende de `scripts/`.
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
| Forma del contenido | `src/content-schema/activity.ts` | Esquema Zod; lo aplica `scripts/validate-content.ts` |
| Sin IA en tiempo de ejecución (ADR-0001) | `scripts/check-dependencies.ts` + `scripts/approved-dependencies.json` | Lista blanca de dependencias: cualquier paquete nuevo (p. ej. un SDK de IA) se aprueba con motivo en el mismo PR |
| Sin API de Anthropic en producción | `scripts/check-no-anthropic.ts` | Defensa en profundidad: fuente (`package.json`, código del repo, `public/`) y lo publicado (`.next/`, `public/`, `out/`) |
| Control de acceso | Abierto, sin restricción (ADR-0006); identidad para el ranking pendiente (D7) | `docs/adr/0006-acceso-abierto-y-dominio.md` |
| Secretos | Variables de entorno de Vercel | Nunca en git |

## Verificación (el juez mecánico)

Un solo comando, igual en local y en CI (`.github/workflows/gate.yml`, en cada PR
y en cada push a `main`, tras `npm ci`):

```bash
npm run gate
```

Encadena estos pasos con `&&`; el primero que falla corta con código distinto de 0:

| Paso | Comando | Qué verifica |
|---|---|---|
| Lista blanca de dependencias | `npm run check:deps` | Toda dependencia de `package.json` (las cuatro secciones) está en `scripts/approved-dependencies.json` con `reason` y `approvedIn`, y usa una versión del registro (sin alias, `file:`, git ni URL). Un aprobado que ya no se usa también falla |
| Guardrail ADR-0001 (fuente) | `npm run check:anthropic` | Ninguna dependencia de `package.json` tiene "anthropic" en el nombre o la especificación. Ningún archivo de código del repo (no solo `src/`; también enlaces simbólicos) ni de `public/` (cualquier extensión) importa un módulo con "anthropic" en el nombre ni menciona `@anthropic-ai/`, `ANTHROPIC_API_KEY` o `api.anthropic.com`. `content/` no se revisa: son datos validados por el esquema |
| Contenido | `npm run validate:content` | Cada `.json` de `content/` cumple el esquema y está en `content/<id>/activity.json` con un id válido (minúsculas, números y guiones); reporta archivo y campo. `content/` vacío o inexistente pasa |
| Lint | `npm run lint` | ESLint sin errores ni advertencias (`--max-warnings=0`) |
| Typecheck | `npm run typecheck` | `next typegen && tsc --noEmit` sobre todo el proyecto |
| Tests | `npm run test` | Vitest (`vitest run`) |
| Build | `npm run build` | `next build` |
| Guardrail ADR-0001 (build) | `npm run check:anthropic:build` | Lo que se publica (`.next/server`, `.next/static`, `public/` y `out/` si existe) no contiene la URL, la variable ni paquetes de Anthropic, venga de donde venga (p. ej. la URL por defecto de `@ai-sdk/anthropic`). Sin build, falla |

Modelo de amenaza: estos chequeos previenen errores honestos (agregar IA por
costumbre), no la evasión deliberada. Detalle y riesgos residuales:
`docs/features/FEAT-001-esqueleto-y-gate/02-design.md`.

Los scripts del gate son TypeScript que Node 26 ejecuta sin compilar: los módulos
que importan usan importaciones relativas con extensión `.ts` y sin el alias `@/`.

## Decisiones registradas

- **ADRs**: `docs/adr/` — numerados, insert-once.
- **Diseño por feature**: `docs/features/FEAT-XXX/02-design.md`; si la decisión
  restringe el futuro, se promueve a ADR.
