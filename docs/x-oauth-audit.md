# Auditoría y saneamiento de X OAuth

## Alcance

Se revisó el flujo público de inicio de sesión y vinculación de X en `server/_core/xOAuth.ts`, sus rutas `/api/auth/x/start` y `/api/auth/x/callback`, la generación de PKCE, las cookies HttpOnly, el intercambio de tokens, la consulta de identidad, la resolución de perfiles canónicos y la emisión de la sesión local. También se buscaron referencias duplicadas a callbacks, códigos `x_callback`, credenciales y endpoints de X en el proyecto.

## Hallazgos

| Área | Resultado | Impacto |
|---|---|---|
| Ofuscación | No se encontró código ofuscado intencionalmente. | No había señales de código malicioso o ilegible generado para ocultar lógica. |
| Código espagueti | Existían varias operaciones comprimidas en líneas únicas y responsabilidades mezcladas dentro del callback. | Dificultaba saber si el fallo ocurría en token, identidad o persistencia. |
| Redirect URI | El callback recalculaba la URL usando headers del request de retorno. | Una variación del proxy, host o protocolo podía producir una URL distinta a la enviada originalmente. |
| Cliente público | El inicio exigía siempre Client Secret, incluso cuando X podía tratar la aplicación como cliente público. | Una app SPA/Native podía quedar bloqueada antes del intercambio. |
| Respuestas externas | El parser asumía que X siempre devolvería JSON válido. | Una respuesta vacía o HTML convertía el incidente en un error genérico. |
| Diagnóstico | Token exchange, identidad y persistencia terminaban en el mismo `x_callback`. | No era posible identificar la etapa concreta desde la URL de retorno. |
| Separación de cuentas | El linking ya rechazaba perfiles Manus privados. | Se conserva sin cambios: Manus sigue siendo administrativo y Google/Discord/X públicos. |

## Correcciones aplicadas

El flujo ahora guarda el `redirect_uri` exacto utilizado al iniciar la autorización en una cookie host-only adicional y lo reutiliza durante el intercambio. Se normalizan correctamente los valores de `x-forwarded-host` y `x-forwarded-proto`, incluyendo listas separadas por comas, sin confiar en una reconstrucción distinta cuando la cookie está disponible.

El inicio ya requiere únicamente `X_OAUTH_CLIENT_ID`. Si existe Client Secret, primero intenta el intercambio confidencial mediante Basic Authentication y, ante `invalid_client` o HTTP 401, reintenta como cliente público enviando `client_id` en el cuerpo. Si no existe secreto, utiliza directamente el formato público.

Las respuestas del endpoint de token y de identidad se procesan de forma tolerante a JSON inválido. Los errores se registran en servidor únicamente con una etapa segura y se devuelven al navegador con códigos no sensibles: `x_callback_token_exchange`, `x_callback_identity` o `x_callback_persistence`. El linking continúa regresando a `/cuenta`, mientras el login normal continúa regresando a `/login` cuando corresponde.

## Validación

La validación local completada después de la refactorización fue:

| Validación | Resultado |
|---|---|
| TypeScript sin emisión | Aprobado |
| Suite específica de X OAuth | 11 pruebas aprobadas |
| Suite completa Vitest | 22 archivos y 73 pruebas aprobadas |
| Build de producción | Aprobado |
| Verificación del inicio en producción | La URL generada usa `https://ruitzolive-3udqnblu.manus.space/api/auth/x/callback` y PKCE S256 |

La confirmación definitiva de persistencia todavía requiere que el propietario complete una autorización real con un código nuevo, porque los códigos OAuth son de un solo uso y expiran rápidamente. No se borraron usuarios, identidades ni datos existentes.

## Referencias

[1]: https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code "X OAuth 2.0 Authorization Code Flow with PKCE"
[2]: https://docs.x.com/x-api/getting-started/pricing "X API pay-per-usage pricing and credits"
