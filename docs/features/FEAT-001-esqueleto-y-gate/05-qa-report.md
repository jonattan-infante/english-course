# FEAT-001 — Evidencia de calidad funcional

> Lo llena `qa-engineer`, nunca el autor. Sin evidencia, no está done.

- HEAD verificado: `05fd550f38e5c50a5dc00429fa28131b933e41d9` · Fecha: 2026-11-24
- Rama: `feat/FEAT-001-esqueleto-y-gate` · Working tree limpio al empezar.
- Entorno: Node v26.13.0, npm 11.20.0, Linux (Fedora).
- Método: todo se ejecutó en una copia limpia de HEAD (`git archive HEAD | tar -x`
  en el scratchpad de la sesión: 51 archivos, igual a los 51 de `git ls-files`), sin
  `node_modules/`, `.next/` ni `next-env.d.ts`. Los casos de prueba y las mutaciones
  se aplicaron solo en esa copia. El repo no se modificó salvo por este reporte.

**Veredicto: con hallazgos.** Los Casos 1, 2 y 6 pasan; el Caso 5 pasa en
inspección estática (todavía no hay corrida real en CI). El Caso 3 pasa en lo que
pide el spec, pero el guardrail tiene dos huecos de severidad Media frente a lo que
exige ADR-0001: H1 y H2. Ningún hallazgo es de severidad Alta. El Caso 4 está
diferido.

| Verificación | Comando o método | Resultado |
|---|---|---|
| Gate (guardrail, esquema, lint, typecheck, tests, build) | En la copia limpia: `npm ci` (exit 0, 374 paquetes, 0 vulnerabilidades) y `npm run gate` | PASA: exit 0. Corren los 6 pasos en orden: guardrail OK, `Contenido válido: 0 archivo(s)`, lint sin salida, `next typegen` y `tsc` OK, `Tests 39 passed (39)`, build con `/` estática |
| Gate: cada paso falla cuando se rompe | Mutaciones temporales en la copia: `src/lib/a.ts` con `import Anthropic from "@anthropic-ai/sdk"` y luego `npm run gate`; variable sin usar en `src/` y en `scripts/` + `npm run lint`; `<img>` sin `alt` + `npm run lint`; `const n: number = "x"` + `npm run typecheck`; test con `expect(1).toBe(2)` + `npm run test` | PASA: gate exit 1 en `check:anthropic` (no llega a lint, tests ni build); lint exit 1 (`no-unused-vars` en src y scripts; `jsx-a11y/alt-text`); typecheck exit 2 (`TS2322`); test exit 1 (`1 failed \| 39 passed`) |
| Caso 1. Gate en un comando | Clon limpio + `npm ci` + `npm run gate` (fila de arriba) | PASA |
| Caso 2. El esquema rechaza actividades incompletas | 36 casos propios (33 inválidos y 3 válidos), uno por carpeta en `content/`, con `node scripts/validate-content.ts` caso a caso y luego todos juntos con `npm run gate`. Lista completa en "Casos borde probados" | PASA: los 33 inválidos salen con exit 1 y `content/<caso>/activity.json -> <campo>: <mensaje>`. Gate con todos juntos: exit 1, `Contenido inválido: 36 problema(s) en 33 archivo(s)`, corta antes del lint. Válidos: exit 0. `content/` ausente, vacío o solo con archivos que no son JSON: exit 0. Gate con solo los 3 válidos: exit 0 |
| Caso 3. El gate rechaza la API de Anthropic | 17 intentos en `src/` y 10 en `package.json` (detalle en "Casos borde probados"), con `node scripts/check-no-anthropic.ts`; uno de ellos con `npm run gate` | PASA en lo que pide el spec: el import del SDK (estático, `require`, `import()` dinámico), `process.env["ANTHROPIC_API_KEY"]`, `fetch("https://api.anthropic.com/...")`, `.tsx` y `.mjs` en subcarpetas profundas y las 4 secciones de dependencias quedan bloqueados (exit 1, archivo:línea). **Huecos frente a ADR-0001: H1, H2 y H3** |
| Caso 4. Despliegue | — | N/A: diferido por Jonattan el 2026-11-24 ("Por ahora no lo despliegues"; `01-spec.md`, Caso 4). No se verificó |
| Caso 5. CI equivalente a local | Inspección de `.github/workflows/gate.yml`; `git ls-remote --tags` de `actions/checkout` y `actions/setup-node`; lectura de `src/util.ts` de `actions/setup-node` en el tag `v7` | PASA (solo en inspección estática): `on: pull_request` (cualquier rama base) y `push: branches: [main]`; `actions/setup-node@v7` con `node-version-file: package.json`, que lee `volta.node`, luego `devEngines.runtime`, luego `engines.node` (`util.ts`, líneas 26-43). `package.json` solo declara `engines.node: "26.x"`, la misma línea que el Node local (v26.13.0). Pasos `npm ci` y `npm run gate`, el mismo comando del Caso 1. Los tags `v7` de ambas actions existen. No hay corrida real: ver "No verificado" |
| Caso 6. Regresión cero del harness | `git diff 1c02f55..HEAD --stat`; `git log --stat` por commit; `git diff --quiet 1c02f55 HEAD -- .claude AGENTS.md PRODUCT.md README.md docs/standards docs/features/TEMPLATE docs/adr/0001-contenido-pregenerado.md`; `wc -l CLAUDE.md`; cruce con script de cada `npm run X` documentado contra `package.json` | PASA: en el commit del autor (05fd550) solo cambian tres archivos que ya existían: `.gitignore` (+`*.tsbuildinfo`, `next-env.d.ts`), `ARCHITECTURE.md` (stack, `scripts/`, Verificación) y `CLAUDE.md` (Comandos). Los cambios a `EXECUTION-PLAN.md`, `claude-progress.md` y `01-spec.md` vienen de los commits de harness 112b216 y 211f44c. Agentes, skill, hooks, settings, `AGENTS.md`, `PRODUCT.md`, estándares, plantillas y ADR-0001 no cambian (diff vacío). `CLAUDE.md` tiene 74 líneas. Todos los comandos documentados existen (`dev`, `gate`, `validate:content`, `check:anthropic`, `lint`, `typecheck`, `test`, `build`) |
| Página de inicio | En la copia: `npm run build` y `next start -p 3917`; `curl` a `/` y a `/no-existe`; servidor detenido por PID | PASA en `/`: HTTP 200 `text/html; charset=utf-8`, `<html lang="es">`, `<meta name="viewport" content="width=device-width, initial-scale=1"/>`, un único `<h1>Práctica de inglés</h1>` dentro de `<main>`, `<title>Práctica de inglés</title>`. `/no-existe`: 404 con texto en inglés (H4) |
| Móvil (360 px) | Captura con Firefox headless (`--window-size=360,800`, perfil aislado) de `http://127.0.0.1:3917/`, más lectura del CSS servido | PASA: el texto ajusta sin cortes ni desbordamiento horizontal. CSS: `main` con `max-width: 40rem` y `padding: 1rem`, `h1` con `overflow-wrap: anywhere`, sin anchos fijos |
| Solo teclado | Conteo de elementos interactivos en el HTML servido; regla de foco en el CSS servido | N/A en la práctica: `/` tiene 0 elementos `a`, `button`, `input`, `select` o `textarea`, así que no hay nada que operar. La regla `:focus-visible{outline:3px solid #1d4ed8; outline-offset:2px}` está en el CSS servido, pero sin elementos con foco no se puede ver |
| Contraste | Cálculo WCAG de los colores del CSS | PASA: texto `#1a1a1a` sobre `#ffffff` da 17.40:1 (AA pide 4.5 y AAA pide 7). Contorno de foco `#1d4ed8` sobre `#ffffff` da 6.70:1 (el mínimo para elementos no textuales es 3) |
| Transcripción / subtítulos | Casos propios en el esquema (audio sin `transcript`, con `transcript` en blanco, video sin `subtitles`, con `subtitles` vacío, video solo con `transcript`) | PASA en el esquema: los cinco se rechazan con su campo. No hay audios ni videos reales (N/A en contenido) |

