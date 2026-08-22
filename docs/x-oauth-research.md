# Investigación de X OAuth 2.0

Fecha de consulta: 22 de agosto de 2026.

La documentación oficial de X presenta OAuth 2.0 Authorization Code Flow with PKCE como el flujo para autenticar en nombre de otra persona usuaria y controlar los scopes solicitados. La documentación también indica que OAuth 2.0 debe habilitarse desde la sección de autenticación de la aplicación en el Developer Console.

Para una aplicación web con backend, RuitzoLIVE debe solicitar únicamente `users.read` y `users.email` si se quiere identificar al usuario y conservar su correo cuando X lo entregue. El scope `offline.access` solo debe agregarse si se necesita refresh token y sesiones prolongadas; no es necesario para el primer inicio de sesión si la sesión local de RuitzoLIVE se emite después del callback.

La documentación oficial enlaza el Developer Console en `https://developer.x.com/en/portal/petition/essential/basic-info`. Las referencias consultadas son:

1. [OAuth 2.0 overview](https://docs.x.com/fundamentals/authentication/oauth-2-0/overview)
2. [OAuth 2.0 Authorization Code Flow with PKCE](https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code)
3. [X developer apps](https://docs.x.com/fundamentals/developer-apps)

Pendiente: el usuario debe crear la app, activar OAuth 2.0, registrar la callback exacta que indiquemos y proporcionar el Client ID y Client Secret mediante el gestor seguro del proyecto, nunca por texto plano en el chat.
