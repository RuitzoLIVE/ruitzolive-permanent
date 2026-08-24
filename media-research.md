# Investigación de publicaciones para /media

Fecha de revisión: 24 de agosto de 2026.

| Plataforma | Perfil proporcionado | Resultado de la consulta pública | Implicación para /media |
|---|---|---|---|
| Instagram | https://instagram.com/ruitzolive | La consulta redirigió a la pantalla de inicio de sesión de Instagram, sin exponer URLs de reels individuales. | No se pueden inventar ni automatizar embeds individuales desde esta sesión; el perfil se conservará como enlace de plataforma y los reels requerirán URLs públicas verificables. |
| TikTok | https://tiktok.com/@ruitzolive | El perfil público se identificó como `ruitzolive`, pero la cuadrícula de videos devolvió un error de carga y no expuso enlaces individuales. | No se pueden crear tarjetas ni embeds de videos concretos sin URLs verificadas; el perfil se conservará como punto de acceso directo. |
| YouTube | https://youtube.com/@ruitzolive | El canal público se identificó como `@RuitzoLIVE`, con 30 videos. La vista expuso contenido reproducible y al menos una URL canónica de Short: `https://www.youtube.com/shorts/PFtEay7o5EM`. | Se pueden mostrar únicamente videos cuyos enlaces individuales se hayan confirmado y usar la ruta oficial de inserción de YouTube; no se deben inventar IDs de los demás videos. |

El catálogo de videos de YouTube expuso 16 URLs canónicas de videos largos: `0cQVYRpCul0`, `QYnhkRPanMI`, `9Lq_EQIHLnQ`, `tIzFstyg6a4`, `18zXwWh5z3c`, `QFPq_dk_fco`, `cJv5L8Kj1mc`, `vo0idcaW-os`, `e495Xq_AWZM`, `JN96xWB2LJ8`, `TBOWPXxnoLI`, `UjKqGK_YkPs`, `mbgsWyvgtUc`, `mUjLz-dYKjk`, `ywEPUzTwlu4` y `0aBTOJFOjig`. Estas URLs se confirmaron desde el catálogo público del canal. Se revisará la pestaña Shorts antes de construir el inventario completo de YouTube.

La pestaña Shorts expuso 13 URLs canónicas adicionales: `phQiSGZB-sI`, `BBydzFyZB0E`, `I08WcGddib4`, `SOfa2N4spec`, `PFtEay7o5EM`, `wYVwx3CoAEo`, `CT9v4J7K4vQ`, `ljHrXtLNUjs`, `c3jBqRG9Mrc`, `JXDSFNK1IRU`, `aZpE-3yTJi0`, `9j4dsyLdud8` y `Dd0UYQLSz0k`. En conjunto, el catálogo expone 29 publicaciones reproducibles; el canal declara 30 videos, por lo que uno no estaba disponible en la respuesta pública actual.

Implementación validada el 24 de agosto de 2026: `/media` elimina por completo el cartel temporal y organiza las fuentes por plataforma. Se integra el reel público verificado `C4-f6tbL1pF` mediante el formato de inserción de Instagram y se añade su enlace directo. TikTok permanece como enlace seguro al perfil `https://www.tiktok.com/@ruitzolive`, ya que ni el perfil público ni el buscador expusieron URLs individuales de video verificables. Los 29 recursos de YouTube se integran con `youtube-nocookie.com` y enlazan a sus URLs originales. La interfaz se revisó en 1440 px y 375 px; los reproductores de terceros cargan de forma diferida por rendimiento.
