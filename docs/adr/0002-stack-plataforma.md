# ADR-0002 — Stack de la plataforma: Next.js + TypeScript, contenido JSON validado con Zod, gate único

- Estado: **Aceptado** (por Jonattan el 2026-11-28, sin cambios)
- Fecha: 2026-11-24
- Propone: `software-engineer` (FEAT-001) · Decide: Jonattan

## Contexto

`ARCHITECTURE.md` dejaba un stack "propuesto, a confirmar en FEAT-001". FEAT-001
lo implementó y lo verificó con un gate mecánico. Esta decisión condiciona todo
lo que viene: cómo se escriben los motores, cómo se guarda el contenido y qué
comando juzga cada feature. Detalle de versiones, dependencias y alternativas en
[`FEAT-001/02-design.md`](../features/FEAT-001-esqueleto-y-gate/02-design.md).

## Decisión

1. **App**: Next.js (App Router) + React + TypeScript, código en `src/`. Hoy:
   Next 16.4, React 19, TypeScript 5.9.
2. **Runtime y paquetes**: Node en la LTS activa que soporte Vercel, fijada en
   `package.json` → `engines.node` (hoy `26.x`). Gestor: npm, con
   `package-lock.json` versionado.
3. **Contenido**: archivos JSON en `content/`, una carpeta por actividad,
   validados con un esquema Zod en `src/content-schema/`. El esquema es la fuente
   de verdad de la forma del contenido; los motores lo extienden.
4. **Verificación**: `npm run gate` (lista blanca de dependencias, guardrail
   ADR-0001, validación de `content/`, ESLint con `eslint-config-next`,
   typecheck, Vitest y build) es el único juez mecánico y corre igual en local y
   en GitHub Actions.
5. **Dependencias**: solo las aprobadas en `scripts/approved-dependencies.json`,
   con motivo y feature (agregado en la ronda 3 de FEAT-001, decisión de
   Jonattan para cerrar el hallazgo H8 de QA).

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Astro u otro generador estático | Muy bueno para contenido, pero los juegos son interactivos y el registro de alumnos (D1, D4) pedirá servidor; Next cubre ambos con soporte nativo en Vercel |
| SPA con Vite | Sin prerenderizado ni rutas de servidor de serie; habría que armar a mano lo que Next ya da |
| pnpm o Bun | No están instalados en la máquina de desarrollo; npm basta para un proyecto de este tamaño |
| Contenido en YAML o MDX | JSON se lee sin dependencias y Zod lo valida directamente; MDX mezcla lógica con datos, y `content/` solo contiene datos |
| Jest | Necesita más configuración para TypeScript y ESM; Vitest funciona sin configuración |

## Consecuencias

- Un solo lenguaje (TypeScript) para motores, esquema y herramientas del gate.
- Toda actividad nueva pasa por el esquema: sin nivel CEFR, objetivos, público
  o clave de respuestas no entra (límite duro 4 de `CLAUDE.md`).
- Agregar un campo al contenido exige extender el esquema primero (objetos
  estrictos).
- Las versiones mayores (Node, Next, ESLint, TypeScript) se actualizan en una
  feature propia que pase el gate; no hace falta un ADR nuevo mientras se
  mantengan las piezas de esta decisión.
- Toda dependencia nueva es un cambio explícito en la lista aprobada, revisado
  en el PR. Un SDK de IA no entra sin un ADR que reemplace a ADR-0001.
- Playwright queda fuera hasta el primer motor (previsto en FEAT-002), cuando
  haya interacción que probar en móvil y con teclado.
