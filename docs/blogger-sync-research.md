
## Auditoría inicial del feed (22 de agosto de 2026)

Fuente consultada: `https://ruitzolive.blogspot.com/feeds/posts/default?alt=atom&max-results=500`.

El feed devuelve **56 entradas**. Cada entrada incluye un identificador Atom de Blogger (`tag:blogger.com,1999:blog-...post-...`), título, fecha de publicación, fecha de actualización y un enlace `alternate` canónico, por ejemplo `https://ruitzolive.blogspot.com/2026/03/NuevoFotodePerfildeIG.html`. El sitio también expone el feed Atom estándar `https://ruitzolive.blogspot.com/feeds/posts/default` y un feed FeedBurner RSS visible desde la portada.

La primera entrada observada es `:v`, publicada el 29 de marzo de 2026; las siguientes incluyen `Brayan Fuera de Contexto`, `GRANDOTEEEEEEEEE 🗣️🔊🗣️🔊🗣️🔊`, `QueCojonesTioWTFlolenplanholychit XD` y `El Video Perdido de Brayan 2001 👀`. La deduplicación debe usar el ID Atom como clave primaria externa y la URL canónica como restricción de respaldo; el título no es una clave segura.

La respuesta contiene HTML embebido de publicaciones sociales dentro de `content`, por lo que la importación debe sanitizar el HTML permitido y conservar el enlace original. No se debe ejecutar scripts recibidos desde Blogger en el servidor ni insertar HTML sin sanitización en la interfaz.
