# Guía de conectores OAuth para RuitzoLIVE

**Objetivo.** Esta guía explica cómo preparar el inicio de sesión con Google, X y Discord para el sitio permanente de RuitzoLIVE. El proyecto ya dispone de autenticación Manus; estos proveedores serían métodos adicionales y requieren implementación de callbacks, vinculación de cuentas y manejo de sesiones en el servidor.

## 1. Datos comunes que debes preparar

Antes de crear las aplicaciones, define el dominio definitivo que utilizarás. Mientras el sitio use el dominio actual, las callbacks propuestas son las siguientes. Si después conectas un dominio personalizado, deberás registrar también —o sustituir por— las callbacks del dominio final; no conviene mezclar dominios en producción sin una razón clara.

| Proveedor | Callback propuesta |
|---|---|
| Google | `https://ruitzolive-3udqnblu.manus.space/api/auth/google/callback` |
| X | `https://ruitzolive-3udqnblu.manus.space/api/auth/x/callback` |
| Discord | `https://ruitzolive-3udqnblu.manus.space/api/auth/discord/callback` |

Cada proveedor debe recibir exactamente la misma callback que utilizará el servidor, incluyendo protocolo, dominio, ruta, mayúsculas y ausencia o presencia de una barra final. Los secretos no deben enviarse por chat ni almacenarse en el frontend; deben configurarse como variables seguras del proyecto.

## 2. Google

Google recomienda crear un cliente OAuth 2.0 de tipo **Web application** en Google Cloud Console y registrar las URI de redirección autorizadas. La URI usada durante la autorización y durante el intercambio del código debe coincidir con la registrada. Las credenciales de cliente deben conservarse únicamente en el servidor [1].

