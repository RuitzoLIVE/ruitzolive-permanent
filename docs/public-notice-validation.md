# Validación pública del aviso editorial

Fecha de comprobación: 22 de agosto de 2026.

En `https://ruitzolive-3udqnblu.manus.space/` se observó públicamente el aviso **CONTENIDO NUEVO EN EL ARCHIVO**, con la entrada real `:v`, fecha `29 MAR 2026`, el enlace `VER ENTRADA` hacia la publicación original y el control accesible `Cerrar aviso de contenido nuevo`.

Se accionó el control de cierre en el dominio público. Después de la interacción, el aviso desapareció del DOM visible y Home permaneció operativo, sin desbordamiento visible en la captura de escritorio. La existencia del aviso y su cierre también cuentan con cobertura DOM/local para la persistencia por `sessionStorage` en la suite del proyecto.

Nota: la validación pública fue realizada en escritorio. La cobertura responsive móvil está respaldada por las pruebas y capturas locales existentes; no se simuló una sesión autenticada durante esta comprobación para no alterar una cuenta real.
