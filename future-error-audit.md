# Auditoría preventiva de errores futuros — RuitzoLIVE

**Fecha:** 2026-10-05  
**Alcance:** cliente, servidor, OAuth, APIs externas, Heartbeat, Discord, base de datos y estado del sitio.  
**Criterio:** solo se registran riesgos respaldados por el código actual; no se inventan incidentes ni se aplican las correcciones de este plan.

## Resumen

No se detectó un fallo activo que justifique marcar el sitio como caído. Sí existen **riesgos técnicos concretos** que podrían producir errores futuros, pérdida temporal de observabilidad o estados engañosos. Los más importantes son la dependencia de estado OAuth en memoria, la continuidad del proceso después de una excepción no controlada, la persistencia silenciosamente fallida del refresh token de Spotify y la cobertura incompleta de los callbacks OAuth en las alertas de Discord.

## Riesgos confirmados

| Prioridad | Área | Riesgo futuro | Evidencia actual | Impacto probable |
|---|---|---|---|---|
| P0 | Proceso Node | El listener de `uncaughtException` envía una alerta, pero no detiene ni reinicia el proceso. | `server/_core/index.ts:92` registra el evento y continúa. | El proceso puede quedar en un estado inconsistente después de una excepción grave; podría servir respuestas defectuosas sin un reinicio limpio. |
| P1 | Spotify OAuth | El `state` y la intención OAuth se almacenan en `pendingAuthorizations`, un `Map` en memoria. | `server/spotifyOAuth.ts:19, 90-94, 108`. | Un reinicio, despliegue o múltiples réplicas durante los 10 minutos del flujo pueden provocar `state_error` aunque el usuario haya autorizado correctamente. |
| P1 | Spotify catálogo | La persistencia del refresh token captura el error y continúa como si el flujo hubiera terminado. | `server/spotifyOAuth.ts:36-39`; el callback redirige a `spotify=connected` después de `persistRefreshToken`. | El catálogo puede funcionar hasta que expire el access token y después quedar desconectado; el usuario no recibe una señal de que la autorización no sobrevivirá al reinicio. |
| P1 | Observabilidad OAuth | Google, Discord y Twitch registran fallos de callback en consola, pero no los envían al dispatcher de Discord. | `server/_core/googleOAuth.ts:201-205`, `discordOAuth.ts:187`, `twitchOAuth.ts:217`; no hay `notifyDiscordAlert` en esos catches. | Errores reales de login, estado, proveedor o vinculación pueden pasar desapercibidos para el sistema 24/7. |
| P1 | Spotify catálogo | La consulta llama a `getSpotifyAccessToken()` antes del `try` que convierte fallos externos en un resultado controlado. | `server/spotifyPlaylists.ts:60-64` frente al `try` de `:65`. | Una caída de base de datos o error al leer/descifrar el token puede convertirse en error tRPC en vez de mostrar el estado degradado de Spotify. |
| P2 | Estado del sitio | El componente `storage` se marca operativo solo porque está configurado; no se prueba una lectura real. | `server/routers.ts:284` devuelve siempre `operational`. | `/estado` puede mostrar archivos operativos cuando el proxy o almacenamiento realmente están caídos. |
| P2 | Estado del sitio | La autenticación se evalúa por presencia de Client ID y Secret, no por una comprobación contra los proveedores. | `server/routers.ts:265-269`. | Un secreto revocado, redirect URI incorrecto o proveedor indisponible puede aparecer como “Operativo”. |
| P2 | Heartbeat / Discord | Un lease de entrega dura 60 segundos y la respuesta se marca entregada después del envío. | `server/db.ts:294-335`, `siteUpdateNotifications.ts:17-31`. | Si Discord tarda más de 60 segundos o el proceso cae entre el envío y `markSiteNotificationDelivered`, puede haber reintentos duplicados o una entrega pendiente más tiempo de lo esperado. |
| P2 | Cliente | El listener global `error` captura recursos y errores de ejecución con poca información contextual y el backend conserva solo tipo y ruta. | `client/src/main.tsx:89-93`, `routers.ts:66-69`. | Se detecta que algo falló, pero resulta difícil distinguir script externo, imagen, iframe, componente o proveedor concreto durante una investigación. |
| P3 | APIs externas | Last.fm, Spotify, Gravatar y embeds dependen de proveedores externos y muestran estados alternativos, pero no comparten un circuito de degradación persistente ni historial automático. | `lastfmNowPlaying.ts:155-186`, `routers.ts:118-239`, `Media.tsx` y `Account.tsx`. | Una interrupción prolongada puede repetirse sin quedar registrada como incidente operativo en `/estado`. |

