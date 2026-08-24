# Investigación de OAuth de Twitch

## Decisión de integración

El sitio usa un servidor Express y puede conservar secretos fuera del navegador. Por ello, el flujo apropiado es el **Authorization Code Grant** de Twitch, no el flujo implícito. El código de autorización se intercambia exclusivamente en el servidor y permite obtener un token de acceso de usuario junto con un token de actualización.

## Requisitos oficiales verificados

La autorización inicia en `https://id.twitch.tv/oauth2/authorize` con `client_id`, `redirect_uri` registrada, `response_type=code`, un ámbito mínimo y un `state` aleatorio. El callback devuelve `code` y `state` si la persona autoriza, o `error`, `error_description` y `state` si rechaza la autorización.

El servidor intercambia el código mediante un `POST` de formulario a `https://id.twitch.tv/oauth2/token` con `client_id`, `client_secret`, `code`, `grant_type=authorization_code` y la misma `redirect_uri`. Twitch indica que los secretos, tokens de acceso y tokens de actualización deben tratarse como contraseñas. Para una integración que mantiene sesiones OAuth, Twitch requiere validar el token en `/validate`.

Para inicio de sesión básico no se solicitarán permisos de moderación, chat u otros ámbitos de alto privilegio. El perfil se obtendrá con el endpoint oficial de usuarios autenticados y se usará como identidad del proveedor, de forma equivalente a Google y Discord.

## Configuración que deberá proporcionar el propietario

1. Crear o registrar una aplicación en el panel de desarrolladores de Twitch.
2. Registrar la URI de redirección de producción exacta: `https://ruitzolive-3udqnblu.manus.space/api/auth/twitch/callback`.
3. Entregar mediante el panel seguro el Client ID y Client Secret para `TWITCH_CLIENT_ID` y `TWITCH_CLIENT_SECRET`.

## Fuentes oficiales

- [Authentication — Twitch Developers](https://dev.twitch.tv/docs/authentication/)
- [Getting OAuth Access Tokens — Twitch Developers](https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/)
- [Twitch API Reference — Get Users](https://dev.twitch.tv/docs/api/reference/#get-users)
