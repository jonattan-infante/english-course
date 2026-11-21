# AGENTS.md — Catálogo de agentes

Agentes en `.claude/agents/`. Regla estructural: **quien hace nunca es quien
juzga.** Maker y checkers corren en contextos separados y arrancan desde los
artefactos en disco, no desde el contexto de quien los invoca.

| Agente | Tipo | Rol | Produce |
|---|---|---|---|
| `learning-designer` | Maker (contenido) | Convierte tema + material base en una propuesta pedagógica con recomendaciones propias; luego produce el contenido | `01-spec.md`, archivos en `content/` |
| `software-engineer` | Maker (código) | Implementa motores de juego y plataforma | Código, `02-design.md` |
| `language-auditor` | Checker (dominio) | Inglés correcto y natural, nivel CEFR, claves de respuesta, pertinencia pedagógica y cultural | `07-review.md` |
| `qa-engineer` | Checker (funcional) | Gate, casos del spec, móvil, teclado, accesibilidad | `05-qa-report.md` |

La sesión principal orquesta con la skill `/nueva-actividad`: el flujo de control
es determinista y vive en la skill, no en un agente orquestador.

## Flujo por feature de contenido

```
Jonattan: tema + material base
  └─► 00-brief.md
        └─► learning-designer: 01-spec.md (objetivos, nivel, formato, recomendaciones)
              └─► Jonattan aprueba alcance  ◄── punto de control humano
                    └─► learning-designer: content/   (+ software-engineer si hace falta un motor nuevo)
                          ├─► language-auditor: 07-review.md
                          └─► qa-engineer: 05-qa-report.md
                                └─► ¿bloqueantes? sí → vuelve al maker con los hallazgos
                                                  no → PR → Jonattan declara done
                                                         → fila en el catálogo de EXECUTION-PLAN
```

## Qué significa "proactivo" para cada agente

- `learning-designer`: no se limita al material base. Señala huecos, propone el
  formato más eficaz para el objetivo, sugiere actividades complementarias y
  advierte cuando el material no corresponde al nivel pedido.
- `language-auditor`: no solo marca errores; propone la corrección y explica por
  qué, y señala contenido correcto pero poco natural.
- `qa-engineer`: además de correr el gate, busca casos que el spec no previó
  (respuestas con mayúsculas, espacios, apóstrofos tipográficos, pantallas pequeñas).
- `software-engineer`: propone reutilizar un motor existente antes de crear uno nuevo.

## Roles que faltan a propósito

- **Producto**: Jonattan, con la plantilla de brief, hasta que el flujo ruede 2-3 features.
- **Orquestador**: la skill `/nueva-actividad`; un agente orquestador sería un punto
  de fallo no determinista.
- **DevOps/Seguridad**: comandos nativos (`/security-review`, Vercel MCP) hasta
  que exista código desplegado que lo justifique.
