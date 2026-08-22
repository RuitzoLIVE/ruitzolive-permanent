# Hallazgos de redes y Twitch

## guns.lol

La URL https://guns.lol/ruitzolive existe y carga un perfil público con el nombre RuitzoLIVE. El perfil muestra enlaces a Instagram (@ruitzolive), Threads, Facebook (RuitzoLIVE), TikTok (@ruitzolive), X (@ruitzolive), YouTube (@ruitzolive), Last.fm (Ruitzo), Spotify, Steam, Kick, Reddit, Discord, Roblox, Twitch (ruitzolive), WhatsApp Channels, RuitClips y Mastodon. También muestra una descripción pública y un contador de 68 visualizaciones en la consulta realizada. Se usará únicamente como enlace, no como fuente de contadores.

## Twitch

La navegación directa a https://www.twitch.tv/ruitzolive fue bloqueada por las restricciones del entorno de investigación. Esto no confirma que el canal esté caído. La integración puede usar el embed oficial de Twitch, pero necesita el parámetro parent con el dominio de producción. Para seguidores y emotes del canal se requiere Twitch Helix con credenciales de aplicación y un token de aplicación; BetterTTV, FrankerFaceZ y 7TV pueden consultarse mediante sus APIs públicas si los endpoints responden.

## Twitch: requisitos oficiales

La documentación oficial de Twitch indica que el reproductor incrustado debe incluir el parámetro `parent` con cada dominio donde se inserta. El reproductor requiere como mínimo 400x300. Para una página publicada en `ruitzolive-3udqnblu.manus.space`, el embed debe usar `parent=ruitzolive-3udqnblu.manus.space`; si se añade un dominio personalizado, también debe incluirse.

La API Helix ofrece `Get Users`, `Get Channel Followers` y `Get Channel Emotes`. Estos endpoints requieren autenticación de aplicación mediante Client ID y OAuth access token. Los seguidores se deben obtener con el ID numérico del broadcaster, que primero se resuelve mediante `Get Users` a partir de `RuitzoLIVE`.

Fuentes consultadas:
- https://dev.twitch.tv/docs/api/reference
- https://dev.twitch.tv/docs/embed/video-and-clips/
