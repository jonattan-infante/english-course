# FEAT-001 — Diseño

> Feature de plataforma. Lo escribe `software-engineer` (2026-11-24).
> La decisión de stack restringe el futuro: se propone como
> [ADR-0002](../../adr/0002-stack-plataforma.md) (estado: Propuesto).

## Decisión

App Next.js 16 (App Router) + React 19 + TypeScript en Node 26.x con npm. El
contenido son archivos JSON en `content/` que valida un esquema Zod 4
(`src/content-schema/activity.ts`). Un solo comando, `npm run gate`, corre en
local y en CI: guardrail ADR-0001, validación de `content/`, lint, typecheck,
tests (Vitest) y build.

## ¿Se puede reutilizar un motor existente?

No aplica: no hay motores todavía y esta feature no crea ninguno. Solo deja la
base (esquema, gate, CI) sobre la que FEAT-002 construirá el primero.

## Versión de Node: 26.x

| Hecho | Fuente (consultada 2026-11-24) |
|---|---|
| Vercel ofrece 26.x (por defecto), 24.x y 22.x; respeta `engines.node` de `package.json` por encima de la configuración del proyecto | [Vercel: Supported Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) (actualizada 2026-02-27) |
| Node 26 (Lithium) es LTS desde 2026-10-28; mantenimiento desde 2027-10-20; fin de vida 2029-04-30 | [nodejs/Release `schedule.json`](https://github.com/nodejs/Release/blob/main/schedule.json) e `index.json` de nodejs.org (`v26.13.1`, `lts: Lithium`) |
| Node local: v26.13.0 | `node --version` |

Se fija `"engines": { "node": "26.x" }`: es la LTS activa, la versión por defecto
de Vercel y la local, así que local, CI y producción usan la misma línea. CI la
lee del mismo campo (`actions/setup-node` con `node-version-file: package.json`).

## Dependencias (cada una justificada)

| Paquete | Tipo | Versión | Por qué |
|---|---|---|---|
| `next` | runtime | `16.4.6` exacta | Framework; despliegue nativo en Vercel; páginas estáticas para contenido pregenerado. Exacta para ir en pareja con `eslint-config-next` |
| `react`, `react-dom` | runtime | `^19.3.1` | Dependencias obligatorias de Next |
| `zod` | runtime | `^4.6.7` | Esquema de actividad: el juez mecánico del contenido. Es runtime porque la app y los motores leerán el contenido tipado con él |
| `typescript` | dev | `~5.9.3` | Typecheck. No 7.x: `typescript-eslint` 8.74 (lo trae `eslint-config-next`) exige `typescript >=4.8.4 <6.1.0`. 5.9 es la que instala `create-next-app` 16.4.6. `~` evita saltar a 6.x sin revisar sus cambios de valores por defecto |
| `@types/node` | dev | `^26.6.7` | Tipos de la línea de Node fijada |
| `@types/react`, `@types/react-dom` | dev | `^19` | Tipos de React |
| `eslint` | dev | `^9.39.5` | Lint. No 10.x: `eslint-plugin-react` 7.37.5, `eslint-plugin-import` 2.32.0 y `eslint-plugin-jsx-a11y` 6.10.2 (vía `eslint-config-next`) declaran `eslint` hasta `^9` |
| `eslint-config-next` | dev | `16.4.6` exacta | Reglas de Next (22), React Hooks y un subconjunto de jsx-a11y (6 reglas: `alt-text`, `aria-props`...) |
| `vitest` | dev | `^5.1.1` | Tests unitarios de esquema, scripts y página. Instala `vite` 8 como dependencia par obligatoria (npm la resuelve sola) |

Descartadas por YAGNI en esta feature:

| Paquete | Por qué no ahora |
|---|---|
| `tsx` (u otro ejecutor de TS) | Node 26 ejecuta TypeScript de forma nativa (type stripping; `process.features.typescript === "strip"`, sin advertencias) |
| Tailwind | Una sola página con ~30 líneas de CSS |
| Playwright | No hay interacción que probar en móvil; llega con el primer motor (FEAT-002) |
| Testing Library + jsdom | La página es estática: `react-dom/server` basta para verificar `lang="es"` y su estructura |

## Esquema de actividad (`src/content-schema/activity.ts`)

Mínimo que exige el gate; los motores lo extienden en su feature.

| Campo | Regla |
|---|---|
| `title`, `instructions` (en español), `audience` | Texto no vacío (se recortan espacios) |
| `level` | Enum CEFR: `A1`, `A2`, `B1`, `B2`, `C1`, `C2` |
| `objectives` | Arreglo con al menos un texto no vacío |
| `format` | `individual-game`, `competitive-game`, `audio` o `video` |
| `items` | Al menos uno; cada ítem: `id` (único en la actividad), `prompt` y `answerKey` (al menos una respuesta aceptada: la rúbrica pide listar variantes) |
| `transcript` | Obligatorio solo en `audio` |
| `subtitles` | Obligatorio solo en `video`. Texto no vacío provisional: su forma (WebVTT, embed...) depende de D3 |

Decisiones:

- **Unión discriminada por `format` con objetos estrictos**: los tipos de cada
  formato son exactos (un `audio` siempre tiene `transcript`) y se rechazan
  campos desconocidos (erratas como `levl`) o de otro formato. Agregar un campo
  obliga a extender el esquema: es intencional, el esquema es la fuente de verdad.
- **Mensajes en español con ruta legible** (`items[1].answerKey: falta el campo
  obligatorio`). Si falta `format`, Zod no sabe qué variante aplicar y calla el
  resto; `validateActivity` revisa aparte los campos comunes para reportar todos
  los faltantes de una vez.
- **Identificadores en inglés** (claves y valores de `format`): son código. Lo
  que ve el alumno (título, instrucciones) va en español.
- **Convención de `content/`**: cada `.json` bajo `content/` es una actividad
  (`content/<slug>/activity.json`); otros archivos (audio, subtítulos) se
  ignoran por ahora. `content/` vacío o inexistente pasa.
- **Fixtures sintéticos fuera de `content/`** (`scripts/__fixtures__/content/`):
  contenido real requiere auditoría lingüística; los fixtures no son contenido.

## Guardrail ADR-0001 (`scripts/check-no-anthropic.ts`)

- `package.json`: falla si `dependencies`, `devDependencies`, `peerDependencies`
  u `optionalDependencies` declaran `@anthropic-ai/*`, también como alias
  (`"x": "npm:@anthropic-ai/sdk@..."`).
- `src/` (todos los archivos, línea a línea, sin distinguir mayúsculas): falla con
  `@anthropic-ai/`, `ANTHROPIC_API_KEY` o `api.anthropic.com`. La URL es un
  agregado propio: cierra el atajo de llamar a la API con `fetch` sin el SDK, que
  ADR-0001 también prohíbe.
- Solo `src/` y `package.json`: los documentos mencionan esos nombres a propósito.
  Por eso el guardrail vive en `scripts/`, fuera de `src/`.
- Sus tests arman los proyectos fixture en un directorio temporal: el repo no
  versiona un `package.json` con `@anthropic-ai/sdk` que un escáner de
  dependencias tomaría por real.

## Gate y CI

| Paso (en orden) | Comando | Por qué en ese orden |
|---|---|---|
| Guardrail ADR-0001 | `npm run check:anthropic` | Instantáneo y con el mensaje más específico |
| Contenido | `npm run validate:content` | Instantáneo; dice archivo y campo |
| Lint | `npm run lint` (`--max-warnings=0`) | Una advertencia también rompe el gate |
| Typecheck | `npm run typecheck` (`next typegen && tsc --noEmit`) | En un clon limpio no existen `next-env.d.ts` ni los tipos de rutas; `next typegen` los genera sin build |
| Tests | `npm run test` (`vitest run`) | |
| Build | `npm run build` (`next build`) | El más lento, al final |

- `npm run gate` encadena los seis con `&&`: el primero que falla corta y deja
  código de salida distinto de 0.
- CI (`.github/workflows/gate.yml`): en `pull_request` y en `push` a `main`,
  `npm ci` + `npm run gate`, Node desde `engines.node`, caché de npm, permisos de
  solo lectura y cancelación de corridas viejas de la misma rama.
- **Scripts del gate con TypeScript nativo de Node**: exige `erasableSyntaxOnly`
  y `verbatimModuleSyntax` (en `tsconfig.json`) e importaciones relativas con
  extensión `.ts` en los módulos que los scripts importan (hoy solo
  `src/content-schema/activity.ts`). Si alguien lo rompe, el gate falla.

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Node 24.x | También soportada y LTS, pero en mantenimiento desde 2026-10-20; 26.x es la LTS activa y la que ya usan Vercel por defecto y la máquina local |
| Validar `content/` como un test de Vitest | Mezcla el juez del contenido con los tests de código; un script propio da salida enfocada (archivo -> campo) y se puede correr solo |
| `z.object` laxo con `superRefine` para audio y video | Tipos menos precisos (`transcript?`) y no detecta erratas en nombres de campos |
| Fixtures del guardrail versionados como archivos `.ts` | Romperían el typecheck (importan un paquete no instalado) o exigirían exclusiones en tsconfig y ESLint |
| ESLint 10 / TypeScript 7 | Incompatibles hoy con los plugins de `eslint-config-next` (ver tabla de dependencias) |
| Biome en lugar de ESLint | Perdería las reglas de Next y jsx-a11y que trae `eslint-config-next` |
| Activar ya `jsx-a11y` completo (`flatConfigs.recommended`) | Exige declarar `eslint-plugin-jsx-a11y` como dependencia directa y hoy no hay elementos interactivos que revisar. Se recomienda activarlo con el primer motor (reglas como `click-events-have-key-events` cubren el uso con teclado) |
| Opciones de `create-next-app` 16.4.6 (`cacheComponents`, `partialPrefetching`) | Sin datos dinámicos ni enlaces que precargar; se evalúan cuando llegue la persistencia (D4) |

## Dónde vive el cambio

| Dominio | Módulo/archivo | Naturaleza del cambio |
|---|---|---|
| `src/app/` | `layout.tsx`, `page.tsx`, `globals.css`, `page.test.tsx` | Nuevo: inicio mínimo en español (`<html lang="es">`), foco visible, legible en 360 px |
| `src/content-schema/` | `activity.ts`, `activity.test.ts` | Nuevo: esquema Zod y `validateActivity` |
| `scripts/` (nuevo; herramientas del gate) | `validate-content.ts`, `check-no-anthropic.ts`, sus tests y `__fixtures__/` | Nuevo: depende solo de `content-schema/` |
| Raíz | `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs`, `next.config.ts`, `.gitignore` | Nuevo (`.gitignore`: se agregan `*.tsbuildinfo` y `next-env.d.ts`) |
| CI | `.github/workflows/gate.yml` | Nuevo |
| Docs | `ARCHITECTURE.md`, `CLAUDE.md`, `docs/adr/0002-stack-plataforma.md` | Stack, verificación y comandos reales |

Verificado contra `ARCHITECTURE.md`: `app/` no importa nada todavía;
`content-schema/` no depende de `app/` ni de `engines/`; `scripts/` solo importa
`content-schema/`; ningún módulo llama a la API de Anthropic.

## Riesgos

- ESLint 9 figura como "no longer supported" en npm (`npm warn deprecated
  eslint@9.39.5`) → subir a ESLint 10 cuando los plugins de `eslint-config-next`
  lo soporten; el lint sigue funcionando mientras tanto.
- TypeScript queda en 5.9 → subir cuando `typescript-eslint` acepte 6.x/7.x.
- El guardrail es textual: no detecta nombres armados por partes ni dependencias
  transitivas → frena errores, no mala fe; la revisión del PR sigue siendo
  necesaria.
- `subtitles` es provisional → el motor de video lo refina al cerrar D3 (p. ej.
  archivo `.vtt` con verificación de existencia).
- `next build` repite el typecheck (~2 s) → se acepta para que Vercel nunca
  publique con errores de tipos.
- Caso 4 diferido por Jonattan: no hay proyecto en Vercel; el build solo se
  verificó en local y lo verificará CI.
