# Auditoría de errores Last.fm — hallazgos iniciales

## Documentación oficial consultada

- REST API: https://www.last.fm/api/rest
- Authentication: https://www.last.fm/api/authentication

## Hallazgos confirmados

1. El endpoint base oficial es `http://ws.audioscrobbler.com/2.0/` y acepta `method`, `api_key` y parámetros específicos del método. La respuesta JSON se solicita con `format=json`.
2. Las respuestas de error de Last.fm usan `{ "error": number, "message": string }`; por tanto, el código HTTP no es la única señal que debe revisar el proxy.
3. La documentación distingue entre `api_key` y `secret`. La API key identifica la aplicación; el shared secret se usa para autenticación y operaciones que requieren sesión, especialmente servicios de escritura. Para leer `user.getInfo`, `user.getTopArtists` y `user.getTopAlbums` de un perfil público, el proxy debe usar la API key y no exponer el shared secret.
4. La documentación oficial lista como métodos relevantes `user.getInfo`, `user.getRecentTracks`, `user.getTopArtists`, `user.getTopAlbums` y `user.getWeeklyAlbumChart`.
5. El entorno de pruebas de RuitzoLIVE recibe `HTTP 403 Access Denied` desde Last.fm antes de obtener una respuesta normal del método. La prueba local ahora registra este caso explícitamente como bloqueo externo, sin confundirlo con una API key inválida.

## Hipótesis de trabajo

El HTTP 403 puede proceder de una restricción de red, reputación de IP, protección antiabuso o bloqueo geográfico del entorno de pruebas. No demuestra por sí solo que la API key sea incorrecta. La siguiente fase debe comparar la respuesta desde el preview, el dominio publicado y una petición manual desde el navegador del usuario.

## Prueba comparativa adicional

Se repitió `user.getinfo` sin enviar `api_key` y Last.fm devolvió exactamente la misma respuesta: `HTTP 403`, `error: 11`, `Access Denied`. Esto indica que el bloqueo ocurre antes de una validación normal de la API key desde esta IP/entorno. No es evidencia de que el usuario haya pegado el shared secret ni de que la API key sea inválida; la respuesta esperada para una clave inválida según la tabla oficial sería el error 10.

## Conclusión técnica provisional

El proxy debe conservar la API key privada, pero debe exponer al frontend un diagnóstico estructurado con `httpStatus`, `lastfmCode`, `message` y `method`, en vez de reemplazar todos los casos por el texto genérico `Last.fm unavailable (403)`. La UI debe distinguir al menos: secreto ausente, API key inválida (10), servicio temporalmente fuera de línea (11/16), API key suspendida (26), límite excedido (29), parámetros inválidos (6) y bloqueo HTTP externo (403 sin respuesta API utilizable).
