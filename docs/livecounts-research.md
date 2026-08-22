# Investigación de livecounts.nl

Fecha de consulta: 22 de agosto de 2026.

La portada pública de livecounts.nl anuncia contadores en tiempo real para YouTube, Instagram, Twitter/X, TikTok y Facebook, entre otras plataformas. La navegación visible incluye enlaces específicos de tipo Embed para YouTube (`https://livecounts.nl/embed/`), Instagram (`/instagram-realtime/embed/`), Twitter/X (`/twitter-realtime/embed/`), TikTok (`/tiktok-realtime/embed/`) y Facebook (`/facebook-realtime/embed/`). También aparece una página de Twitch (`/twitch-realtime/`), aunque en la portada no se observó un enlace explícito de tipo Embed para Twitch.

La URL de embed de YouTube redirige a un widget mínimo con parámetros de consulta, por ejemplo `https://livecounts.nl/embed/?c=UCyHI_Z6gDCHcDlvciooQB1Q&o=0`, donde `c` aparenta ser el identificador del canal. El widget mostró la marca livecounts.nl y el valor `0` durante la consulta de prueba; esto no debe interpretarse como el contador real de RuitzoLIVE.

La portada afirma que sus datos se actualizan en tiempo real y que no requiere inicio de sesión. Estas afirmaciones son del propio sitio y todavía deben contrastarse con sus páginas de términos, privacidad y cualquier documentación técnica antes de integrar llamadas automáticas. No se encontró todavía una API pública documentada en la portada; por ahora la opción observable es el widget/endpoint de embed. Se debe evitar copiar endpoints internos o hacer scraping del HTML si no está autorizado.

Fuentes consultadas:

- https://livecounts.nl/
- https://livecounts.nl/embed/?c=UCyHI_Z6gDCHcDlvciooQB1Q&o=0
- https://livecounts.nl/instagram-realtime/embed/
- https://livecounts.nl/tiktok-realtime/embed/
- https://livecounts.nl/facebook-realtime/embed/
- https://livecounts.nl/twitch-realtime/

## Verificación adicional de embeds y términos

Las páginas públicas de embed de Instagram, TikTok, Facebook y Twitter/X cargan contenido numérico directamente en el documento, pero la extracción textual no muestra un snippet de código HTML5 ni una documentación de parámetros. La página de YouTube sí usa el patrón `/embed/?c=<channelId>&o=0`; los embeds de las otras redes requieren investigación adicional de su HTML/JavaScript si se pretende obtener perfiles concretos. La portada no expone una API pública.

Los términos consultados están fechados el 13 de junio de 2022. Definen el servicio como el sitio web de LivecountsNL y mencionan que usa datos de terceros, incluyendo datos de la YouTube Data API. También enlazan los términos de YouTube y la política de privacidad. En la página consultada no se encontró una autorización explícita para redistribuir los contadores dentro de otra aplicación ni una especificación de API estable; por ello, la integración más prudente es enlazar o embeber únicamente las páginas públicas de embed, con atribución visible y sin replicar sus endpoints internos.

Una integración inicial viable debe tratar cada widget externo como contenido no confiable: usar `iframe` con `title`, `loading="lazy"`, `referrerPolicy="strict-origin-when-cross-origin"`, dimensiones responsive y un enlace de respaldo a livecounts.nl. No se deben presentar fallos del tercero como cero seguidores ni prometer exactitud propia de RuitzoLIVE.

## Alternativa livecounts.io para Twitch

Fuente consultada: https://livecounts.io/twitch-live-follower-counter (22 de agosto de 2026).

La página pública ofrece un buscador por nombre de canal, URL de canal o nombre de usuario, sin distinguir mayúsculas y minúsculas. La documentación visible afirma que el contador obtiene el dato desde la API oficial de la red social y que actualiza el número aproximadamente cada diez segundos. También afirma que existe un widget embebible para superposiciones y OBS, pero la página revisada no expuso en el contenido visible un snippet HTML5 ni una URL de embed autónoma. La búsqueda de `RuitzoLIVE` quedó introducida en el buscador y requiere pulsar el botón para confirmar la resolución del canal.

La integración debe usar únicamente un embed o URL pública que el sitio exponga explícitamente. No se debe copiar su API interna ni presentar un fallo como cero seguidores. Si no se descubre una URL de embed estable, el fallback correcto es enlazar a la página pública de livecounts.io, manteniendo el contador anterior como alternativa.

## Embed Twitch confirmado en livecounts.io

La búsqueda pública resolvió `RuitzoLIVE` como `@ruitzolive` y abrió `https://livecounts.io/twitch-live-follower-counter/ruitzolive`. En esa página el sitio expone explícitamente el código de iframe y la URL para Browser Source; la URL de embed observada es:

`https://livecounts.io/embed/twitch-live-follower-counter/ruitzolive`

La página pública mostró el canal correcto, el nombre RuitzoLIVE, el usuario `@ruitzolive`, un contador de seguidores y la etiqueta `Followers`. El contenido visible también indica un botón de copia del iframe, por lo que esta URL es una integración pública documentada, a diferencia del fallback anterior. La integración recomendada es un iframe responsive con atribución visible y enlace de respaldo a la página del canal. No debe interpretarse el valor observado durante la consulta como un dato permanente; el iframe debe seguir actualizándose desde livecounts.io.