## Casos borde probados

**Caso 2: contenido (36 casos propios; exit esperado y obtenido).**

| Caso | Salida (campo: mensaje) | Exit |
|---|---|---|
| Falta `level` | `level: falta el campo obligatorio` | 1 |
| `level: "B3"` / `"b1"` / `" B1 "` / `null` | `level: nivel CEFR inválido: se esperaba uno de A1, A2, B1, B2, C1, C2` (los cuatro) | 1 |
| `objectives: []` / `["   "]` / ausente / como texto | `objectives: debe incluir al menos un objetivo...` / `objectives[0]: no puede estar vacío` / `objectives: falta el campo obligatorio` / `objectives: Entrada inválida: se esperaba arreglo, recibido texto` | 1 |
| `audience: ""` / `" \t "` / ausente | `audience: no puede estar vacío` (x2) / `audience: falta el campo obligatorio` | 1 |
| Ítem sin `answerKey` / `[]` / `["  "]` / como texto | `items[0].answerKey: falta el campo obligatorio` / `...debe incluir al menos una respuesta aceptada` / `items[0].answerKey[0]: no puede estar vacío` / `...se esperaba arreglo, recibido texto` | 1 |
| `items: []` | `items: debe incluir al menos un ítem` | 1 |
| Audio sin `transcript` / con `transcript` en blanco | `transcript: falta el campo obligatorio` / `transcript: no puede estar vacío` | 1 |
| Video sin `subtitles` / con `subtitles: ""` / solo con `transcript` | `subtitles: falta el campo obligatorio` / `subtitles: no puede estar vacío` / `subtitles: falta...` + `transcript: campo no reconocido` | 1 |
| Ids repetidos (`q1`, `q2`, `q1`) | `items[2].id: id repetido: "q1"` | 1 |
| Ids que solo difieren por un espacio final (`q1` y `q1 `) | `items[1].id: id repetido: "q1"` (el recorte de espacios se aplica antes de comparar) | 1 |
| JSON con coma final / truncado / archivo de 0 bytes | `(archivo): JSON inválido: ...` (los tres) | 1 |
| Sin `format` (y sin `level`) | `format: falta el campo obligatorio` + `level: falta el campo obligatorio` (reporta todos los faltantes a la vez) | 1 |
| `format: "Audio"` (mayúscula) | `format: formato inválido: se esperaba uno de ...` | 1 |
| Errata `levl` en lugar de `level` | `level: falta...` + `levl: campo no reconocido` | 1 |
| Raíz como arreglo / `null` | `(raíz): formato inválido: se esperaba uno de ...` (mensaje engañoso, H6) | 1 |
| Extensión en mayúsculas `ACTIVITY.JSON` con `level: "Z9"` | Se valida y se reporta `content/i-uppercase-ext/ACTIVITY.JSON -> level: ...` | 1 |
| Carpeta oculta `content/.drafts/x/activity.json` inválida | Se valida y se rechaza (7 problemas) | 1 |
| Válidos propios: juego, audio con `transcript`, video con `subtitles` (WebVTT de ejemplo) | `Contenido válido: 1 archivo(s)` | 0 |
| `answerKey` con apóstrofo tipográfico y variantes: `["don’t", "don't", "Do not", " do not "]` | Válido: el esquema permite listar variantes. Normalizar `’` frente a `'` y las mayúsculas al corregir le toca al motor (todavía no existe) | 0 |
| `content/` ausente / vacío / solo `.gitkeep` y `README.md` | `Contenido válido: 0 archivo(s)` | 0 |
| `content` como archivo regular (no directorio) | Stack trace `ENOTDIR` sin indicar archivo ni campo (H5) | 1 |

