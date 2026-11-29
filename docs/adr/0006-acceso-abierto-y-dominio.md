# ADR-0006 — Acceso abierto y despliegue en english.jonattan.dev

- Estado: **Aceptado**
- Fecha: 2026-11-29
- Decide: Jonattan (cierra la decisión abierta D1 y levanta el aplazamiento del despliegue)

## Contexto

El pedido inicial decía "el proyecto puede ser público pero solo es accesible para
algunas personas", y D1 evaluaba cómo restringir el acceso a la app (Clerk por
invitación, Auth.js con lista de correos o contraseña compartida). El despliegue estaba
aplazado desde el 2026-11-24. Al preguntar cuándo publicar, Jonattan respondió que la app
queda "abierta a todo, no importa" (2026-11-29) y eligió el subdominio
`english.jonattan.dev`. El dominio `jonattan.dev` tiene su DNS en Cloudflare
(`dig NS`: `maxine.ns.cloudflare.com`, `martin.ns.cloudflare.com`), no en Vercel.

## Decisión

1. **Acceso abierto.** Cualquiera con la URL usa la app; no hay control de acceso.
2. **Despliegue en Vercel** con la integración de GitHub (cada merge a `main` publica)
   en `https://english.jonattan.dev`, mediante un registro CNAME en Cloudflare.

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Acceso por invitación (Clerk, Auth.js) antes de publicar | Jonattan no necesita restringir el acceso; añadía una o dos features antes de publicar |
| Contraseña de Vercel | Plan Pro (USD 20 al mes por proyecto) para una restricción que ya no se pide |
| `jonafe.dev` (ya en la cuenta de Vercel) | Jonattan eligió `jonattan.dev` |

## Consecuencias

- **Ranking (ADR-0005):** sigue necesitando identidad para atribuir puntajes. Deja de
  ser una restricción de acceso: pasa a ser una decisión nueva, D7 (identidad para el
  ranking: alias con cuenta, enlace mágico, etc.), junto con D4 (persistencia).
- **ADR-0001 en producción:** el proyecto de Vercel no tiene ninguna variable de entorno
  con claves de IA; se verifica al crear el proyecto y en cada revisión de despliegue.
- **Repo público y app pública:** el límite duro 3 sigue igual (nada privado en git) y
  la app no muestra datos personales.
- **DNS:** el CNAME de `english` en Cloudflare va sin proxy (nube gris), para que Vercel
  emita el certificado y sirva el contenido.
- **Indexación:** la app puede aparecer en buscadores; si algún día se quiere evitar, se
  agrega `noindex` en una feature.
