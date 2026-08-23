# Hallazgos de documentación OAuth

Fecha de revisión: 2026-08-23.

## Manus

La guía del proyecto exige que el frontend use `window.location.origin`, que el callback conserve la `redirectUri` dentro de `state`, y que el `state` incluya un nonce ligado a una cookie host-only. El callback debe validar el nonce antes de canjear el código, pasar el `state` sin reconstruirlo al SDK, emitir la cookie de sesión y redirigir a una ruta interna fija.

Fuente: [Guía Manus OAuth](https://www.manus.im/).

## Google

La documentación oficial describe el flujo de servidor con código de autorización: registrar una redirect URI exacta, redirigir al consentimiento, recibir el código y canjearlo en el endpoint de token. Para un cliente web confidencial se usan `client_id` y `client_secret` en el servidor. El proyecto usa `state`, nonce OIDC, `id_token`, issuer y audience, además de la redirect URI calculada por la solicitud.

Fuente: [Using OAuth 2.0 for Web Server Applications](https://developers.google.com/identity/protocols/oauth2/web-server).

## Discord

Discord documenta authorization code grant, `https://discord.com/oauth2/authorize` como endpoint de autorización y `https://discord.com/api/oauth2/token` como endpoint de tokens. El token endpoint acepta `application/x-www-form-urlencoded`; el proyecto utiliza ese formato, `state`, y los scopes mínimos `identify email` para consultar `/users/@me`.

Fuente: [Discord OAuth2](https://docs.discord.com/developers/topics/oauth2).

## X

La documentación oficial de X describe OAuth 2.0 authorization code flow with PKCE. La implementación existente debe conservar `state`, `code_verifier` y `code_challenge`, además de la redirect URI exacta y el retorno especial de linking.

Fuente: [X OAuth 2.0 Authorization Code Flow](https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization).

## Puntos a comprobar en el código

La revisión debe confirmar que cada proveedor mantiene un único start route y callback, que los cookies de state/intención se validan antes del token exchange, que el modo `link` exige una sesión activa, que el login normal usa `/cuenta`, que el linking usa `/cuenta?linked=<provider>`, y que las identidades ya asociadas a otro perfil se rechazan.
