# Estadísticas de Last.fm

- [x] Revisar métodos oficiales y parámetros de periodo para Ruitzo.
- [x] Habilitar backend seguro y configurar el secreto de Last.fm sin exponer la clave.
- [x] Reintentar la API key correcta; Last.fm sigue devolviendo HTTP 403 Access Denied desde el entorno de pruebas.
- [x] Continuar la integración en modo diagnóstico; comprobarla desde el dominio publicado queda pendiente.
- [x] Implementar proxy, artistas, estadísticas y álbumes con filtros semana/mes/año.
- [x] Validar estados de carga, error, ausencia de datos y responsive; los datos reales quedan pendientes de superar el bloqueo HTTP 403 de Last.fm.
- [x] Guardar un checkpoint estable.
- [x] Auditar todos los errores de API, proxy, credenciales, entorno de pruebas y producción.
- [x] Documentar los errores reparables y los bloqueos externos de Last.fm.
- [x] Implementar reintentos automáticos con backoff seguro para los errores Last.fm 11, 16 y 29.
- [x] Añadir pruebas de reintentos, límite de intentos y propagación del diagnóstico final.
