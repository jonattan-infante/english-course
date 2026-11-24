# FEAT-001 — Esqueleto de la app y gate mecánico

> Feature de plataforma. Lo escribe la sesión de harness (2026-11-20); el diseño
> lo completa `software-engineer` en `02-design.md` al arrancar.

## Problema / valor

Hoy no hay código ni verificación mecánica: la calidad depende solo de la rúbrica
aplicada por un agente. Sin un gate, `qa-engineer` no tiene juez y cualquier
actividad puede romper la app sin que nadie lo note. Esta feature da la base para
que todas las siguientes se verifiquen con un comando.

## Alcance

- Incluye: app Next.js + TypeScript desplegable en Vercel; esquema de actividad
  (Zod) con nivel CEFR, objetivos, público y clave de respuestas obligatorios;
  validación de todo `content/`; lint, typecheck, tests y build en un solo comando;
  CI en GitHub Actions con el mismo comando; proyecto vinculado en Vercel.
- NO incluye: motores de juego, actividades reales, auth (D1), persistencia (D4).

## Criterios de aceptación

Caso 1. Gate en un comando
- Dado el repo recién clonado / Cuando se instala y se corre el gate / Entonces
  ejecuta lint, typecheck, validación de contenido, tests y build, y termina en 0.

Caso 2. El esquema rechaza actividades incompletas
- Dado un archivo en `content/` sin nivel CEFR, sin objetivo o sin clave de respuestas
- Cuando corre el gate / Entonces falla e indica archivo y campo faltante.

Caso 3. El gate rechaza la API de Anthropic en producción (ADR-0001)
- Dado código en `src/` que importa `@anthropic-ai/sdk` o referencia `ANTHROPIC_API_KEY`
- Cuando corre el gate / Entonces falla.

Caso 4. Despliegue — **DIFERIDO** por Jonattan el 2026-11-24 ("Por ahora no lo despliegues").
No se crea ni vincula proyecto en Vercel en esta feature; pasa al backlog.
- Dado un push a `main` / Cuando Vercel construye / Entonces la página de inicio
  responde 200 en el dominio de producción.

Caso 5. CI equivalente a local
- Dado un PR / Cuando corre GitHub Actions / Entonces ejecuta el mismo comando del Caso 1.

Caso 6. Regresión cero del harness
- Los documentos y agentes del harness siguen intactos y `ARCHITECTURE.md`
  → "Verificación" y `CLAUDE.md` → "Comandos" quedan actualizados con el gate real.

## Aprobación de Jonattan

- Fecha: 2026-11-20 · Cambios pedidos: ninguno ("Ok con todo").
- 2026-11-24 · Cambio de alcance: Caso 4 (despliegue) diferido al backlog.

## Definición de terminado

- [ ] Casos 1-3, 5 y 6 cubiertos con evidencia en `05-qa-report.md` (Caso 4 diferido)
- [ ] Stack confirmado en `02-design.md` (ADR si restringe el futuro)
- [ ] `EXECUTION-PLAN.md` actualizado; Jonattan declaró done
