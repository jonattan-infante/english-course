# FEAT-001 — Diseño

> Feature de plataforma. Lo escribe `software-engineer` (2026-11-24).
> Ronda 2 (2026-11-24): corrige los hallazgos H1-H7 de `05-qa-report.md`; los
> cambios están en "Guardrail ADR-0001", "Gate y CI", "Alternativas" y "Riesgos".
> Ronda 3 (2026-11-28): Jonattan eligió cerrar H8 con una lista blanca de
> dependencias; se corrigen H9-H12. Nuevas secciones "Alcance y modelo de
> amenaza" y "Lista blanca de dependencias"; se corrigen "Guardrail", "Gate y CI"
> y "Riesgos" (H11).
> La decisión de stack restringe el futuro: se propone como
> [ADR-0002](../../adr/0002-stack-plataforma.md) (estado: Propuesto).

## Decisión

App Next.js 16 (App Router) + React 19 + TypeScript en Node 26.x con npm. El
contenido son archivos JSON en `content/` que valida un esquema Zod 4
(`src/content-schema/activity.ts`). Un solo comando, `npm run gate`, corre en
local y en CI: lista blanca de dependencias, guardrail ADR-0001 sobre la fuente,
validación de `content/`, lint, typecheck, tests (Vitest), build y guardrail
ADR-0001 sobre el build.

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

Desde la ronda 3, la lista que manda es `scripts/approved-dependencies.json`
(ver "Lista blanca de dependencias"); esta tabla da el detalle de versiones.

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
  los faltantes de una vez. Si la raíz no es un objeto (arreglo, `null`, texto),
  lo dice con ese nombre en vez del "formato inválido" de Zod, que se confundía
  con el campo `format` (H6).
- **Identificadores en inglés** (claves y valores de `format`): son código. Lo
  que ve el alumno (título, instrucciones) va en español.
- **Convención de `content/`**: cada `.json` bajo `content/` es una actividad
  (`content/<slug>/activity.json`); otros archivos (audio, subtítulos) se
  ignoran por ahora. `content/` vacío o inexistente pasa; `content` como archivo
  falla con un mensaje legible, sin stack trace (H5). Un enlace simbólico a un
  `.json` se valida; un enlace a un directorio falla, porque no se recorre.
- **Fixtures sintéticos fuera de `content/`** (`scripts/__fixtures__/content/`):
  contenido real requiere auditoría lingüística; los fixtures no son contenido.

## Alcance y modelo de amenaza (ronda 3)

- **Alcance**: ADR-0001, línea 36: "Funcionalidades que requieren IA en vivo
  [...] quedan fuera hasta un ADR que reemplace a este". La prohibición cubre
  cualquier IA en tiempo de ejecución, sin importar proveedor ni intermediario
  (Anthropic directo, Vercel AI Gateway, Bedrock, Vertex, OpenAI...), no solo la
  API de Anthropic.
- **Modelo de amenaza**: los guardrails del gate previenen errores honestos: un
  agente o una persona que agrega IA por costumbre (instalar `ai`, pegar un
  ejemplo con `generateText`). No son una barrera contra la evasión deliberada:
  quien quiera saltarlos puede armar nombres por partes o leer URLs de variables
  de entorno (ver "Riesgos").
- **Barrera de producción**: que Vercel no tenga claves de IA configuradas. Se
  verifica al desplegar (Caso 4, diferido) y está en el backlog; no es parte de
  esta feature.
- **Controles en orden de peso**: 1) lista blanca de dependencias, que cubre
  cualquier proveedor; 2) revisiones de Anthropic en la fuente y en el build,
  como defensa en profundidad.

## Lista blanca de dependencias (`scripts/check-dependencies.ts`, H8)

- **Qué**: `npm run check:deps` (primer paso del gate) falla si `package.json`
  declara en `dependencies`, `devDependencies`, `peerDependencies` u
  `optionalDependencies` un paquete que no está en
  `scripts/approved-dependencies.json`.
- **Formato**: JSON versionado,
  `{ "packages": { "<nombre>": { "reason": "...", "approvedIn": "FEAT-XXX" } } }`,
  ordenado por nombre para que cada alta sea una línea clara en el diff. Las 11
  dependencias actuales entran con la justificación de la tabla de arriba.