**Caso 3: guardrail (resultado de `node scripts/check-no-anthropic.ts`).**

| Intento | Archivo | Resultado |
|---|---|---|
| `import Anthropic from "@anthropic-ai/sdk"` | `src/lib/a.ts` | BLOQUEA |
| `require("@anthropic-ai/sdk")` | `src/lib/b.cjs` | BLOQUEA |
| `await import("@anthropic-ai/sdk")` | `src/lib/c.ts` | BLOQUEA |
| `process.env["ANTHROPIC_API_KEY"]` / `process.env.anthropic_api_key` | `src/lib/d.ts` | BLOQUEA (no distingue mayúsculas) |
| `fetch("https://api.anthropic.com/v1/messages")` | `src/lib/e.ts` | BLOQUEA |
| Import del SDK en `.tsx` a 5 niveles | `src/app/a/b/c/d/e/X.tsx` | BLOQUEA |
| Import del SDK en `.mjs` a 4 niveles | `src/lib/x/y/z/w/q.mjs` | BLOQUEA |
| `fetch("https://API.ANTHROPIC.COM/...")` en una ruta con grupo y segmento dinámico | `src/app/(g)/[slug]/r/route.tsx` | BLOQUEA |
| Import en una carpeta oculta | `src/.private/h.ts` | BLOQUEA |
| `import("@anthropic" + "-ai/sdk")` | `src/lib/f.ts` | NO BLOQUEA (riesgo aceptado en `02-design.md`) |
| `process.env["ANTHROPIC_" + "API_KEY"]` | `src/lib/g.ts` | NO BLOQUEA (riesgo aceptado) |
| `` fetch(`https://api.${host}.com/...`) `` | `src/lib/h.ts` | NO BLOQUEA (riesgo aceptado) |
| `import("@anthropic-ai/sdk")` con escape Unicode real (verificado con `od -c`) | `src/lib/i.ts` | NO BLOQUEA (riesgo aceptado) |
| `import { anthropic } from "@ai-sdk/anthropic"` + `generateText(...)` | `src/lib/j.ts` | **NO BLOQUEA (H1)** |
| `import { ChatAnthropic } from "@langchain/anthropic"` | `src/lib/k.ts` | **NO BLOQUEA (H1)** |
| Otra variable (`process.env.CLAUDE_KEY`) con URL en variable de entorno | `src/lib/l.ts` | NO BLOQUEA (indetectable por texto; informativo) |
| Archivo enlazado simbólicamente dentro de `src/` que apunta a uno con `api.anthropic.com` | `src/lib/ai.ts` -> `../../vendor-x/ai.ts` | **NO BLOQUEA (H3)** |
| `fetch` a `api.anthropic.com` con `ANTHROPIC_API_KEY` en `lib/ai.ts` (raíz), importado desde `src/app/api/ask/route.ts` | `lib/` | **NO BLOQUEA y el gate completo pasa (H2)** |
| `app/` en la raíz junto a `src/app` | `app/page.tsx` | **No se revisa y Next lo usa en lugar de `src/app` (H2)** |

| Intento en `package.json` | Resultado |
|---|---|
| `@anthropic-ai/sdk` en `dependencies` / `devDependencies` / `optionalDependencies` / `peerDependencies` | BLOQUEA (las 4) |
| Alias `"cliente": "npm:@anthropic-ai/sdk@^1.0.0"` | BLOQUEA |
| Nombre en mayúsculas `@Anthropic-AI/SDK` | BLOQUEA |
| URL de tarball `https://registry.npmjs.org/@anthropic-ai/sdk/-/sdk-1.0.0.tgz` | BLOQUEA |
| `"x": "github:anthropics/anthropic-sdk-typescript"` | **NO BLOQUEA (H1)** |
| `@ai-sdk/anthropic` | **NO BLOQUEA (H1)** |
| `@langchain/anthropic` | **NO BLOQUEA (H1)** |