| Paso | Acción |
|---|---|
| 1 | Entra en [Google Cloud Console](https://console.cloud.google.com/) y crea o selecciona un proyecto. |
| 2 | Configura la pantalla de consentimiento OAuth. Si la aplicación está en modo de prueba, añade las cuentas de prueba que utilizarán el acceso. |
| 3 | En **APIs y servicios → Credenciales**, crea un **OAuth client ID** de tipo **Web application**. |
| 4 | En **Authorized redirect URIs**, añade exactamente la callback de Google indicada arriba. No la pongas solo como origen autorizado: debe estar en la lista de redirecciones. |
| 5 | Descarga o copia el Client ID y Client Secret. El archivo `client_secret.json`, si lo descargas, debe permanecer fuera del frontend. |
| 6 | Para un inicio de sesión básico, solicita únicamente `openid`, `email` y `profile`, y muestra al usuario qué datos se utilizarán. |
| 7 | Entrega al proyecto las variables `GOOGLE_OAUTH_CLIENT_ID` y `GOOGLE_OAUTH_CLIENT_SECRET` mediante el gestor seguro de secretos. |

Después de la configuración, el servidor debe validar el parámetro `state`, intercambiar el código en backend, verificar el `id_token` y manejar cancelaciones o permisos denegados sin mostrar tokens al visitante.

## 3. X, anteriormente Twitter

X requiere activar OAuth 2.0 en la configuración de autenticación de la aplicación dentro del Developer Console. Para una aplicación web, el tipo **Web App** es un cliente confidencial y proporciona Client ID y Client Secret. X exige coincidencia exacta de la callback, recomienda Authorization Code con PKCE y utiliza `state` para protección contra CSRF [2].

| Paso | Acción |
|---|---|
| 1 | Entra en el [X Developer Console](https://developer.x.com/en/portal/dashboard) y crea o selecciona un proyecto y una aplicación. |
| 2 | Abre la configuración de autenticación de la aplicación y activa **OAuth 2.0**. |
| 3 | Selecciona el tipo de aplicación **Web App** o cliente confidencial, según las opciones disponibles en tu consola. |
| 4 | Añade la callback exacta `https://ruitzolive-3udqnblu.manus.space/api/auth/x/callback`. X aplica validación exacta de esta URI. |
| 5 | Copia el **Client ID** y el **Client Secret** desde Keys and Tokens. No publiques el secreto ni lo incluyas en JavaScript del navegador. |
| 6 | Para login básico, empieza con `users.read`. Añade `users.email` solo si el sitio necesita el correo para vincular la cuenta. `offline.access` solo es necesario si se requiere refresh token y sesión prolongada. |
| 7 | Entrega al proyecto `X_OAUTH_CLIENT_ID` y `X_OAUTH_CLIENT_SECRET` mediante el gestor seguro de secretos. |

El flujo debe usar Authorization Code con PKCE, un `state` aleatorio y un `code_verifier` generado por solicitud. El código recibido tiene una vida corta, por lo que el intercambio debe realizarse inmediatamente en el servidor. No solicites permisos como `tweet.write`, `dm.read`, `dm.write` o `media.write` para un simple inicio de sesión.

## 4. Discord

Discord indica que primero debe registrarse una aplicación en el Developer Portal para obtener Client ID y Client Secret. Para un sitio web, el flujo recomendado es Authorization Code. La callback debe estar registrada en la aplicación y enviarse correctamente codificada en la autorización [3].

| Paso | Acción |
|---|---|
| 1 | Abre el [Discord Developer Portal](https://discord.com/developers/applications) y pulsa **New Application**. |
| 2 | En la aplicación, entra en **OAuth2** y añade como redirect la callback exacta `https://ruitzolive-3udqnblu.manus.space/api/auth/discord/callback`. Guarda los cambios. |
| 3 | Copia el **Client ID** y genera o copia el **Client Secret** desde OAuth2 → General. El secreto debe permanecer solo en el servidor. |
| 4 | Para identidad básica, usa `identify`. Añade `email` únicamente si realmente se necesita el correo para vinculación o recuperación. |
| 5 | No selecciones scopes de bot, guilds, permisos administrativos ni conexión a servidores para un inicio de sesión normal. |
| 6 | Entrega al proyecto `DISCORD_OAUTH_CLIENT_ID` y `DISCORD_OAUTH_CLIENT_SECRET` mediante el gestor seguro de secretos. |

El servidor debe validar `state`, intercambiar el código en `https://discord.com/api/oauth2/token`, consultar la identidad autorizada y crear o vincular la sesión local. Si el usuario cancela el consentimiento, el flujo debe regresar al sitio con un mensaje controlado, no con un error técnico expuesto.

## 5. Variables y callbacks que se deben entregar

| Variable | Proveedor | Uso |
|---|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | Google | Identificador público del cliente OAuth web. |
| `GOOGLE_OAUTH_CLIENT_SECRET` | Google | Secreto del cliente; solo servidor. |
| `X_OAUTH_CLIENT_ID` | X | Identificador del cliente OAuth 2.0. |
| `X_OAUTH_CLIENT_SECRET` | X | Secreto del cliente confidencial; solo servidor. |
| `DISCORD_OAUTH_CLIENT_ID` | Discord | Identificador de la aplicación OAuth2. |
| `DISCORD_OAUTH_CLIENT_SECRET` | Discord | Secreto de la aplicación; solo servidor. |

No es necesario que entregues todavía ninguna contraseña, token de usuario o refresh token. Primero se crean las aplicaciones y se registran las callbacks; después se introducen únicamente los valores de cliente mediante el formulario seguro del proyecto.

## 6. Orden recomendado para RuitzoLIVE

La integración debería hacerse en este orden: primero Google, después Discord y finalmente X. Google y Discord suelen ofrecer un flujo de identidad más directo para una aplicación web; X requiere especial atención a PKCE, scopes y disponibilidad de correo. En todos los casos, Manus OAuth puede mantenerse como método existente mientras se prueban los proveedores nuevos.

Antes de activar cada botón en producción, deben comprobarse cuatro casos: inicio de sesión aprobado, usuario que cancela, callback inválida y cuenta ya vinculada a otro proveedor. También debe definirse si dos proveedores con el mismo correo se vinculan automáticamente o si el usuario debe confirmar la unión manualmente; por seguridad, no se deben fusionar cuentas solo por coincidencia de correo sin una política explícita.

## Referencias

[1]: https://developers.google.com/identity/protocols/oauth2/web-server "Google Identity: OAuth 2.0 for Web Server Applications"

[2]: https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code "X Developer Platform: OAuth 2.0 Authorization Code Flow with PKCE"

[3]: https://docs.discord.com/developers/topics/oauth2 "Discord Developer Documentation: OAuth2"
