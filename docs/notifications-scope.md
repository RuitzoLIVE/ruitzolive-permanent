# Notificaciones de RuitzoLIVE

La aplicación mantiene dos superficies de notificación:

- Un aviso editorial público en la página principal, basado en la entrada más reciente del archivo de Blogger. Puede verlo cualquier visitante y se puede cerrar durante la sesión del navegador.
- El centro autenticado de `/notificaciones`, que permite consultar las notificaciones del usuario, abrir el destino correspondiente y marcar cada elemento individualmente como leído.

El centro utiliza el sistema de usuarios y notificaciones persistentes del backend. Las operaciones que modifican el estado de lectura requieren una sesión autenticada; los visitantes no autenticados conservan únicamente el aviso editorial público.

La documentación anterior que describía el centro persistente como "fuera de alcance" corresponde a una fase histórica y ya no debe usarse como referencia operativa. La fuente de verdad actual es la ruta `/notificaciones`, sus procedimientos tRPC y el esquema de `drizzle/`.

## Fuera de alcance actual

No se debe asumir que el sistema envía notificaciones por Discord ni que existe una sincronización entre dispositivos para avisos descartados del navegador. Cualquier automatización externa o nuevo canal de entrega requiere una decisión independiente, controles de privacidad y pruebas de deduplicación.