- **Por qué cierra H8**: QA mostró que `ai` solo, con un id de modelo en texto,
  llama a Vercel AI Gateway sin que aparezca nada de Anthropic. Ninguna regla de
  texto lo ve; la lista blanca sí: agregar `ai`, `openai`, `@ai-sdk/gateway` o
  cualquier otro paquete exige tocar la lista, con motivo y feature, en el mismo
  PR. Verificado: `npm install ai@7.0.181` hace fallar el gate en el primer paso
  con `package.json -> dependencies["ai"]: paquete no aprobado...`.
- **Mensaje accionable**: nombra sección y paquete, el archivo donde aprobarlo,
  los campos que pide y que ningún SDK de IA se aprueba sin un ADR que reemplace
  a ADR-0001.
- **Reglas adicionales**:
  - Solo versiones del registro de npm: un alias (`"zod": "npm:ai@7"`), `file:`,
    `git`, `github:`, `user/repo` o una URL harían que un nombre aprobado instale
    otro paquete.
  - Una aprobación sin `reason` o sin `approvedIn` falla.
  - Un paquete aprobado que ya no se declara falla ("quítalo de la lista"), para
    que la lista no acumule aprobaciones viejas que permitan reinstalar algo en
    silencio.
- **Ubicación**: junto al chequeo que la aplica, en `scripts/` (herramientas del
  gate); `ARCHITECTURE.md` y `CLAUDE.md` la enlazan.

## Guardrail ADR-0001 (`scripts/check-no-anthropic.ts`)

Defensa en profundidad detrás de la lista blanca. Dos redes: la primera mira la
fuente y da el mensaje más útil (archivo y línea); la segunda mira lo que de
verdad se publica y atrapa lo que la primera no ve.

**Red 1, fuente** (`npm run check:anthropic`, segundo paso del gate):

- `package.json`: falla si `dependencies`, `devDependencies`, `peerDependencies`
  u `optionalDependencies` tienen una entrada cuyo **nombre o especificación
  contiene "anthropic"**, sin distinguir mayúsculas. Cubre `@anthropic-ai/*`,
  los proveedores de terceros (`@ai-sdk/anthropic`, `@langchain/anthropic`),
  alias `npm:`, `github:anthropics/...` y URLs de tarball (H1).
- Código: **todo el repo**, no solo `src/` (H2). Un `lib/` o un `app/` en la raíz
  entran al build igual que `src/`; Next incluso usa un `app/` de la raíz en lugar
  de `src/app`. Se revisa todo archivo `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`,
  `.cjs`, `.mts`, `.cts` y `.json`, línea a línea y sin distinguir mayúsculas.
  Falla con: `@anthropic-ai/`; un import, `import()`, `require()` o `export from`
  de un módulo cuyo nombre contiene "anthropic" (H1); `ANTHROPIC_API_KEY`;
  `api.anthropic.com` (cierra el atajo de llamar con `fetch` sin SDK). El
  especificador no puede tener espacios: un nombre de módulo no los tiene y una
  frase en inglés sí (H10).
- `public/` (H9): se revisa **todo** archivo, sin importar la extensión
  (`.html`, `.txt`, `.svg`...), porque Next y Vercel lo sirven tal cual, sin
  pasar por el build.
- No se revisan, **a cualquier profundidad**: `node_modules/`, `.git/` y
  `.next/`. No se revisan, **solo en la raíz** (H11 c): `out/`, `build/`,
  `coverage/`, `.vercel/` y `content/`. Un `src/lib/build/` sí se revisa.
  Tampoco se revisan los `.md` (los documentos mencionan esos nombres a
  propósito), `package.json` (tiene sus chequeos), `package-lock.json` (lista
  dependencias transitivas de herramientas de desarrollo, que ADR-0001 no
  prohíbe) ni el propio guardrail con su test.
- **Por qué `content/` queda fuera (H10)**: son datos, no código. Cada archivo
  pasa por el esquema estricto (`src/content-schema/activity.ts`): solo campos de
  texto conocidos, ningún campo de URL, de módulo ni de configuración, y nunca se
  ejecuta ni se importa como módulo de código propio. Una lectura en inglés puede
  nombrar a la empresa ("an email from 'Anthropic Support'") sin habilitar
  ninguna llamada. Si la app empaqueta una actividad, sus textos llegan al build y
  la red 2 sigue buscando la URL y la variable allí.
- Enlaces simbólicos (H3): un enlace a un archivo se revisa (se lee el destino,
  aunque esté fuera del repo); un enlace a un directorio falla, porque el bundler
  lo seguiría y el guardrail no lo recorre; un enlace roto se ignora (no hay nada
  que empaquetar).

**Red 2, build** (`npm run check:anthropic:build`, último paso del gate, después
de `next build`):