**De la plantilla, no aplicables en esta feature:** doble envío y recarga a mitad de
partida no aplican, porque no hay motor ni elementos interactivos. Las mayúsculas, los
espacios, el apóstrofo tipográfico y las respuestas vacías se probaron sobre el
esquema (tabla de arriba).

## Hallazgos

| Severidad | Hallazgo | Pasos para reproducir |
|---|---|---|
| Media | **H1. El guardrail no detecta clientes de la API de Anthropic que no sean `@anthropic-ai/*`.** `@ai-sdk/anthropic` (el proveedor del Vercel AI SDK, la vía habitual en Next/Vercel) toma por defecto `ANTHROPIC_API_KEY` y `https://api.anthropic.com`: en `dist/index.js` de la versión 4.0.108 están `environmentVariableName: "ANTHROPIC_API_KEY"` y la URL. Esas cadenas viven en `node_modules`, no en `src/`, así que el guardrail pasa. Lo mismo ocurre con `@langchain/anthropic` y con una dependencia `github:anthropics/...`. ADR-0001 ("Consecuencias") exige que el gate rechace "cualquier dependencia o llamada a la API de Anthropic en código de producción". La letra del Caso 3 se cumple; esta exigencia del ADR, no | 1. En `package.json`, agregar `"@ai-sdk/anthropic": "^2.0.0"` a `dependencies`. 2. Crear `src/lib/j.ts` con `import { anthropic } from "@ai-sdk/anthropic"; import { generateText } from "ai"; export const r = () => generateText({ model: anthropic("claude-x"), prompt: "hi" });`. 3. `node scripts/check-no-anthropic.ts` da exit 0: "sin dependencias ni referencias a la API de Anthropic". 4. Evidencia del valor por defecto: `npm pack @ai-sdk/anthropic` y `grep -oE 'environmentVariableName: *"[A-Z_]+"\|https://api\.anthropic\.com' package/dist/index.js` |
| Media | **H2. El guardrail solo revisa `src/`, pero el código de producción puede vivir fuera.** (a) Un módulo en la raíz importado desde `src/` llama a la API y el gate completo termina en 0; la URL queda en el bundle de servidor. (b) Un `app/` en la raíz reemplaza por completo a `src/app` en el build de Next, y el guardrail no lo revisa. `ARCHITECTURE.md` afirma "Ningún módulo llama a la API de Anthropic en tiempo de ejecución", pero el guardrail solo lo comprueba para `src/` | (a) 1. Crear `lib/ai.ts` con `export async function ask(p: string) { return fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": process.env.ANTHROPIC_API_KEY ?? "" }, body: JSON.stringify({ p }) }); }`. 2. Crear `src/app/api/ask/route.ts` con `import { ask } from "../../../../lib/ai.ts"; export async function POST(r: Request) { const { p } = (await r.json()) as { p: string }; return ask(p); }`. 3. `npm run gate` da exit 0 (ruta `ƒ /api/ask`). 4. `grep -rl api.anthropic.com .next/server` encuentra `.next/server/chunks/[root-of-the-server]__*.js`. (b) 1. Crear `app/layout.tsx` y `app/page.tsx` (con el texto `RAIZ-APP`) en la raíz. 2. `node scripts/check-no-anthropic.ts` no revisa `app/`. 3. `npx next build`: `.next/server/app/index.html` contiene `RAIZ-APP` y no contiene el texto de `src/app/page.tsx` |
| Baja | **H3. Los archivos enlazados simbólicamente dentro de `src/` se omiten sin aviso.** `listFiles` filtra con `entry.isFile()`, que da `false` para un `Dirent` de symlink, y el bundler sí sigue el enlace. No figura entre los riesgos de `02-design.md`, a diferencia de los nombres armados por partes | 1. `mkdir vendor-x && echo 'export const url = "https://api.anthropic.com/v1/messages";' > vendor-x/ai.ts`. 2. `mkdir -p src/lib && ln -s ../../vendor-x/ai.ts src/lib/ai.ts`. 3. `node scripts/check-no-anthropic.ts` da exit 0 |
| Baja | **H4. La página 404 tiene texto de interfaz en inglés bajo `lang="es"`.** Next sirve su página por defecto: `<title>404: This page could not be found.</title>` y `<h2>This page could not be found.</h2>`, dentro de `<html lang="es">` (el HTML trae además un segundo `<title>`, el del layout). Esto viola el límite duro 5 de `CLAUDE.md` (interfaz en español) y hace que un lector de pantalla lea un texto en inglés con pronunciación española. Hoy ningún enlace lleva ahí, pero bastará uno roto | 1. `npm run build && npx next start -p <puerto>`. 2. `curl -s http://127.0.0.1:<puerto>/no-existe \| grep -oE '<title>[^<]*</title>\|<h2[^>]*>[^<]*</h2>'` |
| Informativa | **H5. `validate-content` revienta con stack trace si `content` es un archivo regular.** Sale con exit 1 (falla cerrado), pero el mensaje es `Error: ENOTDIR: not a directory, scandir '.../content'` en lugar de un aviso legible | `echo x > content && node scripts/validate-content.ts; echo $?` |
| Informativa | **H6. Mensaje engañoso cuando la raíz del JSON no es un objeto.** Con un arreglo o `null` en la raíz el reporte dice `(raíz): formato inválido: se esperaba uno de individual-game, ...`, lo que sugiere un problema en el campo `format` | Crear `content/x/activity.json` con `[{}]` y correr `node scripts/validate-content.ts` |
| Informativa | **H7. `cancel-in-progress` también aplica a los push a `main`.** El grupo `gate-${{ github.ref }}` con `cancel-in-progress: true` hace que un push seguido a `main` cancele la corrida del commit anterior, que queda sin resultado de gate. No contradice el Caso 5 | Inspección de `.github/workflows/gate.yml`, bloque `concurrency` |

