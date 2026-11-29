# ADR-0009 — Registro DNS sin proxy de Cloudflare

- Estado: **Aceptado**
- Fecha: 2026-11-29
- Decide: Jonattan (reemplaza ADR-0007; vuelve a la consecuencia "DNS" de ADR-0006)

## Contexto

ADR-0007 aceptó el proxy de Cloudflare delante de Vercel. El mismo día, entre las 19:35 y
las 20:27 UTC, el sitio pasó de responder 200 a un bucle de redirecciones (verificado con
`curl`):

- A través de Cloudflare, `https://english.jonattan.dev/` respondía `308` con
  `Location: https://english.jonattan.dev/` (la misma URL); `curl -L` cortaba tras 5
  redirecciones.
- Vercel directo (`--resolve english.jonattan.dev:443:76.76.21.21`) respondía 200 por
  HTTPS, con certificado de Let's Encrypt para `english.jonattan.dev`. Por HTTP respondía
  el mismo `308` con `Refresh: 0;url=https://english.jonattan.dev/`.

Es decir, Cloudflare se conectaba a Vercel por HTTP (modo SSL/TLS "Flexible") y Vercel
redirigía a HTTPS, que volvía a entrar por Cloudflare. Desde el repo no se ve qué cambió
en la configuración de Cloudflare. Se recomendó pasar el registro a DNS only, que afecta
solo a este subdominio, en lugar de cambiar el modo SSL/TLS de toda la zona
`jonattan.dev`. Jonattan hizo el cambio ("ya está online", 2026-11-29).

## Decisión

El registro `english` en Cloudflare es un **CNAME en modo DNS only** hacia Vercel
(`f10dc2f0b6accb49.vercel-dns-017.com`). Vercel sirve el sitio y su certificado
directamente.

## Verificación (2026-11-29, 21:38 UTC)

- `dig english.jonattan.dev @maxine.ns.cloudflare.com`: `CNAME
  f10dc2f0b6accb49.vercel-dns-017.com.`
- Inicio y actividades 200 sin redirecciones; `/no-existe` 404; `http://` redirige con
  `308` a `https://`.
- Respuesta con `server: Vercel`, sin headers `nel` ni `report-to`.
- Certificado de Let's Encrypt para `CN=english.jonattan.dev`, vence el 2027-02-27; Vercel
  lo renueva.

## Consecuencias

- **V7 sin excepción:** desaparecen los headers NEL de Cloudflare; la excepción de ADR-0007
  ya no aplica.
- **Sin inyecciones posibles de Cloudflare:** sin proxy, Cloudflare no toca el HTML.
- **Si el proxy vuelve a activarse**, hace falta el modo SSL/TLS "Full (strict)" para no
  repetir el bucle, y un ADR nuevo.
