# Auditoría de contadores sociales

Fecha de revisión: 24 de agosto de 2026.

| Plataforma | Resultado inicial | Evidencia |
| --- | --- | --- |
| Instagram | Válido | El embed identifica `ruitzolive` y muestra una cifra de seguidores. |
| TikTok | No válido | El embed carga con el nombre genérico de Livecounts y el valor `0`, sin resolver el perfil solicitado. |
| Facebook | Válido | El embed identifica `RuitzoLIVE`, muestra la imagen de perfil y un conteo numérico de seguidores. |
| YouTube | Corregido | El iframe hash de Livecounts.nl redirigía a otro canal y mostraba `0`. La página pública de Livecounts.io resolvió correctamente `UCKSRe8PvUZ0Q4zbV-CgrExQ` como **Ruitzo**, mostró 26 suscriptores y expuso el embed oficial por ID. |
| Twitch | No válido | La respuesta del proveedor muestra `Loading...`, `@undefined` y `0`, por lo que el identificador no está resolviendo un perfil. |
| Bluesky | Válido | El iframe `bsky-realtime/embed/?c=ruitzolive.bsky.social` identifica **RuitzoLIVE** y, tras completar su carga, muestra 26 seguidores. |

La primera comprobación del embed de Bluesky mostró una animación de carga incompleta. Al revisar el iframe aportado por el usuario tras estabilizarse, Livecounts resolvió el perfil correcto y el valor 26. Por ello, el contador se incorpora con el identificador explícito `ruitzolive.bsky.social`, la altura documentada de 80 px y un enlace atribuido a la fuente externa.

## Nota sobre TikTok y Twitch

Las páginas informativas de Livecounts.io para [Twitch](https://livecounts.io/twitch-live-follower-counter) y [TikTok](https://livecounts.io/tiktok-live-follower-counter) indican que el usuario debe escogerse desde la interfaz mediante **Change User** y luego usarse su widget de embed. La documentación textual revisada no publica un formato estable de URL que permita inyectar de forma segura `ruitzolive` o `RuitzoLIVE` directamente. Dado que las URLs configuradas devolvieron datos indefinidos, no deben mantenerse como contadores activos hasta contar con un embed confirmado por el proveedor.

## Formato válido de YouTube

La página de [Ruitzo en Livecounts.io](https://livecounts.io/youtube-live-subscriber-counter/UCKSRe8PvUZ0Q4zbV-CgrExQ) muestra la cadena de embed `https://livecounts.io/embed/youtube-live-subscriber-counter/UCKSRe8PvUZ0Q4zbV-CgrExQ`. Este formato se empleará en lugar de la URL hash de Livecounts.nl, que no respetaba el ID solicitado.

## Alcance de la adaptación visual

Los iframes de Livecounts se cargan desde un origen externo. Por la política de mismo origen del navegador, el sitio puede adaptar de forma segura su **contenedor** —marco, jerarquía, espacio, texto de procedencia y tratamiento responsive—, pero no inyectar CSS ni reescribir el contenido o la cifra dentro del iframe. La página pública de Bluesky de Livecounts ofrece los temas `Dark Mode`, `Rainbow Text Dark Background Mode` y `Rainbow Text White Background Mode`, además de tres estilos predefinidos. La selección de `Dark Mode` se propaga como el parámetro `t=1` en la página pública; sin embargo, al probar su URL equivalente en el iframe, el widget continuó con su presentación blanca. Por ello no se incorporará un parámetro de tema no efectivo: la integración conservará el widget original y una envoltura editorial propia.

## Marcas en las tarjetas

Las tarjetas incorporarán los SVG de Instagram, TikTok, Facebook, Bluesky, YouTube y Twitch desde la colección mantenida de **Simple Icons**, que cataloga marcas vectoriales y enlaza, cuando están disponibles, sus guías de uso [1]. La geometría de Bluesky corresponde al logotipo de la mariposa social anunciado por la propia plataforma [2]. Cada icono se presentará como un elemento decorativo junto al nombre textual de la plataforma, de modo que la identidad no depende solo de la imagen.

La colección advierte que cada marca puede tener condiciones propias de licencia y uso; por ello se conservarán los nombres de plataforma, los colores de marca publicados y los enlaces de fuente, sin modificar ni redibujar las marcas [1].

## Referencias

[1]: https://simpleicons.org/ "Simple Icons — iconos SVG de marcas"
[2]: https://bsky.social/about/blog/12-21-2023-butterfly "Bluesky — A New Look for Bluesky: The Social Butterfly"
