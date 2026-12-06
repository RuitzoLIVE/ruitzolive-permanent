# Investigación oficial de Kick OAuth

Fuentes consultadas el 2026-12-06:

- https://docs.kick.com/getting-started/kick-apps-setup
  - Crear una app desde Account Settings > Developer.
  - Kick entrega Client ID, Client Secret y Redirect URL.
  - La autorización usa OAuth 2.0 Authorization Code Grant con PKCE.
  - Se requiere 2FA para acceder a las herramientas de desarrollador.

- https://github.com/KickEngineering/KickDevDocs/blob/main/getting-started/generating-tokens-oauth2-flow.md
  - Servidor OAuth: https://id.kick.com.
  - Autorización: GET https://id.kick.com/oauth/authorize.
  - Parámetros requeridos: client_id, response_type=code, redirect_uri, state, scope, code_challenge y code_challenge_method=S256.
  - Intercambio: POST https://id.kick.com/oauth/token con application/x-www-form-urlencoded; grant_type=authorization_code, client_id, client_secret, redirect_uri, code_verifier y code.
  - El endpoint devuelve access_token, refresh_token, expires_in y scope.
  - El endpoint de refresh usa el mismo /oauth/token con grant_type=refresh_token.

- https://docs.kick.com/apis/users
  - Identidad actual: GET https://api.kick.com/public/v1/users.
  - Requiere User Access Token y scope user:read.
  - Sin parámetro id devuelve el usuario actualmente autorizado.
  - Respuesta de usuario incluye user_id, name, email y profile_picture.

Decisiones de implementación:
- Crear callback /api/auth/kick/callback y comienzo /api/auth/kick/start.
- Usar cookie HttpOnly de estado e intent (login/link), state aleatorio y PKCE S256.
- Solicitar únicamente user:read.
- Registrar provider=kick en account_identities y permitirlo como login público y vinculación.
- Usar user_id como providerAccountId, name/email/profile_picture para el perfil.
- No modificar Google, Discord, Twitch, Spotify ni Manus.
