# claude-progress.md — Bitácora de sesiones de desarrollo

Continuidad entre sesiones de agente. **Leer al inicio, actualizar al final.**
La sesión nueva confía en lo escrito solo si dice cómo se verificó.

## Estado verificado actual

- Rama base: `main` @ `f0b65fe` (merge de PR #5, FEAT-003) en
  https://github.com/jonattan-infante/english-course (público), verificado con
  `gh pr view 5` (`MERGED 2026-11-29T18:08:23Z`); CI verde en `main` sobre `f0b65fe`
  (https://github.com/jonattan-infante/english-course/actions/runs/46293510539).
- FEAT-001, FEAT-002 y FEAT-003 `DONE`. Dos actividades A2 publicadas en
  https://english.jonattan.dev (Vercel, cada merge a `main` publica; DNS en Cloudflare
  sin proxy). En `main`: ADR-0001 a ADR-0007 y ADR-0009 aceptados. ADR-0008 (la app en
  inglés) está en la rama de FEAT-004.
- Identidad visual vigente: «Mosaico» (`docs/standards/diseno-visual.md`). Agentes nuevos:
  `ui-designer` y `game-designer`.
- Decisiones abiertas: D2, D3, D4 y D7 en `EXECUTION-PLAN.md`.
- Material base de FEAT-002: copia local ignorada en `materials/private/FEAT-002/`.

## Próximo paso

Mergear la [PR #9](https://github.com/jonattan-infante/english-course/pull/9) (FEAT-004 Entrega 1,
la app en inglés) con el CI en verde; Jonattan delegó el merge. Después, la Entrega 2 (bloques
didácticos, art-3) en una rama nueva desde `main`, según `02-design.md` §3, con H13, H14 y QA H2.

---

## Historial (más reciente primero)

### 2026-11-29 — FEAT-004 Entrega 1: la app en inglés

- Jonattan pidió "todo lo escrito en inglés" y eligió interfaz de la app, README y About (ADR-0008).
  README y About en inglés (PR #7). Spec de FEAT-004 aprobado con lo recomendado; ADR-0010
  (secuencia con bloques y marcado de idioma) aceptado.
- Pasos E1.1-E1.4 (plataforma, contenido, marcado y validador, estilos) en commits separados; gate
  en 0 con 250 tests. Revisión aprobada en rondas 1, 2 y 2b (instancia independiente para los 15
  textos que salieron de la redacción del auditor); QA verde en rondas 1 y 2.
- M1 (traductor) verificado con Playwright y Chromium inyectando el traductor real de Google, a
  pedido de Jonattan ("tú tienes playwright"). M2 (lector de pantalla) cubierta con el árbol de
  accesibilidad, por decisión de Jonattan ("dala por cubierta").
- Corrección propia: había dicho que no había Chrome ni lector de pantalla. Orca está instalado y
  Chromium se descargó a la caché de Playwright, fuera del proyecto.

### 2026-11-29 — Caída por el proxy de Cloudflare y vuelta a DNS only

- Entre las 20:27 y las 21:38 UTC (aprox.) el sitio quedó en un bucle de `308`: Cloudflare
  se conectaba a Vercel por HTTP (modo "Flexible") y Vercel redirigía a HTTPS. Vercel
  directo respondía 200 con su certificado. No se sabe qué cambió en Cloudflare.
- Jonattan pasó el registro `english` a DNS only. Verificado: CNAME a Vercel en el NS
  autoritativo, páginas 200, `server: Vercel`, sin headers NEL. ADR-0009 reemplaza ADR-0007.

### 2026-11-29 — Despliegue en english.jonattan.dev

- Jonattan autorizó el repo en la app de Vercel en GitHub. Proyecto `english-course`
  creado con la integración de GitHub, sin variables de entorno (`envs: []`).
- Deployment de producción `READY` sobre `f0b65fe`; dominio agregado y, tras el CNAME de
  Jonattan en Cloudflare, `misconfigured: false`. Verificado con `curl`: inicio y
  actividades 200, `/no-existe` 404, ninguna URL externa en el HTML, fuentes servidas desde
  el sitio, sin inyecciones de Cloudflare.
- El registro quedó con proxy (ADR-0006 pedía sin proxy); Jonattan: "no importa lo del dns
  only". Se registra en ADR-0007, con la excepción de V7 por los headers NEL de Cloudflare.

### 2026-11-29 — FEAT-003 identidad visual y cierre

- Harness: agentes nuevos `ui-designer` (maker visual) y `game-designer` (juegos con
  historia), estándar `docs/standards/diseno-visual.md` (V1-V8) y ADR-0005 (competitivo
  asíncrono con ranking) y ADR-0006 (acceso abierto y dominio).
- Jonattan eligió la dirección C «Mosaico» entre tres maquetas. QA en verde en la ronda 3;
  M1 y M2 por declaración de Jonattan ("Sí, todo OK").
- PR #5 mergeada (`f0b65fe`), CI verde en `main`. Done: Jonattan aprobó el resultado ("Si me
  gusta, aunque le falta material didactico") y pidió el merge ("mergealo tu").
- Hoja de ruta acordada: material didáctico (FEAT-004), luego el primer juego (FEAT-005),
  luego D7 y D4, luego el ranking.
- Incidente de proceso: durante la QA, el orquestador detuvo el servidor del puerto 3000 y
  borró una copia del scratchpad para liberar espacio; QA lo vio como externo. Regla: no
  limpiar copias ni detener servidores mientras un subagente trabaja.

### 2026-11-29 — Cierre de FEAT-002

- PR #4 mergeada con merge commit (`e70c564`); los 11 SHAs citados en los reportes
  están en `main` (`git merge-base --is-ancestor`). CI verde en `main`.
- Done de FEAT-002: Jonattan pidió el merge y arrancar FEAT-003 ("Mérgeala y arranca FEAT-003").

### 2026-11-28 a 2026-11-29 — FEAT-002 primer motor y actividades de arte

- Material base: taller "Art and Creative Expression" (A2.2), ajeno; copia local fuera
  de git. El enlace de Drive no se publica.
- `learning-designer` propuso el spec y Jonattan lo aprobó con las opciones recomendadas;
  `software-engineer` diseñó e implementó el motor `quiz` (ADR-0004, sin dependencias nuevas).
- Revisión lingüística: rechazada en ronda 1 (H1-H2 mayores); ronda 2 cerró H1-H8;
  como el autor adoptó textos del auditor, una instancia independiente los revisó
  (H9-H11 menores); ronda 3 aprobada. QA: rojo en ronda 1 (H1 Media: un test de
  FEAT-001 perdió cobertura al migrar fixtures), verde con riesgo aceptado en ronda 3.
- Decisiones de Jonattan: pruebas sin Playwright (opción A), ADR-0004, aplicar
  menores, aceptar el cambio de aserción del Caso 14, límite de 120 palabras solo en
  español, M1 y M2 aplazadas a FEAT-003 tras ver que la interfaz "está muy fea".
- Aprendizajes: (1) faltaba un rol de diseño visual: nadie tenía la estética y ningún
  criterio la evaluaba. (2) Un revisor que propone redacciones literales no puede
  aprobarlas; pedir al autor redacción propia evita la revisión extra. (3) Migrar
  fixtures puede vaciar un test sin tocar su aserción: QA lo detectó con mutaciones.

### 2026-11-28 — D6 cerrada: inglés americano

- Jonattan eligió inglés americano. ADR-0003; actualizados `PRODUCT.md`, la rúbrica,
  la plantilla `07-review.md` y los agentes `language-auditor` y `learning-designer`.

### 2026-11-28 — Cierre de FEAT-001

- PR #1 mergeada con merge commit (`a54c64c`) para conservar los SHAs citados en
  los reportes de QA; verificado con `git merge-base --is-ancestor` (8 SHAs en `main`).
- Rama `feat/FEAT-001-esqueleto-y-gate` borrada en local y en el remoto.
- CI verde en la PR (`98d5edc`, `e4b9e9f`) y en `main` (`a54c64c`).
- Done de FEAT-001: Jonattan delegó el merge y el cierre ("Hazlo tú").

### 2026-11-24 a 2026-11-28 — FEAT-001 esqueleto y gate

- `software-engineer` implementó; `qa-engineer` verificó en 3 rondas (maker y
  checker separados). Commits `05fd550`, `99776d5`, `6dde289`; reportes de QA
  `d6f5dfc`, `e5ca88b`, `d26816e`.
- Ronda 1: H1-H7 (guardrail solo veía `@anthropic-ai/` y `src/`, 404 en inglés).
  Ronda 2: H8-H12 (Claude vía Vercel AI Gateway pasaba el gate). Ronda 3: lista
  blanca de dependencias por decisión de Jonattan; quedan H13-H16 aceptados.
- Decisiones de Jonattan: Caso 4 (despliegue) diferido (2026-11-24); lista
  blanca de dependencias; H13-H16 al backlog; ADR-0002 aceptado (2026-11-28).
- Incidente: con la cuota del scratchpad llena, QA creó por error un archivo de
  prueba en el repo real; lo detectó y lo borró (verificado: `src/app/api` no
  existe). Mitigación: borrar copias de trabajo grandes del scratchpad entre rondas.
- Aprendizaje: perseguir proveedores con lista negra no converge; la lista blanca
  cierra por estructura. Cada ronda maker+QA costó ~400-600 mil tokens de subagentes.

### 2026-11-24 — Publicación del harness y arranque de FEAT-001

- Commit firmado `1c02f55` (harness, 23 archivos) y push a `main` del repo
  público `jonattan-infante/english-course` (`gh repo view`: `visibility: PUBLIC`).
- Bloqueos resueltos: token de `gh` inválido (Jonattan reautenticó) y clave SSH
  con passphrase fuera del agente (Jonattan corrió `ssh-add`).
- Corrección: la hipótesis de que Vercel estaba enlazado a otra cuenta de GitHub
  era falsa; el ID `8558872` es la instalación en `jonattan-infante`, con acceso
  restringido a repos elegidos.
- Hallazgo del harness: el hook mostró "sin commits" porque no se actualizó este
  archivo tras el commit. Regla: actualizar la bitácora en el mismo commit que
  cambia el estado.

### 2026-11-20 — Harness fundacional

- Creados: `CLAUDE.md`, `PRODUCT.md`, `ARCHITECTURE.md`, `EXECUTION-PLAN.md`,
  `AGENTS.md`, 4 agentes en `.claude/agents/`, skill `/nueva-actividad`, hook
  `SessionStart`, rúbrica de calidad, plantillas de feature, ADR-0001, spec de FEAT-001.
- Decisiones de Jonattan en la sesión: contenido pregenerado (ADR-0001); público
  adultos hispanohablantes; "registro de actividades" = registro por alumno;
  control de acceso queda abierto (D1).
- Hechos verificados con fuente:
  - La suscripción de Claude no incluye uso de la API; Max, Ultra y Team traen
    créditos mensuales de API ([soporte de Claude, art. 9876003](https://support.claude.com/en/articles/9876003)).
  - Vercel Password Protection no está disponible en Hobby; en Pro cuesta USD 20
    por mes y proyecto ([Vercel docs](https://vercel.com/docs/deployment-protection/usage-and-pricing), act. 2026-09-15).
- Riesgos abiertos: repo público vs acceso restringido; derechos de autor del material base.

## Checklist de fin de sesión

1. Actualizar "Estado verificado actual" y "Próximo paso".
2. Actualizar estados + evidencia en `EXECUTION-PLAN.md` (incluido el catálogo de actividades).
3. Registrar riesgos o bloqueos nuevos.
4. Working tree limpio: commitear o descartar; nada de archivos sueltos en raíz.
5. Si hubo código: gate corrido con evidencia, o el motivo anotado.