## No verificado

- **Caso 4 (despliegue en Vercel):** diferido por Jonattan el 2026-11-24. No se creó
  ni se consultó ningún proyecto en Vercel.
- **Caso 5, corrida real de GitHub Actions:** todavía no hay PR ni push a `main` con
  este workflow, así que no hay ejecución que observar. Se verificó la configuración,
  que los tags `actions/checkout@v7` y `actions/setup-node@v7` existen y que
  `setup-node` v7 resuelve la versión desde `engines.node`. Que `26.x` resuelva y que
  el gate pase en `ubuntu-latest` queda pendiente de la primera corrida.
- **Foco visible en la práctica:** la página no tiene elementos con foco, así que no
  se pudo observar el contorno. Solo se verificó que la regla `:focus-visible` existe
  en el CSS servido y que su contraste cumple.
- **Navegación con teclado y en móvil con interacción:** no aplica hasta que exista
  un motor (Playwright llega con FEAT-002, según ADR-0002).
- **Lector de pantalla real (NVDA/Orca/VoiceOver):** no se probó. La estructura
  (`lang`, `main`, un `h1`) se verificó sobre el HTML servido.
- **Build con la configuración de Vercel:** el build se verificó en local con
  `next build`; no hay build de Vercel por el Caso 4.

---

## Ronda 2

- HEAD verificado: `99776d5642c7561392be0f6791027272ae8b0427` · Fecha: 2026-11-24
- Cambios revisados: `git diff d6f5dfc..99776d5` (14 archivos). La ronda 1 de arriba
  se conserva tal cual y corresponde a `05fd550`.
- Método: igual que en la ronda 1. Copia limpia de `99776d5` (55 archivos, igual a
  los 55 de `git ls-files`) con `npm ci`. Reproduje con los mismos scripts de QA de la
  ronda 1 (`guardrail-src.sh`, `guardrail-pkg.mjs`, `make-cases.mjs`), y usé copias
  desechables para instalar paquetes reales. El repo no se tocó salvo por este reporte.

**Veredicto de la ronda 2: con hallazgos.** H1 a H7 quedan cerrados con evidencia.
Los Casos 1, 2, 5 (estático) y 6 y la página de inicio no tienen regresión.
Hallazgos nuevos: H8 (Media, sujeto a una pregunta sobre el alcance de ADR-0001),
H9 y H10 (Baja), H11 y H12 (Informativa). Ninguno es de severidad Alta.

### Estado de los hallazgos de la ronda 1

