# Pasos para agregar los secretos OAuth de RuitzoLIVE

## Antes de comenzar

Crea cada aplicación OAuth en el portal oficial correspondiente. No pegues Client Secrets en el chat, en GitHub ni en archivos del frontend. Cuando el formulario seguro del proyecto solicite los valores, introduce cada uno en su campo correspondiente.

El dominio publicado actual de RuitzoLIVE es `https://ruitzolive-3udqnblu.manus.space`. Las callbacks deben copiarse exactamente, sin cambiar el protocolo, el dominio, la ruta ni añadir una barra final.

| Proveedor | Callback exacta |
|---|---|
| Google | `https://ruitzolive-3udqnblu.manus.space/api/auth/google/callback` |
| X | `https://ruitzolive-3udqnblu.manus.space/api/auth/x/callback` |
| Discord | `https://ruitzolive-3udqnblu.manus.space/api/auth/discord/callback` |

## Google

Entra en [Google Cloud Console](https://console.cloud.google.com/) y crea un proyecto nuevo o selecciona uno existente. Abre **APIs y servicios → Pantalla de consentimiento OAuth** y configura la información básica de la aplicación. Si permanece en modo de prueba, añade como usuarios de prueba las cuentas que utilizarán el acceso.

Después entra en **APIs y servicios → Credenciales → Crear credenciales → ID de cliente OAuth**. Selecciona **Aplicación web**. En **URI de redireccionamiento autorizados**, añade exactamente la callback de Google de la tabla anterior. No la coloques únicamente como origen autorizado: debe aparecer como URI de redireccionamiento.

Copia los valores que Google muestra como **Client ID** y **Client Secret**. Si descargas un archivo `client_secret.json`, consérvalo fuera del frontend y no lo subas a un repositorio. En el formulario seguro del proyecto, carga los valores así:

| Campo seguro | Valor que debes pegar |
|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | Client ID de la aplicación web de Google |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Client Secret de Google |

Para login básico, los permisos previstos son `openid`, `email` y `profile`. No necesitas una API key de Google para este flujo de identidad.

## X, anteriormente Twitter

Abre el [X Developer Console](https://developer.x.com/en/portal/dashboard) y crea o selecciona un proyecto y una aplicación. En la configuración de la aplicación, entra en la sección de autenticación y activa **OAuth 2.0**. Selecciona **Web App** o el tipo de cliente confidencial equivalente que muestre el portal.

En **Callback URI / Redirect URL**, agrega exactamente la callback de X de la tabla. Guarda los cambios y abre **Keys and Tokens** para copiar el **Client ID** y generar o copiar el **Client Secret**. No uses una API key, API secret, access token ni bearer token en lugar de estas credenciales OAuth.

En el formulario seguro del proyecto, carga los valores así:

| Campo seguro | Valor que debes pegar |
|---|---|
| `X_OAUTH_CLIENT_ID` | Client ID OAuth 2.0 de X |
| `X_OAUTH_CLIENT_SECRET` | Client Secret OAuth 2.0 de X |

Para login básico, el alcance inicial debe limitarse a `users.read`. Solo añade `users.email` si el sitio necesita el correo para vincular la cuenta. `offline.access` se reserva para sesiones que requieran refresh token. El flujo debe usar Authorization Code con PKCE y `state`; no necesitas permisos para publicar, leer mensajes directos o administrar contenido.

## Discord

Abre el [Discord Developer Portal](https://discord.com/developers/applications), pulsa **New Application** y asigna un nombre reconocible, por ejemplo `RuitzoLIVE Login`. Dentro de la aplicación entra en **OAuth2 → General**. En **Redirects**, añade exactamente la callback de Discord de la tabla y guarda los cambios.

En la misma sección copia el **Client ID** y genera o copia el **Client Secret**. En el formulario seguro del proyecto, carga los valores así:

| Campo seguro | Valor que debes pegar |
|---|---|
| `DISCORD_OAUTH_CLIENT_ID` | Client ID de la aplicación Discord |
| `DISCORD_OAUTH_CLIENT_SECRET` | Client Secret de Discord |

Para login básico, el alcance debe ser `identify`. Añade `email` solamente si se necesita para vinculación o recuperación de cuenta. No selecciones scopes de bot, permisos administrativos, acceso a servidores ni `guilds` para un inicio de sesión normal.

## Cómo introducirlos en el proyecto

Cuando aparezca la tarjeta de secretos del proyecto, abre cada campo y pega el valor correspondiente usando la tabla anterior. Si solo quieres activar un proveedor, completa únicamente su par de variables y deja los otros proveedores pendientes. No reutilices el Client Secret de un proveedor en otro campo.

Después de guardar los valores, el proyecto debe validar cada proveedor en el servidor. La comprobación correcta incluye: aprobación del consentimiento, cancelación por parte del usuario, callback inválida, credenciales incorrectas y una cuenta que ya esté vinculada. Si un proveedor devuelve `401`, `403` o un error de callback, revisa primero la coincidencia exacta de la URI y que hayas copiado el Client ID/Secret correctos.

Manus OAuth se conserva como método de acceso existente. La activación de Google, X o Discord no debe sustituirlo ni fusionar cuentas automáticamente solo porque compartan una dirección de correo; la vinculación entre proveedores requiere una política explícita.

## Referencias oficiales

[Google OAuth 2.0 para aplicaciones web](https://developers.google.com/identity/protocols/oauth2/web-server)

[X OAuth 2.0 Authorization Code con PKCE](https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code)

[Discord OAuth2](https://docs.discord.com/developers/topics/oauth2)