- Revisa todos los archivos de `.next/server`, `.next/static` (bundles, HTML,
  manifiestos, mapas), `public/` (H9) y `out/` si existe (H11 b). Reporta una
  violación por archivo y motivo, porque el código está minificado.
- Mismas reglas que la red 1, salvo el especificador: en el build solo cuentan
  `require("...")` e `import("...")`, las formas que emite el bundler para
  módulos externos. `from '...'` queda fuera porque puede ser texto de una
  actividad empaquetada (H10).
- Atrapa todo lo que llega al bundle con el texto literal, venga por donde
  venga: módulos fuera de `src/`, enlaces simbólicos y proveedores de terceros
  que traen la URL y la variable por defecto aunque el código propio no las
  nombre. Verificado en la ronda 2: con `@ai-sdk/anthropic` 4.0.108 usado en una
  ruta, el chunk de servidor contiene `ANTHROPIC_API_KEY` y `api.anthropic.com`;
  con un paquete local sin "anthropic" en el nombre que llama a la URL, la red 1
  pasa y el gate falla en este paso. Lo que no atrapa está en "Riesgos".
- Falla cerrado: sin `.next/server` (no hubo build) termina en 1.
- `output: "export"` (H11 b): se eligió revisar `out/` en vez de fallar. Con
  export, `next build` deja `.next/server` y además escribe `out/` (HTML,
  `_next/static` y copia de `public/`), que es lo que se publica; revisar `out/`
  cubre exactamente eso. Verificado en la ronda 3 con un build real: `.next/server`
  y `out/` existen, el chequeo limpio da 0 y una URL agregada a un chunk de
  `out/_next/static` da 1. Fallar cerrado obligaría a detectar el modo export
  leyendo la configuración, sin cubrir más. Efecto lateral: un `out/` viejo de un
  export anterior se revisa igual; solo puede dar falsos positivos (se borra y
  listo), nunca dejar pasar algo.
- No revisa `.next/cache`: guarda restos de builds anteriores y daría falsos
  positivos después de corregir una violación.
- Por qué no buscar la palabra "anthropic" suelta en el build: una lectura en
  inglés puede nombrar a la empresa. Las reglas apuntan a lo que habilita una
  llamada (URL, variable, paquete).

Los tests (`scripts/check-no-anthropic.test.ts`) arman cada proyecto fixture en
un directorio temporal: el repo no versiona un `package.json` con un cliente de
Anthropic que un escáner de dependencias tomaría por real.

## Gate y CI

| Paso (en orden) | Comando | Por qué en ese orden |
|---|---|---|
| Lista blanca de dependencias | `npm run check:deps` | Instantáneo; el control principal de ADR-0001 |
| Guardrail ADR-0001 sobre la fuente | `npm run check:anthropic` | Instantáneo; archivo y línea |
| Contenido | `npm run validate:content` | Instantáneo; dice archivo y campo |
| Lint | `npm run lint` (`--max-warnings=0`) | Una advertencia también rompe el gate |
| Typecheck | `npm run typecheck` (`next typegen && tsc --noEmit`) | En un clon limpio no existen `next-env.d.ts` ni los tipos de rutas; `next typegen` los genera sin build |
| Tests | `npm run test` (`vitest run`) | |
| Build | `npm run build` (`next build`) | El más lento |
| Guardrail ADR-0001 sobre el build | `npm run check:anthropic:build` | Necesita el build; revisa lo que se publicaría |

- `npm run gate` encadena los ocho con `&&`: el primero que falla corta y deja
  código de salida distinto de 0.
- CI (`.github/workflows/gate.yml`): en `pull_request` y en `push` a `main`,
  `npm ci` + `npm run gate`, Node desde `engines.node`, caché de npm y permisos de
  solo lectura. Concurrencia (H7, H12): grupo
  `${{ github.workflow }}-${{ github.event.pull_request.number || github.run_id }}`
  con `cancel-in-progress: true`, el patrón "fallback value" de la
  [documentación de GitHub Actions](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/control-the-concurrency-of-workflows-and-jobs)
  (consultada 2026-11-24). En un PR, un push nuevo cancela la corrida vieja del
  mismo PR. El número de PR es único en el repo; `head_ref` (ronda 2) era solo el
  nombre de la rama, y dos PR de forks distintos con la misma rama compartían
  grupo (H12). En `main` no hay PR, la expresión cae en `run_id`, que es único.
  No basta con limitar `cancel-in-progress` a los PR: según esa misma
  documentación, una corrida *pendiente* del mismo grupo se cancela igual cuando
  llega otra, así que un tercer push seguido a `main` dejaría al segundo sin
  resultado.