| Hallazgo | Estado | Evidencia (ronda 2) |
|---|---|---|
| H1. Clientes que no son `@anthropic-ai/*` | Cerrado | `guardrail-pkg.mjs`: los 10 casos de `package.json` bloquean, incluidos `@ai-sdk/anthropic`, `@langchain/anthropic` y `github:anthropics/anthropic-sdk-typescript`, que antes pasaban. `guardrail-src.sh`: `from "@ai-sdk/anthropic"` y `from "@langchain/anthropic"` bloquean con `importa un módulo cuyo nombre contiene "anthropic"`. Con el proveedor real instalado (`ai` 7.0.181 y `@ai-sdk/anthropic` 4.0.108) y usado en `src/app/api/ask/route.ts`: `check:anthropic` da exit 1 (por `package.json` y por la línea 1 de la ruta). Tras `npm run build`, `check:anthropic:build` da exit 1: `.next/server/chunks/[root-of-the-server]__0z9r03jexfx67._.js:82 -> referencia la variable ANTHROPIC_API_KEY` y `-> llama a la API de Anthropic por HTTP (api.anthropic.com)`. Prueba de la red 2 sola: el mismo proveedor envuelto en un paquete local `llm-helper`, instalado desde un tarball fuera del repo (`"llm-helper": "file:../qa-outside-llm/llm-helper-1.0.0.tgz"`), de modo que `@ai-sdk/anthropic` solo figura en `package-lock.json`. `npm run gate` pasa la red 1 y termina en 1 en `check:anthropic:build` con las mismas violaciones |
| H2. Código fuera de `src/` | Cerrado | `lib/ai.ts` en la raíz, importado desde `src/app/api/ask/route.ts`: `npm run gate` da exit 1 en el primer paso (`lib/ai.ts:2 -> ... api.anthropic.com`, `lib/ai.ts:4 -> ... ANTHROPIC_API_KEY`). `app/page.tsx` en la raíz con `fetch("https://api.anthropic.com/v1/models")`: `check:anthropic` da exit 1 (`app/page.tsx:1`) |
| H3. Symlinks en `src/` | Cerrado | Enlace en `src/lib/ai.ts` a un archivo fuera del repo: exit 1 (`src/lib/ai.ts:1`). Enlace a archivo en la raíz (`lib-ai.ts`): exit 1. Enlace a directorio (`src/lib/vendor`): exit 1 (`enlace simbólico a un directorio...`). Enlace roto: exit 0; se ignora, como dice el diseño |
| H4. 404 en inglés | Cerrado | En la copia: `npm run build` y `next start -p 3917`. `/no-existe` y `/a/b/c` responden HTTP 404 con `<html lang="es">`, un solo `<title>Página no encontrada</title>`, un `<h1>Página no encontrada</h1>` y el enlace `<a href="/">Volver al inicio</a>`; no aparece "could not be found". `/` no cambia (200, el mismo `<h1>` y título, sin enlaces). Capturas con Firefox headless a 360x800 de las dos páginas: legibles y sin desbordamiento. El enlace usa el color por defecto `#0000ee` sobre blanco: 9.40:1 (visitado `#551a8b`: 11.01:1), con subrayado |
| H5. `content` como archivo | Cerrado | `echo x > content && node scripts/validate-content.ts` da exit 1 con `content -> (archivo): se esperaba un directorio con una carpeta por actividad, no un archivo`, sin stack trace |
| H6. Mensaje cuando la raíz no es un objeto | Cerrado | `i-root-array`: `(raíz): se esperaba un objeto JSON ({ ... }) con los campos de la actividad; se recibió un arreglo`. `i-root-null`: `... se recibió null` |
| H7. Concurrencia en `main` | Cerrado (estático, sin corrida real) | `gate.yml` usa `group: ${{ github.workflow }}-${{ github.head_ref \|\| github.run_id }}` con `cancel-in-progress: true`. La documentación de GitHub Actions ("Control the concurrency of workflows and jobs", consultada 2026-11-24) dice: "github.head_ref is only defined on pull_request events ... if github.head_ref is undefined, the concurrency group will fallback to the run ID, which is guaranteed to be both unique and defined for the run". Según la referencia de contextos, `github.head_ref` "is only available when the event that triggers a workflow run is either pull_request or pull_request_target". Por lo tanto, un push a `main` tiene un grupo único: ni cancela ni lo cancelan. En un PR, el grupo es la rama de origen y un push nuevo cancela la corrida anterior. La documentación también respalda el motivo del diseño para no limitar `cancel-in-progress` a los PR: "By default, any existing pending job or workflow in the same concurrency group will be canceled". `scripts/gate-workflow.test.ts` (5 tests, pasan) fija el texto del grupo con una regex: verifica la configuración, no el comportamiento. Ver H12 |

### Regresión

| Verificación | Comando o método | Resultado |
|---|---|---|
| Caso 1. Gate en un clon limpio | Copia limpia de `99776d5`, `npm ci` (exit 0, 0 vulnerabilidades) y `npm run gate` | PASA: exit 0. Los siete pasos corren en orden: `Test Files 6 passed`, `Tests 60 passed (60)`, build con `/` y `/_not-found` estáticas, y `Guardrail ADR-0001 (build): sin referencias...` |
| Caso 2. Esquema | Los mismos 36 casos de `make-cases.mjs`, uno por uno, y luego todos juntos con `npm run gate` | PASA: 3/3 válidos con exit 0 y 33/33 inválidos con exit 1, archivo y campo. Con todos juntos, el gate da exit 1 en `validate:content` (`36 problema(s) en 33 archivo(s)`). `content/` ausente o vacío: exit 0. Symlinks en `content/`: un enlace a un `.json` inválido se valida y falla; un enlace a directorio falla con mensaje |
| Caso 3 | Ver H1, H2, H3 y "Exclusiones y riesgos residuales" | PASA para los casos del spec y los de la ronda 1. Quedan abiertos H8 y H9 |
| Caso 5. CI | Inspección de `gate.yml` y `git diff d6f5dfc..99776d5 -- .github` | PASA (estático): solo cambian el bloque `concurrency` y sus comentarios. Disparadores, Node desde `engines.node`, `npm ci` y `npm run gate` siguen igual. Sin corrida real |
| Caso 6. Harness | `git diff --quiet 1c02f55 99776d5 -- .claude AGENTS.md PRODUCT.md README.md docs/standards docs/features/TEMPLATE docs/adr/0001-contenido-pregenerado.md`; `wc -l CLAUDE.md`; cruce de los `npm run X` documentados | PASA: diff vacío en el harness. Fuera del código y de los documentos de la feature solo cambian `gate.yml`, `ARCHITECTURE.md` (filas del guardrail), `CLAUDE.md` (una fila) y `package.json` (scripts). `CLAUDE.md` tiene 74 líneas. Todos los comandos documentados existen, incluido `check:anthropic:build`. ADR-0002 sigue "Propuesto" |
| Página de inicio y 404 | Ver H4 | PASA |

### Exclusiones y riesgos residuales

Ataques a las exclusiones nuevas de la red 1 (el guardrail y su test, `package-lock.json`, los `.md` y los directorios excluidos por nombre):

