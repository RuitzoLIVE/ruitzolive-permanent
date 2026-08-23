# Criterio de integración opcional de Gravatar

Fuente oficial consultada: <https://docs.gravatar.com/sdk/images/> (consultada el 23 de agosto de 2026).

Gravatar construye las URL de avatar a partir de un hash SHA-256 del correo normalizado. El parámetro `d=404` indica al servicio que responda HTTP 404 cuando no existe una imagen asociada, en vez de devolver un avatar predeterminado. La aplicación usa esa respuesta solo para comprobar una selección voluntaria del usuario. No persiste el hash ni el correo adicionalmente: conserva únicamente la fuente elegida y genera la URL cuando se necesita mostrar el avatar.

La integración solicita imágenes con `r=g` y solo ofrece Gravatar tras una comprobación satisfactoria. Las fotos de Google y Discord se ofrecen únicamente si las identidades vinculadas ya contienen una URL de avatar válida.
