# ADR-0007 — Proxy de Cloudflare delante de Vercel

- Estado: **Aceptado**
- Fecha: 2026-11-29
- Decide: Jonattan (reemplaza la consecuencia "DNS" de ADR-0006)

## Contexto

ADR-0006 pedía el CNAME de `english` en Cloudflare "sin proxy (nube gris)". El registro
se creó con el proxy activado (nube naranja). Verificado el 2026-11-29:

- `dig english.jonattan.dev @maxine.ns.cloudflare.com` devuelve `A 104.21.65.166` y
  `A 172.67.147.67`, IPs de Cloudflare.
- La respuesta llega con `server: cloudflare` y el certificado del navegador lo emite
  Google Trust Services (`CN=WE1`) para `CN=jonattan.dev`: es el de Cloudflare.
- Vercel reporta el dominio con `misconfigured: false` (`configuredBy: http`) y el sitio
  responde 200 en el inicio y en las actividades, y 404 en una ruta inexistente.

Al señalarle la diferencia con ADR-0006 y el efecto sobre V7, Jonattan respondió:
"no importa lo del dns only" (2026-11-29).

## Decisión

El registro `english` queda **con el proxy de Cloudflare**: el tráfico va
navegador → Cloudflare → Vercel.

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| DNS only (lo que pedía ADR-0006) | Jonattan no lo considera necesario; el sitio funciona igual con el proxy |

## Consecuencias

- **V7, excepción aceptada:** Cloudflare agrega los headers `nel` y `report-to`
  (`success_fraction: 0.0`), así que el navegador puede enviar reportes de errores de
  red a `a.nel.cloudflare.com`. Los agrega la infraestructura, no el código de la app.
  V7 se sigue exigiendo sobre el HTML, CSS y JS que produce la app, y `qa-engineer` no
  reporta estos headers como hallazgo.
- **Inyecciones de Cloudflare apagadas:** el 2026-11-29 el HTML servido no tiene
  `cdn-cgi`, `rocket-loader`, `cf-beacon` ni `email-decode`. Activar Rocket Loader,
  ofuscación de correos o Web Analytics de Cloudflare inyectaría scripts de terceros y
  rompería V7; cada revisión de despliegue lo comprueba en el HTML.
- **Caché:** Cloudflare no cachea el HTML (`cf-cache-status: DYNAMIC`); la caché de
  páginas es la de Vercel (`x-vercel-cache`).
- **Salida rápida:** si aparecen problemas de caché, certificado o firewall atribuibles
  al proxy, la primera acción es pasar el registro a DNS only (un clic, reversible).
- **Sin cambios** en el resto de ADR-0006: acceso abierto, despliegue con la integración
  de GitHub y ninguna variable de IA en Vercel.
