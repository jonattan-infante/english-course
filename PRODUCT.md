# PRODUCT.md — Para qué existe english-course

## Visión

Material alternativo para aprender inglés que complementa, no reemplaza, a un
curso formal: juegos individuales y competitivos, audios y videos con ejercicios.
Jonattan elige el tema y aporta el material base; un equipo de agentes lo
convierte en actividades de calidad verificada, proponiendo mejoras por iniciativa
propia.

## Por qué así (y no la alternativa obvia)

- **Contenido pregenerado, no generado al vuelo** (ADR-0001): cada actividad pasa
  por auditoría lingüística y funcional antes de que un alumno la vea. Generar en
  vivo impediría esa auditoría y añadiría costo variable de API.
- **Agentes proactivos, no ejecutores literales**: el valor no es transcribir el
  material base, sino detectar huecos, proponer formatos y garantizar que el
  inglés sea correcto y natural para el nivel declarado.

## Quién consume este sistema

| Consumidor | Qué recibe |
|---|---|
| Alumnos (adultos hispanohablantes); acceso abierto (ADR-0006) | Actividades jugables/escuchables, con interfaz e instrucciones en inglés simple (ADR-0008) |
| Jonattan (autor y curador) | Propuestas de los agentes, specs para aprobar, reportes de auditoría |
| Agentes de desarrollo | Artefactos en disco: brief, spec, rúbrica, reportes |

## Público objetivo

- Adultos con español como lengua materna.
- Nivel: cada actividad declara su nivel CEFR; no hay nivel único para el sitio.
- Variante de inglés: **americano** (ADR-0003).

## Formatos

| Formato | Descripción | Estado |
|---|---|---|
| Juego individual | Ejercicio interactivo con retroalimentación inmediata | Por construir |
| Juego competitivo | Asíncrono con ranking (ADR-0005): cada alumno juega cuando quiere y compite en una tabla compartida. Requiere D1 y D4 | Por construir |
| Audio | Escucha con transcripción y ejercicios; origen del audio pendiente (D2) | Por decidir |
| Video | Video con subtítulos y ejercicios; origen pendiente (D3) | Por decidir |

## Registro de alumnos

Jonattan pidió registrar las actividades hechas por cada alumno (qué jugó,
puntajes, rankings). Requiere identidad y persistencia, por lo que depende de las
decisiones D7 (identidad para el ranking) y D4 (base de datos). El acceso a la app es
abierto (ADR-0006).

## Vocabulario desambiguado

| Término | Aquí significa | NO confundir con |
|---|---|---|
| **Tema** | Referencia que da Jonattan (p. ej. "phrasal verbs de viaje") | El contenido producido |
| **Material base** | Insumo que aporta Jonattan (texto, lista, enlace, audio) | La actividad final |
| **Actividad** | Unidad que consume un alumno: un juego, un audio o un video con ejercicios | Una feature |
| **Feature (FEAT-XXX)** | Unidad de trabajo de desarrollo; puede producir una o varias actividades o una capacidad de la plataforma | Una actividad |
| **Registro de alumnos** | Progreso por alumno (qué hizo, puntaje); es funcionalidad del producto | Bitácora de desarrollo |
| **Bitácora de desarrollo** | `claude-progress.md` + `EXECUTION-PLAN.md`: qué se construyó, cuándo y con qué evidencia | Registro de alumnos |
| **Nivel** | Siempre CEFR (A1, A2, B1, B2, C1, C2) | "Básico/intermedio/avanzado" sin mapear a CEFR |
| **Auditoría** | Revisión hecha por un agente distinto al autor, con reporte en disco | Autorrevisión del autor |
| **Competitivo** | Asíncrono con ranking (ADR-0005): mejor puntaje de cada alumno en una tabla compartida | En vivo (misma partida simultánea), descartado por ahora |

## Qué NO es este sistema

- No es un curso completo con currículo, certificación ni evaluación formal.
- No es un LMS: no gestiona grupos, calificaciones oficiales ni pagos.
- No genera contenido con IA en tiempo de ejecución (ADR-0001).
- No es un repositorio de material con derechos de autor: el material base ajeno
  no se publica en el repo.

## Criterio de éxito del producto

1. El 100 % de las actividades publicadas tiene `07-review` aprobado y
   `05-qa-report` en verde, verificable en su carpeta de feature.
2. Cero errores bloqueantes de inglés reportados por alumnos en actividades
   publicadas (se registra en `EXECUTION-PLAN.md` → riesgos si ocurre).
3. Cada brief de Jonattan recibe al menos una recomendación propia de los agentes
   (formato, hueco del material o mejora), documentada en su `01-spec.md`.
4. Toda actividad funciona en móvil y es completable con teclado.
