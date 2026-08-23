# Hallazgos oficiales de X OAuth 2.0

## Fuentes

- [OAuth 2.0 Authorization Code Flow with PKCE](https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code)
- [OAuth 2.0 User Access Token](https://docs.x.com/fundamentals/authentication/oauth-2-0/user-access-token)
- [X Developer Apps](https://docs.x.com/fundamentals/developer-apps)

## Requisitos relevantes

X exige Authorization Code Flow con PKCE. La solicitud de autorización debe incluir `response_type=code`, `client_id`, `redirect_uri`, `scope`, `state`, `code_challenge` y `code_challenge_method`; la aplicación debe verificar `state` al volver.

Para un cliente confidencial de tipo Web App, el intercambio en `https://api.x.com/2/oauth2/token` usa autenticación Basic con `client_id:client_secret` y envía `code`, `grant_type=authorization_code`, `redirect_uri` y `code_verifier`. Para un cliente público se envía `client_id` en el cuerpo y no se usa secreto. El código de autorización expira rápidamente, por lo que debe intercambiarse en el callback.

La `redirect_uri` debe coincidir exactamente con la registrada en la Developer Console, incluyendo protocolo, host, ruta y slash final. En producción debe utilizar HTTPS. El scope `users.read` permite consultar la cuenta; `users.email` permite solicitar el correo autenticado y puede requerir la configuración correspondiente en la aplicación.

## Hipótesis técnica priorizada

El callback actual usa autenticación Basic y no envía `client_id` en el cuerpo, lo cual es correcto únicamente si X tiene configurado el proyecto como cliente confidencial Web App y el Client Secret corresponde al mismo Client ID. Si la aplicación de X está configurada como Single Page App o Native App, el intercambio actual fallará y debe cambiarse a cliente público: enviar `client_id` en el cuerpo y omitir Basic. También debe comprobarse que la URL efectiva producida por `x-forwarded-host` y `x-forwarded-proto` sea exactamente la URL allowlisted.

La respuesta visible `x_callback` no identifica por sí sola cuál de esas condiciones falló; la aplicación actualmente normaliza los errores del intercambio, identidad y persistencia a ese código. La siguiente corrección debe conservar el detalle solo en logs seguros y mostrar un mensaje genérico al visitante.