- `scripts/gate-workflow.test.ts` fija lo anterior: disparadores, `npm ci` +
  `npm run gate`, Node desde `package.json`, el grupo de concurrencia y el orden
  de los ocho pasos. Verifica la configuración, no el comportamiento en GitHub.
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
| Guardrail solo sobre `src/` (ronda 1) | QA reprodujo un `lib/` en la raíz y un `app/` en la raíz que llegan al build sin revisar (H2) |
| Solo la red de build, sin la de fuente | Necesita un build completo (lento) y reporta chunks minificados en vez de archivo y línea; la red de fuente da el aviso temprano y claro |
| Buscar paquetes con "anthropic" también en `package-lock.json` | Bloquearía herramientas de desarrollo que dependan de un SDK de Anthropic sin llegar a producción; lo que sí llega a producción lo atrapa la red de build |
| Seguir los enlaces simbólicos a directorios | Riesgo de ciclos y de recorrer árboles enormes fuera del repo; fallar es más simple y no deja huecos |
| Lista negra de paquetes de IA (`ai`, `openai`, `@ai-sdk/*`...) en vez de lista blanca (H8) | Nunca está completa: cada proveedor o intermediario nuevo pasa hasta que alguien lo agrega. La lista blanca falla por defecto ante cualquier paquete nuevo |
| Lista blanca también sobre `package-lock.json` (dependencias transitivas) | Cientos de paquetes que cambian en cada actualización; la aprobación de cada dependencia directa ya obliga a revisar lo que trae |
| Lista blanca como campo propio dentro de `package.json` | El alta del paquete y su aprobación quedarían mezcladas en el mismo bloque; un archivo aparte hace de la aprobación un cambio explícito y con motivo |
| Seguir revisando `content/` con un mensaje distinto (H10) | El contenido es texto libre validado por esquema: cualquier regla de texto sobre él da falsos positivos sin cubrir un riesgo real (no se ejecuta) |
| Fallar cerrado con `output: "export"` (H11 b) | Exige detectar el modo export desde la configuración y no cubre nada que revisar `out/` no cubra |
| Activar ya `jsx-a11y` completo (`flatConfigs.recommended`) | Exige declarar `eslint-plugin-jsx-a11y` como dependencia directa y hoy no hay elementos interactivos que revisar. Se recomienda activarlo con el primer motor (reglas como `click-events-have-key-events` cubren el uso con teclado) |
| Opciones de `create-next-app` 16.4.6 (`cacheComponents`, `partialPrefetching`) | Sin datos dinámicos ni enlaces que precargar; se evalúan cuando llegue la persistencia (D4) |

## Dónde vive el cambio