## Riesgos revisados y no añadidos

Estos puntos se revisaron y **no se registran como riesgos independientes** porque ya tienen una mitigación clara en el código:

- Las rutas desconocidas se reducen a `/otra` antes de enviarse a Discord; no se exponen parámetros ni tokens.
- `SAFE_PATHS` ya cubre las rutas públicas principales, playlists, alias legales y `/404`.
- El cliente deduplica reportes durante 60 segundos por tipo y ruta para evitar ciclos del propio monitor.
- El dispatcher de Discord valida el dominio HTTPS, desactiva credenciales inválidas, respeta `Retry-After`, limita por severidad y desactiva menciones.
- Last.fm tiene timeout, reintentos para códigos transitorios y respuesta degradada sin inventar estadísticas.
- El callback Spotify valida `state`, recupera la cuenta pendiente y separa la identidad vinculada del token global del catálogo.

## Plan de corrección futuro

### Fase 1 — Seguridad de proceso y autenticación

1. **Definir una política de `uncaughtException`:** registrar el evento, intentar una alerta con timeout corto y cerrar el proceso con código no cero para que el supervisor lo reinicie. Añadir prueba de la política sin matar el runner de Vitest.
2. **Sacar el estado OAuth temporal de memoria:** usar una tabla de estados con TTL, hash del state, intención, usuario, creación y expiración; limpiar estados consumidos y vencidos.
3. **Hacer obligatorio el resultado de persistencia del refresh token:** devolver éxito o fallo explícito, no redirigir a `connected` si la persistencia no se confirmó.

### Fase 2 — Observabilidad real

4. **Centralizar errores OAuth:** crear un helper sanitizado para Google, Discord, Twitch y Spotify que envíe una alerta `server_runtime_error` o una categoría específica sin códigos OAuth, correos, tokens ni datos personales.
5. **Agregar contexto seguro:** incluir proveedor, etapa (`start`, `callback`, `token_exchange`, `identity`, `link`) y estado HTTP permitido; nunca incluir `code`, `state`, `access_token`, refresh token ni respuestas completas.
6. **Correlacionar incidencias:** usar una clave de deduplicación por proveedor, etapa y ruta, y crear/actualizar un incidente persistente si el fallo supera un umbral.

### Fase 3 — Dependencias y estado del sitio

7. **Proteger `getSpotifyAccessToken()` dentro del flujo controlado:** convertir fallos de base de datos, descifrado y refresh en `available: false` con diagnóstico seguro.
8. **Agregar health checks reales:** verificar almacenamiento, token Spotify y disponibilidad básica de proveedores sin realizar acciones de usuario ni exponer secretos.
9. **Mejorar Heartbeat:** ampliar o renovar el lease mientras se entrega, conservar contador de intentos y distinguir `pending`, `retrying`, `delivered` y `failed`.

### Fase 4 — Diagnóstico de cliente y APIs externas

10. **Enriquecer el reporte cliente con contexto mínimo seguro:** tipo de recurso, host permitido, código HTTP y nombre de operación tRPC; eliminar query strings y limitar longitud.
11. **Agregar backoff y circuit breaker por proveedor:** evitar llamadas repetidas cuando Last.fm, Spotify o un embed externo están caídos, sin ocultar el estado al visitante.
12. **Registrar incidentes prolongados en `/estado`:** abrir un incidente cuando un componente externo permanezca degradado durante varias comprobaciones y resolverlo tras recuperación estable.

## Orden recomendado

1. Fase 1, punto 1: proceso tras `uncaughtException`.
2. Fase 1, puntos 2–3: OAuth y persistencia Spotify.
3. Fase 2, puntos 4–6: alertas OAuth y correlación.
4. Fase 3: estado real de almacenamiento, Spotify y Heartbeat.
5. Fase 4: diagnóstico avanzado y circuito de degradación.

## Criterio de cierre futuro

Cada punto deberá cerrarse únicamente cuando tenga:

- prueba automatizada del fallo y de la recuperación;
- TypeScript y build correctos;
- sanitización verificada sin secretos;
- validación responsive si cambia la UI;
- actualización del historial de `/estado`;
- prueba de que Discord caído no interrumpe la funcionalidad principal.
