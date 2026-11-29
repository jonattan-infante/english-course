# AGENTS.md — Catálogo de agentes

Agentes en `.claude/agents/`. Regla estructural: **quien hace nunca es quien
juzga.** Maker y checkers corren en contextos separados y arrancan desde los
artefactos en disco, no desde el contexto de quien los invoca.

| Agente | Tipo | Rol | Produce |
|---|---|---|---|
| `learning-designer` | Maker (contenido) | Convierte tema + material base en una propuesta pedagógica con recomendaciones propias; luego produce el contenido | `01-spec.md`, archivos en `content/` |
| `software-engineer` | Maker (código) | Implementa motores de juego y plataforma | Código, `02-design.md` |
| `game-designer` | Maker (juegos) | Recibe tema y objetivos y diseña un juego web con historia original: mecánica, escenas, progresión, puntaje y modalidad (ADR-0005), con la identidad visual vigente | Concepto en `01-spec.md`, guion de la historia, reglas del juego |
| `ui-designer` | Maker (diseño visual) | Propone direcciones visuales con maquetas y aplica la identidad elegida según `docs/standards/diseno-visual.md` | Maquetas, `01-spec.md` visual, estilos, identidad vigente del estándar |
| `language-auditor` | Checker (dominio) | Inglés correcto y natural, nivel CEFR, claves de respuesta, pertinencia pedagógica y cultural | `07-review.md` |
| `qa-engineer` | Checker (funcional) | Gate, casos del spec, móvil, teclado, accesibilidad, requisitos V1-V8 del estándar visual | `05-qa-report.md` |

La sesión principal orquesta con la skill `/nueva-actividad`: el flujo de control
es determinista y vive en la skill, no en un agente orquestador.

## Flujo por feature de contenido

```
Jonattan: tema + material base
  └─► 00-brief.md
        └─► learning-designer: 01-spec.md (objetivos, nivel, formato, recomendaciones)
              (+ game-designer: concepto de juego con historia, si el formato es un juego)
              └─► Jonattan aprueba alcance  ◄── punto de control humano
                    └─► learning-designer: content/   (+ software-engineer si hace falta un motor nuevo)
                                                       (+ game-designer: guion de la historia y reglas, si es un juego)
                                                       (+ ui-designer si la feature crea o cambia interfaz)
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
- `game-designer`: no se limita a envolver ejercicios en una historia. Propone
  conceptos distintos donde la mecánica practica el objetivo, señala cuándo un juego
  no es el mejor formato y dice qué necesita el servidor para que un puntaje sea confiable.
- `ui-designer`: no se limita a "que se vea bien". Propone direcciones distintas con
  maquetas sobre las pantallas reales, recomienda una y señala dónde la interfaz
  confunde o cansa al alumno (muros de texto, jerarquía plana, estados ambiguos).

## Roles que faltan a propósito

- **Producto**: Jonattan, con la plantilla de brief, hasta que el flujo ruede 2-3 features.
- **Orquestador**: la skill `/nueva-actividad`; un agente orquestador sería un punto
  de fallo no determinista.
- **Checker estético**: Jonattan. Un agente no tiene el gusto del dueño del producto;
  elige la dirección entre maquetas y aprueba el resultado. `qa-engineer` cubre la
  parte mecánica del estándar visual (V1-V8).
- **DevOps/Seguridad**: comandos nativos (`/security-review`, Vercel MCP) hasta
  que exista código desplegado que lo justifique.
