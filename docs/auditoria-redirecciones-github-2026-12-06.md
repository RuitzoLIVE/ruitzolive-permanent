# Auditoría de redirecciones y soluciones open source

**Proyecto:** RuitzoLIVE  
**Fecha:** 2026-12-06  
**Estado:** análisis completado; no se modificó código como parte de esta búsqueda.

## Hallazgos actuales

El enrutamiento del cliente usa Wouter con rutas explícitas y un fallback a `/404`. La navegación interna mediante `useLocation` ya puede usar `replace`, lo que resulta adecuado después de callbacks OAuth para evitar que el usuario vuelva al proveedor con el botón Atrás.

La sesión protegida de `/cuenta` redirige a `/login` mediante `useAuth`. El login Manus usa un nonce de un solo uso dentro de una cookie `__Host-` y lo compara en el callback. Los proveedores sociales guardan estado OAuth y, en algunos casos, PKCE.

No se encontró un parámetro `returnTo` o `next` explícito que permita redirigir libremente a una URL proporcionada por el usuario. Por eso no hay evidencia de un open redirect directo en las rutas revisadas. Aun así, los callbacks de Discord, Google, Twitch, Kick y X construyen el `redirectUri` con `Host` y `X-Forwarded-*`; conviene aceptar esos valores solo desde hosts y protocolos conocidos del despliegue.

## Soluciones open source relevantes

1. **safeRedirect de Remix Blues Stack** valida que el destino sea una ruta local que empiece con `/` y rechaza valores que empiecen con `//`. Es un patrón pequeño y adecuado para cualquier futuro `returnTo`, `next` o destino guardado en cookie.
   Fuente: [remix-run/blues-stack — app/utils.ts](https://github.com/remix-run/blues-stack/blob/d5740d9932b215ca9693c4f17054a954c5563ba5/app/utils.ts)

2. **Wouter** documenta `useLocation` y `<Redirect replace />` para navegación SPA. La opción `replace` evita dejar callbacks o páginas intermedias en el historial.
   Fuente: [molefrog/wouter](https://github.com/molefrog/wouter)

3. **openid-connect-examples** muestra Authorization Code Flow con PKCE y una redirect URI registrada explícitamente. El propio proyecto advierte que es educativo, por lo que debe usarse como referencia de flujo, no copiarse sin revisión.
   Fuente: [cerberauth/openid-connect-examples — React SPA](https://github.com/cerberauth/openid-connect-examples/blob/main/examples/react-spa/README.md)

4. La discusión de **remix-auth** documenta el riesgo de aceptar destinos externos sin validación y enlaza la utilidad `safeRedirect` como mitigación.
   Fuente: [remix-auth discussion #213](https://github.com/sergiodxa/remix-auth/discussions/213)

5. El advisory de GitHub para React Router confirma que los redirects construidos con contenido no confiable pueden producir vulnerabilidades de open redirect/XSS. RuitzoLIVE usa Wouter, no React Router, pero el principio aplica al tratamiento de cualquier destino externo.
   Fuente: [GitHub Advisory GHSA-2w69-qvjg-hvjx](https://github.com/advisories/GHSA-2w69-qvjg-hvjx)

## Recomendación para RuitzoLIVE

La solución más compatible no es sustituir Wouter ni reescribir OAuth. Conviene:

- crear una utilidad local `safeRedirect(to, fallback)` que admita solo rutas relativas internas, rechace `//`, esquemas (`https:`, `javascript:`) y backslashes ambiguos;
- usarla en cualquier futuro `returnTo`/`next` y en destinos recuperados desde cookies o query strings;
- centralizar `callbackUrl(req, path)` para permitir únicamente HTTPS y los hosts públicos configurados (`ruitzolive-3udqnblu.manus.space` y, si corresponde, el dominio de producción), con localhost solo en desarrollo;
- eliminar o ignorar cualquier `X-Forwarded-Host` que no coincida con la allowlist;
- conservar los estados OAuth, nonces y PKCE existentes;
- añadir pruebas para host no permitido, esquema no HTTPS, `//externo.example`, `javascript:` y rutas internas válidas;
- usar navegación `replace` después de callbacks de autenticación cuando el destino sea una ruta interna.

Estas medidas resuelven el riesgo de redirecciones abiertas sin introducir una dependencia nueva ni alterar las funciones de login actuales.
