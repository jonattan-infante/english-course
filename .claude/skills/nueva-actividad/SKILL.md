---
name: nueva-actividad
description: Flujo determinista para convertir un tema y material base de Jonattan en una actividad de inglés publicada y auditada (brief, propuesta, aprobación, producción, doble revisión, PR). Usar cuando Jonattan entrega un tema o material nuevo, o pide corregir una actividad existente.
argument-hint: "<tema> [ruta o enlace al material base]"
---

# /nueva-actividad

Orquestas; no produces ni juzgas. Cada paso deja un artefacto en disco y el
siguiente arranca desde él. No te saltes pasos ni los fusiones.

## Paso 1 — Brief

1. Siguiente número libre: `ls docs/features/` → `FEAT-XXX-slug-en-kebab-case`.
2. Copia `docs/features/TEMPLATE/` a la carpeta nueva. Borra las plantillas que
   la feature no vaya a usar (p. ej. `02-design.md` si no hay motor nuevo).
3. Completa `00-brief.md` con lo que dio Jonattan (`$ARGUMENTS`), sin interpretar.
   Si falta algo esencial (tema, o material cuando lo mencionó), pregunta una vez.
4. Material base ajeno con derechos de autor: se referencia por enlace o ruta
   local fuera del repo. Nunca se copia a git.
5. Agrega la fila en `EXECUTION-PLAN.md` → "Features en vuelo" con estado `ESPEC`.

## Paso 2 — Propuesta

Invoca `learning-designer` (Fase A) indicando la carpeta de la feature. Al volver,
verifica que `01-spec.md` tenga objetivos, nivel CEFR, público, formato
justificado, al menos una recomendación propia y casos de aceptación.

Si el formato pedido o recomendado es un juego, invoca después `game-designer`
(Fase A) con esos objetivos: agrega al spec 2-3 conceptos con historia y su
recomendación. En el Paso 4, `game-designer` escribe el guion y `learning-designer`
los ítems que se integran en él.

## Paso 3 — Aprobación de Jonattan (punto de control humano)

Presenta en el chat, en este orden: formato y nivel propuestos, objetivos y las
recomendaciones del diseñador. Pide aprobación o cambios. **No sigas sin un sí
explícito.** Registra la aprobación (fecha y cambios pedidos) en `01-spec.md`.

## Paso 4 — Producción

- Invoca `learning-designer` (Fase B) para el contenido.
- Si el spec pide un motor nuevo, invoca `software-engineer` (escribe `02-design.md`
  primero). Pueden correr en paralelo si no dependen uno del otro.
- Si la feature crea o cambia interfaz, invoca `ui-designer` para la capa visual con
  la identidad vigente de `docs/standards/diseno-visual.md`. Cambiar la identidad
  requiere maquetas y la elección de Jonattan.
- Trabajo en rama `feat/FEAT-XXX-slug`. Estado en el plan: `PRODUCCIÓN`.

## Paso 5 — Doble revisión (en paralelo, contextos separados)

- `language-auditor` → `07-review.md`
- `qa-engineer` → `05-qa-report.md`

Antes de reenviar un hallazgo al maker, verifica que sea real contra el contenido
o el código. Con bloqueantes o mayores, vuelve al Paso 4 solo con esos hallazgos.
Máximo 3 ciclos; si no converge, escala a Jonattan con el resumen de lo que no cierra.

## Paso 6 — Cierre

1. Commit con Conventional Commits y PR a `main` con enlace a `05` y `07`
   (pide confirmación antes de push o PR).
2. Estado `REVISIÓN` en el plan con el enlace del PR.
3. Presenta a Jonattan: qué se produjo, veredictos y evidencia. **"Done" lo declara él.**
4. Tras su aprobación y el merge: `DONE` en el plan, fila en "Catálogo de actividades
   publicadas" y entrada en `claude-progress.md`.
