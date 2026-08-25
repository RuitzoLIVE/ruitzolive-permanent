# Criterio de integración opcional de Gravatar

Fuentes oficiales consultadas: <https://docs.gravatar.com/sdk/images/> y <https://docs.gravatar.com/rest/hash/> (consultadas el 25 de agosto de 2026).

Gravatar construye las URL de avatar a partir de un hash SHA-256 del correo normalizado. El parámetro `d=404` indica al servicio que responda HTTP 404 cuando no existe una imagen asociada, en vez de devolver un avatar predeterminado. La aplicación usa esa respuesta solo para comprobar una selección voluntaria del usuario. No persiste el hash ni el correo adicionalmente: conserva únicamente la fuente elegida y genera la URL cuando se necesita mostrar el avatar.

La integración solicita imágenes con `r=g` y solo ofrece Gravatar tras una comprobación satisfactoria. Las fotos de Google y Discord se ofrecen únicamente si las identidades vinculadas ya contienen una URL de avatar válida.

La documentación vigente exige normalizar el correo con `trim` y conversión a minúsculas antes de calcular SHA-256. Confirma que `s`/`size` puede solicitar una imagen cuadrada de entre 1 y 2048 píxeles y que `d=404` es apropiado para verificar la ausencia de una imagen. El hash no debe aparecer en la interfaz ni almacenarse en la base de datos.

Diagnóstico del 25 de agosto de 2026: el cálculo actual cumple la normalización y la comprobación `d=404`, pero reutiliza una URL idéntica después de cada guardado y la cabecera consume una copia de `sessionStorage` solo al montarse. Ambos comportamientos permiten que un navegador conserve una imagen obsoleta incluso cuando la selección Gravatar sí se persiste. La corrección debe separar la URL de verificación de la URL de visualización, versionar de forma efímera la solicitud de imagen al actualizar el perfil y sincronizar la cabecera sin exponer el correo ni su hash.