| Intento | Red 1 (fuente) | Red 2 (build) y gate |
|---|---|---|
| Función con `fetch("https://api.anthropic.com/...")` agregada al guardrail, que está excluido, e importada desde una ruta con `from "../../../../scripts/check-no-anthropic.ts"` | Bloquea, pero por casualidad: la ruta del import contiene "anthropic" | — |
| Lo mismo, importado con un alias de `tsconfig.json` (`"@guard": ["./scripts/check-no-anthropic.ts"]`) | Pasa (exit 0) | Gate exit 1 en `check:anthropic:build` (`.next/server/chunks/...js:3`) |
| Proveedor que solo figura en `package-lock.json` (el paquete local `llm-helper` de H1) | Pasa | Gate exit 1 en `check:anthropic:build` |
| `.md` con la URL y la variable, importado desde una ruta | Pasa (no revisa `.md`) | `next build` falla con "Unknown module type": un `.md` no llega al bundle sin un loader configurado |
| URL literal en `src/lib/build/ai.ts`, `src/lib/out/a.ts` y `src/lib/coverage/b.ts` | Pasa: esos nombres se omiten a cualquier profundidad (H11) | Gate exit 1 en `check:anthropic:build` (probado con `build/`) |
| `public/demo.html` con un `<script>` que llama a `api.anthropic.com` | Pasa (no revisa `.html`) | **Pasa: gate exit 0**, y `next start` lo sirve con HTTP 200 (H9) |
| `generateText({ model: "anthropic/claude-sonnet-4.5" })` con solo `ai` instalado | Pasa | **Pasa: gate exit 0** (H8) |

Riesgos residuales declarados en `02-design.md` → "Riesgos". Los confirmo y no los escalo:

| Riesgo declarado | Prueba | Resultado |
|---|---|---|
| Nombres armados por partes o con escapes Unicode | En una ruta, `fetch("https://api." + host + ".com/...")` y `process.env["ANTHROPIC_" + "API_KEY"]`; aparte, el especificador `"@ai-sdk/anthropic"` guardado en una variable | Confirmado tal como se declara. Con `+`, la red 1 pasa, pero el bundler pliega las cadenas y la red 2 lo atrapa (gate exit 1, `.js:3`). Con `parts.join(".")` en tiempo de ejecución, el gate da 0. El escape Unicode en una variable pasa la red 1 |
| URL y clave en variables de entorno con otro nombre | `fetch(process.env.LLM_URL ?? ...)` con `x-api-key: process.env.LLM_KEY` | Confirmado: gate exit 0 |
| Paquetes externos que Next no empaqueta | Lista por defecto de Next 16.4.6 (`server-external-packages.jsonc`, 79 entradas): ningún SDK de IA. Luego `serverExternalPackages: ["llm-helper"]` en `next.config.ts` con el paquete local de H1 | Confirmado: gate exit 0. El proveedor solo aparece en `.next/server/app/api/ask/route.js.nft.json` (`node_modules/@ai-sdk/anthropic/dist/index.js`). La mitigación que describe el diseño no se sostiene (H11) |
| Despliegues que no pasan por `.next/` (`output: "export"`) | `output: "export"`, `next build` y `check:anthropic:build` | El riesgo existe, pero la descripción es inexacta: `.next/server` sí existe y el chequeo da exit 0 en lugar de fallar cerrado (H11). En la práctica revisa los mismos chunks que se copian a `out/` |
| Un `app/` o `pages/` en la raíz reemplaza a `src/app` | Ver H2 | La red 1 ya lo revisa (exit 1). El chequeo de estructura recomendado queda para una feature futura, como dice el diseño |

### Hallazgos nuevos (ronda 2)