| Dominio | Módulo/archivo | Naturaleza del cambio |
|---|---|---|
| `src/app/` | `layout.tsx`, `page.tsx`, `globals.css`, `page.test.tsx` | Nuevo: inicio mínimo en español (`<html lang="es">`), foco visible, legible en 360 px |
| `src/app/` | `not-found.tsx`, `not-found.test.tsx` | Ronda 2 (H4): 404 en español con título propio y enlace al inicio |
| `src/content-schema/` | `activity.ts`, `activity.test.ts` | Nuevo: esquema Zod y `validateActivity` |
| `scripts/` (nuevo; herramientas del gate) | `validate-content.ts`, `check-no-anthropic.ts`, sus tests, `gate-workflow.test.ts` y `__fixtures__/` | Nuevo: depende solo de `content-schema/` |
| `scripts/` | `check-dependencies.ts`, `check-dependencies.test.ts`, `approved-dependencies.json` | Ronda 3 (H8): lista blanca de dependencias |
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
- Riesgos residuales (modelo de amenaza: errores honestos, no evasión
  deliberada; la revisión del PR y la ausencia de claves en Vercel siguen
  siendo necesarias):
  - **La lista blanca cubre solo dependencias directas.** Un paquete aprobado
    puede traer IA como dependencia transitiva o cambiar de comportamiento en
    una versión nueva; `overrides` en `package.json` puede reemplazar un paquete
    por otro sin tocar la lista. Mitigación: revisar qué trae cada dependencia al
    aprobarla; la red 2 atrapa lo que llegue al bundle con la URL o la variable
    de Anthropic literales.
  - **IA de otros proveedores que no pasa por un paquete nuevo**: `fetch` a la
    API de OpenAI o a Vercel AI Gateway desde código propio. Las reglas de texto
    solo conocen a Anthropic; lo demás depende de la revisión del PR y de que
    Vercel no tenga claves.
  - Nombres armados por partes o con escapes Unicode en la fuente
    (`"@anthropic" + "-ai/sdk"`). La red 2 los atrapa solo si el resultado
    aparece literal en el bundle (el bundler pliega concatenaciones simples; un
    `join` en tiempo de ejecución no).
  - URL y clave que llegan por variables de entorno con otro nombre
    (`fetch(process.env.X)` con `X=https://api.anthropic.com`): no aparecen en
    el código ni en el build. Indetectable por texto.
  - **Paquetes externos (corrige H11 a)**. Código que Next no empaqueta y carga
    de `node_modules` en ejecución: no está en `.next/`, solo listado en los
    `.nft.json`, y ninguna red lo revisa. QA mostró que la red 1 no lo detecta
    por sí misma (`serverExternalPackages: ["llm-helper"]` con
    `"llm-helper": "file:...tgz"` daba gate 0 en la ronda 2). Desde la ronda 3,
    ese caso falla en la lista blanca (paquete no aprobado y especificación
    `file:`). Lo que queda: un paquete **aprobado** que se externaliza y llama a
    una IA por dentro. La lista por defecto de externos de Next 16.4.6
    (`next/dist/lib/server-external-packages.jsonc`) no incluye ningún SDK de IA.
    Si el riesgo se vuelve real, el siguiente paso es revisar también los
    archivos que listan los `.nft.json` de `.next/server`.
  - **`output: "export"` (corrige H11 b)**: la ronda 2 decía que la red 2 fallaba
    cerrado porque no habría `.next/server`. Es falso: con export,
    `.next/server` existe y el chequeo terminaba en 0 sin mirar `out/`. Desde la
    ronda 3, la red 2 revisa `out/` (ver "Red 2").
  - **Directorios omitidos (corrige H11 c)**: la ronda 2 listaba `out/`,
    `build/` y `coverage/` como si fueran de la raíz, pero el código los omitía
    a cualquier profundidad (`src/lib/build/` no se revisaba). Desde la ronda 3
    se omiten solo en la raíz; a cualquier profundidad solo `node_modules/`,
    `.git/` y `.next/`.
- Un `app/` o `pages/` en la raíz reemplaza en silencio a `src/app` en el build
  de Next (QA, H2 b). El guardrail ya lo revisa, pero nada impide que exista.
  Recomendación para una feature futura: un chequeo de estructura que falle si
  aparecen.
- `subtitles` es provisional → el motor de video lo refina al cerrar D3 (p. ej.
  archivo `.vtt` con verificación de existencia).
- `next build` repite el typecheck (~2 s) → se acepta para que Vercel nunca
  publique con errores de tipos.
- Caso 4 diferido por Jonattan: no hay proyecto en Vercel; el build solo se
  verificó en local y lo verificará CI.

### Riesgos aceptados por Jonattan tras la ronda 3 de QA (2026-11-28)

Se agotaron las 3 rondas del flujo. Jonattan decidió abrir la PR y llevar estos
hallazgos al backlog ("endurecer `check:deps`" en `EXECUTION-PLAN.md`) en vez de
abrir una cuarta ronda. Detalle y pasos para reproducir en `05-qa-report.md`,
sección "Ronda 3".

| Hallazgo | Severidad | Riesgo aceptado | Mitigación hoy |
|---|---|---|---|
| H13 | Media (latente) | `check:deps` solo lee el `package.json` raíz: con workspaces de npm, un SDK de IA entra sin tocar la lista blanca. La consecuencia de ADR-0002 "Toda dependencia nueva es un cambio explícito en la lista aprobada" no se cumple en ese caso | Hoy no hay workspaces; crearlos deja `"workspaces"` visible en el diff del `package.json` raíz y en la PR |
| H14 | Baja | La regla "solo versiones del registro" acepta `git@host:user/repo.git`, rutas absolutas y tarballs sin ruta (`x.tgz`); la afirmación de la sección "Lista blanca" es incompleta en esos tres casos | Requiere editar `package.json` a mano (evasión deliberada, fuera del modelo de amenaza); queda visible en el diff |
| H15 | Informativa | En `content/` solo se validan los `.json`; un `.ts` ahí no lo valida el esquema ni lo revisa la red 1 | La red 2 lo atrapa si la URL o la variable quedan literales en el build |
| H16 | Informativa | El formato `FEAT-\d{3}` de `approvedIn` solo lo exige un test, no `check:deps` | El gate igual falla, en el paso de tests |
