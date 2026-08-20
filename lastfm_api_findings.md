# Hallazgos de integración Last.fm

La API oficial de Last.fm ofrece `user.getTopArtists` y `user.getTopAlbums` para un usuario y acepta periodos `7day`, `1month`, `3month`, `6month` y `12month`. Para esta interfaz, “semana” corresponde a `7day`, “mes” a `1month` y “año” a `12month`.

Ambos métodos requieren una `api_key`, aunque no requieren autenticación de usuario. `user.getInfo` también requiere API key y expone `playcount`, además de información general del perfil. La clave no debe incrustarse en una aplicación estática ni enviarse desde el navegador sin una estrategia de backend/proxy.

El widget público `https://lastfm-recently-played.vercel.app/api?user=Ruitzo` sí responde con datos actuales y se mantiene como solución para “escuchando ahora”. Para estadísticas reales hace falta una API key y, preferiblemente, habilitar backend/proxy seguro en el proyecto. Fuentes: https://www.last.fm/api/show/user.getTopArtists, https://www.last.fm/api/show/user.getTopAlbums, https://www.last.fm/api/show/user.getInfo.