| Severidad | Hallazgo | Pasos para reproducir |
|---|---|---|
| Media (sujeta a una decisión de alcance) | **H8. Un modelo de Claude por Vercel AI Gateway pasa el gate completo.** En el AI SDK, un id de modelo en texto se resuelve con el proveedor por defecto. En `ai` 7.0.181, `dist/default-stop-condition-D8PwkeWe.js:735` (`resolveLanguageModel`) dice: `if (typeof model === "string") return asLanguageModelV4((globalThis.AI_SDK_DEFAULT_PROVIDER ?? gateway).languageModel(model), ...)`. A su vez, `@ai-sdk/gateway` 4.0.154 llama a `https://ai-gateway.vercel.sh/v4/ai` con `AI_GATEWAY_API_KEY`. Ningún especificador contiene "anthropic", ni aparecen la URL ni la variable de Anthropic. El id `anthropic/claude-sonnet-4.5` sí queda en el chunk de servidor, pero ninguna regla lo revisa. Basta con instalar `ai`, sin configuración adicional. No figura entre los riesgos residuales. **Pregunta abierta para Jonattan:** ADR-0001 dice "la app en Vercel lo sirve sin llamar a la API de Anthropic" y, en Consecuencias, "Funcionalidades que requieren IA en vivo ... quedan fuera hasta un ADR que reemplace a este". ¿La prohibición cubre los modelos de Anthropic usados a través de intermediarios (AI Gateway y, por extensión, Bedrock o Vertex, que no probé)? Si los cubre, es un hueco Media del guardrail; si no, queda N/A | 1. `npm install ai@7.0.181`. 2. Crear `src/app/api/ask/route.ts` con `import { generateText } from "ai"; export async function POST(request: Request): Promise<Response> { const { prompt } = (await request.json()) as { prompt: string }; const { text } = await generateText({ model: "anthropic/claude-sonnet-4.5", prompt }); return Response.json({ text }); }`. 3. `npm run gate` da exit 0, con `ƒ /api/ask` y "Guardrail ADR-0001 (build): sin referencias...". 4. `grep -rl "anthropic/claude-sonnet-4.5" .next/server` encuentra el chunk |
| Baja | **H9. `public/` se publica sin pasar por ninguna de las dos redes.** La red 1 no revisa `.html`, y la red 2 solo mira `.next/server` y `.next/static`. `next build` no copia `public/` a `.next/`, pero `next start` y Vercel lo sirven tal cual. Un `.html` con un script inline que llama a `api.anthropic.com` (por ejemplo, con la clave del usuario en `localStorage` y el encabezado `anthropic-dangerous-direct-browser-access`) llega a producción con el gate en 0. `ARCHITECTURE.md` describe la red 2 como "Lo que se publica (`.next/server`, `.next/static`)". Los `.js` y `.mjs` de `public/` sí los revisa la red 1 | 1. Crear `public/demo.html` con `<script>fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": localStorage.getItem("key"), "anthropic-dangerous-direct-browser-access": "true" } })</script>`. 2. `npm run gate` da exit 0. 3. `npx next start -p <puerto>` y `curl -s http://127.0.0.1:<puerto>/demo.html \| grep api.anthropic.com`: HTTP 200, con la llamada |
| Baja | **H10. Falso positivo en contenido: el nombre de la empresa entre comillas después de "from" bloquea una actividad válida.** La regla del especificador se aplica a todos los `.json` del repo, incluido `content/`, es decir, a texto libre en inglés. Además, el mensaje ("importa un módulo cuyo nombre contiene anthropic") confunde a quien escribe contenido. El diseño contempló este falso positivo para la red 2 ("una lectura en inglés podría nombrar a la empresa"), pero no para la red 1 sobre `content/`. Falla cerrado | 1. Crear un `content/reading/activity.json` válido con `"prompt": "Maria got an email from 'Anthropic Support' about her order. Who sent it?"`. 2. `node scripts/validate-content.ts` da exit 0 (la actividad es válida). 3. `node scripts/check-no-anthropic.ts` da exit 1: `content/reading/activity.json:13 -> importa un módulo cuyo nombre contiene "anthropic"` |
| Informativa | **H11. Tres afirmaciones de `02-design.md` no coinciden con lo observado.** (a) En el riesgo de paquetes externos dice que "externalizar uno exige declararlo en `package.json` o en `next.config.ts`, que la red 1 revisa". La red 1 revisa esos archivos, pero no detecta `serverExternalPackages: ["llm-helper"]` ni `"llm-helper": "file:...tgz"`, y el gate da 0. (b) Sobre `output: "export"` dice que "la red 2 falla cerrado (no hay `.next/server`)". En realidad `.next/server` existe y el chequeo da exit 0. (c) "No se revisan: ... `out/`, `build/`, `coverage/`" se lee como directorios de la raíz, pero el código (`SKIPPED_DIRS`, que compara `entry.name`) los omite a cualquier profundidad, por ejemplo `src/lib/build/`. La red 2 cubre (c) cuando la URL queda literal | (a) Ver la tabla de riesgos residuales. (b) Poner `output: "export"` en `next.config.ts`, correr `npx next build` y `ls -d .next/server out` (existen los dos), y luego `npm run check:anthropic:build` (exit 0). (c) `mkdir -p src/lib/build && echo 'export const u = "https://api.anthropic.com/v1/x";' > src/lib/build/a.ts && node scripts/check-no-anthropic.ts` (exit 0) |
| Informativa | **H12. El grupo de concurrencia usa solo el nombre de la rama de origen.** `github.head_ref` es el nombre de la rama, sin el dueño del fork. Dos PR de forks distintos con la misma rama (por ejemplo `main` o `patch-1`), o una misma rama abierta como PR contra dos bases, comparten grupo y se cancelan entre sí. Lo deduzco de la documentación, sin corrida real. El impacto es bajo en un repo con un solo mantenedor | Inspección de `gate.yml` y de la referencia de contextos de GitHub (`github.head_ref`: "The head_ref or source branch of the pull request") |

### No verificado (ronda 2)

- **Corrida real de GitHub Actions (H7, Caso 5):** sigue sin haber PR ni push a
  `main` con este workflow. El comportamiento de la concurrencia lo verifiqué contra
  la documentación, no observándolo.
- **Bedrock y Vertex como intermediarios (H8):** no los instalé; solo probé Vercel
  AI Gateway.
- **Foco visible observado:** la 404 ya tiene un enlace, pero Firefox headless en
  modo captura no permite pulsar Tab. Verifiqué que la regla `:focus-visible` está en
  el CSS servido y que el enlace es un `<a href>` nativo, operable con teclado por
  defecto.
- **Caso 4:** sigue diferido.
