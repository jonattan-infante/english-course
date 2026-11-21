# ADR-0001 — Contenido pregenerado en desarrollo, sin API de Anthropic en producción

- Estado: **Aceptado**
- Fecha: 2026-11-20
- Decide: Jonattan

## Contexto

Jonattan quería usar su suscripción de Claude para las funcionalidades de IA de
la app en Vercel. Hecho verificado: la suscripción no incluye uso de la API; la
API se factura aparte en Console, aunque los planes Max, Ultra y Team incluyen
créditos mensuales de API ([soporte de Claude, art. 9876003](https://support.claude.com/en/articles/9876003),
consultado 2026-11-20). La suscripción sí cubre el uso de Claude Code, que es
donde trabajan los agentes de este repo.

Además, el principio 2 del proyecto exige que cada desarrollo sea auditado antes
de llegar al alumno, lo que es incompatible con contenido generado al vuelo.

## Decisión

Todo el contenido (ejercicios, claves, retroalimentación, guiones de audio) se
genera y audita en desarrollo con los agentes de Claude Code, se versiona como
datos en `content/` y la app en Vercel lo sirve sin llamar a la API de Anthropic.

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Híbrido: pregenerado + 1-2 funciones en vivo con API key | Agrega costo variable y gestión de secretos sin necesidad demostrada; se puede reabrir con un ADR nuevo cuando exista una funcionalidad concreta que lo pida |
| IA en vivo como núcleo | El contenido llegaría al alumno sin auditoría; costo crece con el uso |

## Consecuencias

- Cero costo variable de IA en producción y cero API key en Vercel.
- Toda actividad pasa por `language-auditor` y `qa-engineer` antes de publicarse.
- Funcionalidades que requieren IA en vivo (p. ej. corregir respuestas libres)
  quedan fuera hasta un ADR que reemplace a este.
- El gate debe rechazar cualquier dependencia o llamada a la API de Anthropic en
  código de producción (guardrail a implementar en FEAT-001).
