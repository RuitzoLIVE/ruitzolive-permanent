# Alertas sanitizadas mediante webhook de Discord

## Confirmación oficial

Discord define los *incoming webhooks* como endpoints HTTP asociados a un canal: una aplicación externa publica un payload mediante `POST` y el mensaje aparece en ese canal. No requieren un bot ni una conexión persistente. El endpoint de ejecución es `POST /webhooks/{webhook.id}/{webhook.token}` y exige al menos `content`, `embeds`, `components`, `file` o `poll`.

La URL del webhook contiene un token de ejecución y debe tratarse como secreto de servidor: nunca debe exponerse al navegador, al repositorio, a las alertas ni a registros de depuración.

Discord recomienda no codificar límites de solicitudes; la integración debe respetar las cabeceras de límite y, ante HTTP 429, esperar el valor `Retry-After` o `retry_after`. Si un webhook devuelve 404, no se debe reintentar repetidamente.

## Diseño adoptado

- Envío exclusivo desde servidor mediante la variable secreta `DISCORD_ALERT_WEBHOOK_URL`.
- Payload fijo y minimalista: categoría, severidad, ruta reducida a pathname, marca temporal y huella determinista no reversible.
- Se excluyen mensajes, stacks, URL con query/hash, direcciones IP, correos, IDs de cuenta, cookies, tokens, headers, cuerpos de solicitud y nombres de archivos.
- Los reportes de cliente se validan contra un enum cerrado y se deduplican globalmente con una ventana de enfriamiento; no se acepta texto del navegador.
- Las alertas fallan de forma aislada: un error de envío hacia Discord nunca afecta la respuesta del sitio.

## Cobertura prevista

| Origen | Señal | Tipo de alerta |
| --- | --- | --- |
| React Error Boundary | Fallo de renderizado | `client_render_error` |
| `window.error` / `unhandledrejection` | Error de script o recurso | `client_runtime_error` / `client_resource_error` |
| tRPC | Error interno de procedimiento | `server_trpc_error` |
| Express / proceso Node | Error no controlado o inicio fallido | `server_runtime_error` |
| Monitor externo | Servicio no disponible | Configuración externa de alerta; no se envían datos de usuario |

## Umbrales de severidad aplicados

| Severidad | Eventos | Repetición del mismo evento | Máximo por minuto | Tratamiento en Discord |
| --- | --- | ---: | ---: | --- |
| Crítica | Error de arranque o rechazo no controlado del servidor | 2 minutos | 3 | Encabezado `🚨`, texto **CRÍTICA** y atención inmediata. |
| Alta | Error de ejecución o tRPC del servidor | 5 minutos | 4 | Encabezado `🔴` y revisión prioritaria. |
| Media | Error de renderizado, ejecución o tRPC del navegador | 15 minutos | 2 | Encabezado `🟡` e investigación si persiste. |
| Informativa | Recurso de cliente fallido o verificación de webhook | 60 minutos | 1 | Encabezado `🔵` y registro técnico. |

Los presupuestos se aplican **por severidad**. Por ello, una ráfaga de señales de navegador no puede impedir que un error crítico del servidor llegue al canal. La ruta y el contenido continúan sanitizados: no se incluyen excepciones, correos, identificadores, tokens, parámetros de URL ni menciones.

## Fuentes oficiales

1. https://docs.discord.com/developers/platform/webhooks
2. https://docs.discord.com/developers/resources/webhook
3. https://docs.discord.com/developers/topics/rate-limits
