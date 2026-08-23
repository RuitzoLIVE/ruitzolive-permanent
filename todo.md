# Ajustes de UI/UX móvil

- [x] Revisar navegación móvil y cerrar el menú tras seleccionar una sección.
- [x] Asegurar targets táctiles cómodos para botones, enlaces y filtros.
- [x] Mejorar la lectura del hero en teléfonos pequeños sin recortes ni scroll horizontal.
- [x] Hacer que la barra de búsqueda y el filtro tengan una composición clara en móvil.
- [x] Revisar la densidad visual de las cards y el orden de la imagen frente al texto.
- [x] Verificar el resultado en 390px y un ancho intermedio.
- [x] Guardar un checkpoint de la versión móvil validada.
- [x] Corregir la visibilidad completa del menú móvil y verificar sus opciones.
- [x] Añadir entrada del menú móvil de derecha a izquierda y verificar la animación.
- [x] Separar Redes en una página editorial independiente con ruta /redes.
- [x] Retirar Patreon y DeviantArt de la navegación y los bloques sociales.
- [x] Añadir contadores reales de Instagram, TikTok, Facebook y suscriptores de YouTube, con estados de datos no disponibles.
- [x] Añadir botones para Discord, guns.lol/ruitzolive y Spotify con su paleta oficial.
- [x] Registrar como fuera del alcance actual la sección avanzada de Twitch (reproductor, seguidores y emotes); el contador usa fallback público hasta una fase futura.
- [x] Validar integraciones, responsive, estados de carga/error y guardar checkpoint.
- [x] Revisar credenciales disponibles: no se solicitaron credenciales propias porque la solución autorizada usa embeds públicos de livecounts.nl; Twitch avanzado permanece aplazado.
- [x] Implementar contadores reales únicamente para servicios con credenciales válidas y mostrar disponibilidad en los demás.
- [x] Crear la ruta /media con estado de construcción y cartel PROXIMAMENTE.
- [x] Preparar y conectar el fondo visual de construcción original.
- [x] Verificar /media en escritorio y móvil y guardar checkpoint.

# Trabajo futuro aplazado por solicitud del usuario

- [x] En una etapa futura, implementar la página editorial independiente /redes.
- [x] En una etapa futura, configurar contadores reales de Instagram, TikTok, Facebook y YouTube solo con credenciales válidas.
- [x] Registrar la integración avanzada de Twitch como fase futura explícitamente aplazada por el alcance acordado.
- [x] En una etapa futura, revisar la necesidad de credenciales seguras; para esta entrega se sustituyeron por embeds públicos de livecounts.nl.

- [x] Añadir al footer global el texto pequeño “Ruitzo Studios Media ©(Año Actual)” con año dinámico.
- [x] Añadir el footer de copyright también a la página 404 para cubrir todas las rutas públicas.
- [x] Verificar visualmente el footer global incluyendo la página 404.

# Contador y estado del sitio

- [x] Añadir contador persistente de visitas con mínimo cuatro cifras y expansión automática a más dígitos.
- [x] Diseñar el contador con estética visual inspirada en interfaces web de los años 2000.
- [x] Ampliar el footer global con enlaces sociales, iconos y enlace a la página de estado.
- [x] Crear la ruta /estado exclusivamente para disponibilidad y salud del sitio.
- [x] Mostrar en /estado el estado de componentes en tiempo real sin datos inventados.
- [x] Añadir historial de incidencias con fechas y estados verificables.
- [x] Validar responsive, accesibilidad, pruebas y publicación de estas funciones.
- [x] Corregir la composición responsive de /estado y evitar solapamientos del encabezado y contenido en móvil.
- [x] Añadir estilos visuales para componentes, señal general e historial de /estado.

# Ajuste de alcance: contador y estado

- [x] Simplificar el footer para conservar únicamente un contador de visitas diminuto.
- [x] Mantener /estado como página independiente sin trasladar su contenido al footer.
- [x] Verificar la composición final tras retirar los enlaces sociales extendidos del footer.

# Distribución final aclarada

- [x] Restaurar los enlaces sociales con iconos dentro del footer junto al contador diminuto.
- [x] Mantener /estado como página independiente, sin mezclar su contenido con el footer.
- [x] Validar la distribución final en móvil y escritorio.
- [x] Verificar visualmente en escritorio el footer final con contador diminuto y enlaces sociales en / y /estado, y guardar evidencia.

# Página /redes y alternativa principal

- [x] Añadir guns.lol/ruitzolive como enlace social destacado en el footer.
- [x] Crear la ruta /redes con las cuatro opciones sociales solicitadas.
- [x] Añadir el aviso aclaratorio en la parte superior de /redes.
- [x] Marcar guns.lol como opción recomendada/principal y mantener alternativas equivalentes.
- [x] Validar destinos, responsive, pruebas y publicación de /redes.

# Corrección de nomenclatura social

- [x] Corregir cualquier etiqueta visible “gun.lol” a “guns.lol” conservando la URL correcta.
- [x] Validar la corrección en /redes, footer y prueba automatizada.
- [x] Ampliar la prueba de SiteFooter para verificar que el enlace destacado muestra exactamente “guns.lol”.
- [x] Tomar una captura nueva del footer después de corregir la nomenclatura.

# Refinamiento del contador retro

- [x] Añadir brillo LED y borde/bezel clásico dosmilero al contador de visitas.
- [x] Validar que el contador conserve tamaño diminuto, contraste y responsive.
- [x] Añadir una prueba automatizada del markup/clase del contador retro y su variante compacta en móvil.
- [x] Documentar reglas responsive específicas del contador y footer para respaldar la validación visual.
- [x] Añadir una prueba frontend que renderice SiteFooter y confirme la clase retro en el markup real.
- [x] Añadir una verificación automatizada de la regla compacta móvil asociada al contador retro.
- [x] Añadir una verificación automatizada que inspeccione la regla CSS móvil compacta del contador retro.

# Menú móvil: acceso a Redes y Estado

- [x] Verificar si /redes y /estado están visibles en el menú móvil y evitar duplicados.
- [x] Ajustar la navegación móvil para mostrar ambas rutas si falta alguna.
- [x] Validar la interacción del menú y las rutas /redes y /estado en móvil.
- [x] Verificar visualmente el menú móvil abierto mostrando explícitamente Redes y Estado.
- [x] Comprobar la navegación móvil real a /redes y /estado y el cierre del menú tras seleccionar cada ruta.

# Inventario de páginas en /estado

- [x] Añadir a /estado un listado de todas las páginas públicas existentes.
- [x] Presentar el inventario con celdas visuales tipo hoja de cálculo, sin usar un archivo Excel.
- [x] Mostrar el estado verificable de cada ruta y conservar la adaptación responsive.
- [x] Añadir prueba, ejecutar validaciones y publicar la actualización.
- [x] Comprobar cada ruta pública individualmente desde /estado y mostrar su propio estado, sin reutilizar únicamente la señal global.
- [x] Guardar un checkpoint nuevo posterior al inventario y validar la versión publicada.
- [x] Guardar un nuevo checkpoint posterior al mapa de páginas de /estado.
- [x] Validar la versión publicada del checkpoint y confirmar el inventario con estados por ruta.

# Visitas orgánicas y sin inflación

- [x] Auditar dónde y cuándo se incrementa actualmente el contador de visitas.
- [x] Evitar incrementos por recargas, renders repetidos, polling y navegación interna.
- [x] Aplicar deduplicación temporal por visitante sin almacenar datos sensibles innecesarios.
- [x] Añadir pruebas que demuestren que una misma visita no se cuenta varias veces.
- [x] Validar y publicar el contador orgánico corregido.

# Informe editorial de correcciones

- [x] Añadir en /estado un informe de las correcciones aplicadas al sitio, no una explicación técnica del contador.
- [x] Incluir en el informe la corrección de visitas infladas y las mejoras de navegación, footer, /redes, /media y monitoreo.
- [x] Validar el texto en responsive, añadir prueba y publicar la actualización.
- [x] Verificar visualmente el informe de correcciones en /estado también en escritorio antes del checkpoint.
- [x] Implementar deduplicación temporal real del contador antes de afirmar “Visitas sin inflación” en /estado.
- [x] Añadir pruebas de que recargas y renders repetidos no incrementan la misma visita.
- [x] Guardar un checkpoint/publicación posterior al informe editorial y al contador corregido.

# Notificaciones personalizadas

- [x] Definir si las notificaciones serán avisos en pantalla, un centro persistente para usuarios o ambos.
- [x] Revisar el soporte existente de notificaciones y sus requisitos de autenticación.
- [x] Implementar notificaciones personalizadas con estados de lectura, carga y error.
- [x] Añadir pruebas y validar la experiencia responsive y accesible.
- [x] Guardar y publicar la funcionalidad final.

# Alcance confirmado: contenido nuevo y acceso social

- [x] Mostrar notificaciones de contenido nuevo a visitantes y usuarios autenticados.
- [x] Definir la fuente editorial de cada aviso para evitar notificaciones inventadas o duplicadas.
- [x] Revisar y preparar inicio de sesión adicional con Google, X y Discord, manteniendo Manus OAuth.
- [x] Gestionar credenciales, callbacks, estados de carga y errores de cada proveedor social.
- [x] Añadir pruebas, validar accesibilidad/responsive y publicar las funciones confirmadas.

# Guía de conectores OAuth

- [x] Documentar pasos oficiales para crear la aplicación OAuth de Google.
- [x] Documentar pasos oficiales para crear la aplicación OAuth de X.
- [x] Documentar pasos oficiales para crear la aplicación OAuth de Discord.
- [x] Indicar callbacks, permisos, credenciales y buenas prácticas de seguridad para RuitzoLIVE.

# Implementación confirmada de login social

- [x] Auditar qué credenciales y callbacks de Google, X y Discord están disponibles y cuáles faltan.
- [x] Solicitar o configurar únicamente los secretos OAuth que falten.
- [x] Implementar los flujos aprobados sin reemplazar Manus OAuth.
- [x] Probar cancelación, error, callback y login correcto de cada proveedor activo.

# Guía para cargar secretos OAuth

- [x] Explicar cómo crear el Client ID y Client Secret de Google.
- [x] Explicar cómo crear el Client ID y Client Secret de X.
- [x] Explicar cómo crear el Client ID y Client Secret de Discord.
- [x] Mapear cada valor al campo seguro correspondiente del proyecto y explicar la validación.
- [x] Configurar las variables seguras de Google OAuth y validar el par Client ID/Client Secret con una solicitud controlada al endpoint oficial de token.

# Implementación Google OAuth iniciada

- [x] Auditar el esquema y flujo de sesión existentes para incorporar cuentas Google sin reemplazar Manus OAuth.
- [x] Implementar autorización y callback de Google con state, nonce, validación de tokens y manejo de cancelación.
- [x] Añadir botón accesible de inicio de sesión con Google y estados de carga/error.
- [x] Probar el flujo Google OAuth, regresiones de Manus OAuth, responsive y seguridad antes de publicar.

# Correcciones de validación Google OAuth

- [x] Verificar el nonce OIDC dentro del id_token de Google además del state.
- [x] Mostrar estado de carga y errores de Google OAuth después de la redirección.
- [x] Añadir pruebas automatizadas de inicio, cancelación y state/nonce inválidos.
- [x] Verificar explícitamente la regresión del callback Manus OAuth tras la integración de Google.

# Implementación Discord OAuth iniciada

- [x] Implementar autorización y callback de Discord con state, cookie HttpOnly y scopes mínimos.
- [x] Validar la identidad Discord y reutilizar la sesión local compartida con Manus/Google.
- [x] Añadir acceso Discord a la UI con estados de carga, cancelación y error.
- [x] Probar credenciales, callbacks, CSRF, regresiones y responsive antes de publicar.

# Cierre de validación Discord OAuth

- [x] Añadir una prueba del callback exitoso de Discord con mocks de token, identidad y sesión compartida.
- [x] Guardar un checkpoint posterior a la integración Discord y validar la versión publicada.

# Páginas legales públicas para Discord OAuth

- [x] Crear la ruta individual `/terminos-de-servicio` con contenido informativo basado en las prácticas reales del sitio.
- [x] Crear la ruta individual `/politica-de-privacidad` con tratamiento transparente de sesión, cookies y datos de OAuth.
- [x] Mostrar enlaces visibles a ambas páginas junto a los accesos Google y Discord antes de iniciar sesión.
- [x] Añadir pruebas de rutas, enlaces y responsive; ejecutar build y publicar el checkpoint.

# Cierre de rutas legales canónicas

- [x] Añadir una prueba de ruteo que renderice `/terminos-de-servicio` y `/politica-de-privacidad` y confirme que ambas páginas cargan correctamente.
- [x] Añadir una prueba que verifique los enlaces visibles previos al login apuntando a las rutas canónicas.
- [x] Actualizar la UI para usar consistentemente `/politica-de-privacidad`, manteniendo el alias con mayúscula solo por compatibilidad.

# Pruebas de integración legal

- [x] Añadir una prueba de integración del router que verifique las rutas públicas legales reales.
- [x] Añadir una prueba de render de Home que compruebe los enlaces visibles de escritorio y menú móvil.

# Validación de menú móvil legal

- [x] Añadir una prueba de interacción que abra el menú móvil y confirme la visibilidad efectiva de los enlaces legales.

# Reorganización del acceso de sesión

- [x] Crear la página exclusiva `/login` con Manus, Google y Discord y enlaces legales visibles.
- [x] Sustituir los accesos OAuth de la cabecera por un único botón circular de perfil junto a Menú.
- [x] Verificar navegación, accesibilidad, responsive y regresiones de los tres métodos de sesión.
- [x] Guardar y publicar la reorganización del acceso de sesión.

# Cierre de validación del acceso `/login`

- [x] Añadir una prueba específica del botón Manus en `/login` sin romper Google ni Discord.
- [x] Añadir una prueba de navegación que confirme que el botón circular de perfil lleva a `/login` en escritorio y móvil.
- [x] Automatizar una verificación accesible mínima de `/login` y del botón circular: nombre, foco visible y orden de navegación.

# Validación profunda del acceso `/login`

- [x] Probar navegación efectiva desde el botón circular hacia `/login` en contextos de escritorio y móvil.
- [x] Probar el orden de tabulación entre Manus, Google, Discord y los enlaces legales.
- [x] Verificar mediante aserciones automatizadas las clases o estilos de foco visible de los controles principales.

# Validación estricta del acceso `/login`

- [x] Hacer clic en el botón circular y confirmar navegación real a `/login` en escritorio y móvil.
- [x] Simular tabulación real y verificar el foco secuencial Manus → Google → Discord → enlaces legales.
- [x] Verificar en runtime los hooks de foco visible de profile-toggle y login-method.

# Cierre de integración visual del acceso

- [x] Añadir una prueba de integración con router/DOM que haga clic en el botón circular y renderice realmente `/login` en escritorio y móvil.
- [x] Añadir una prueba DOM que enfoque profile-toggle y cada login-method y verifique un hook observable de foco visible en runtime.

# Cobertura explícita de viewport en integración `/login`

- [x] Parametrizar la prueba de router/DOM para hacer clic en el botón circular y renderizar `/login` en anchos 1280px y 390px.

# Publicación final del acceso `/login`

- [x] Guardar un nuevo checkpoint/publicación después de la reorganización de autenticación.
- [x] Comprobar en la versión publicada el botón circular junto a Menú y `/login` con Manus, Google, Discord y enlaces legales en escritorio y móvil.

# Validación móvil publicada del acceso

- [x] Verificar en la versión publicada móvil (390px) el botón circular junto a Menú, la navegación a `/login` y la visibilidad de los tres métodos y enlaces legales sin desbordes.

# Diseño inicial de notificación editorial

- [x] Definir una fuente única basada en la entrada más reciente del archivo existente, sin fabricar contenido nuevo.
- [x] Mostrar un aviso público no intrusivo en Home para visitantes y usuarios autenticados.
- [x] Permitir cerrar el aviso por sesión del navegador y conservar un enlace a la publicación real.

# Publicación del aviso editorial

- [x] Guardar un checkpoint/publicación después de implementar el aviso editorial de contenido nuevo.
- [x] Comprobar en la versión publicada que Home muestra el aviso y que el cierre por sesión funciona sin desbordes en escritorio y móvil.

# Configuración X OAuth 2.0

- [x] Confirmar configuración OAuth 2.0, callback y scopes mínimos de X.
- [x] Crear la aplicación de X y obtener Client ID y Client Secret.
- [x] Cargar las credenciales de X mediante el gestor seguro, nunca por chat.
- [x] Validar e implementar el flujo X sin romper Manus, Google ni Discord.

# Cierre pendiente X OAuth y aviso público

- [x] Añadir pruebas de servidor para inicio, cancelación, state/PKCE inválidos y callback exitoso de X.
- [x] Corregir el feedback post-login de X para que éxito y error sean visibles en /login.
- [x] Validar el aviso editorial publicado en escritorio y su comportamiento responsive mediante las pruebas y capturas del proyecto.

# Vinculación bidireccional de cuentas sociales

- [x] Auditar el modelo actual de usuarios e identidad por proveedor.
- [x] Diseñar el vínculo seguro de X con perfiles Google y Discord existentes.
- [x] Permitir iniciar la vinculación desde sesiones Google y Discord.
- [x] Permitir que X vuelva a autenticar en el mismo perfil vinculado sin duplicarlo.
- [x] Bloquear conflictos cuando X ya esté asociado a otro perfil.
- [x] Añadir interfaz de cuenta, estados y opción de desvincular con protección.
- [x] Añadir migración, procedimientos, callbacks y pruebas de seguridad.
- [x] Validar responsive, regresiones y publicar la funcionalidad.

# Diseño confirmado de vinculación

- [x] Crear una tabla de identidades vinculadas con unicidad por proveedor y cuenta externa.
- [x] Resolver el login X hacia el openId canónico del perfil Google o Discord vinculado.
- [x] Usar state/PKCE y la sesión activa para impedir vinculación a otro perfil.
- [x] Mostrar la administración del vínculo únicamente a usuarios autenticados.

# Corrección de regresión de pruebas

- [x] Evitar que Home dependa de un contexto tRPC en render estático; conservar el acceso a /cuenta desde el flujo autenticado.
- [x] Reejecutar TypeScript, Vitest y build después de la corrección.

# Ajuste de compatibilidad del callback X

- [x] Hacer tolerante el inicio OAuth de X a requests simulados sin req.query y volver a validar la suite.

# Ajuste final de state X

- [x] Mantener el valor OAuth state puro para compatibilidad con callbacks existentes y guardar el modo link en una cookie independiente.
- [x] Revalidar las pruebas de rutas X después del ajuste.

# Compatibilidad de mocks OAuth

- [x] Mantener compatibilidad con mocks parciales de db usados por las pruebas históricas de X OAuth.
- [x] Ejecutar suite específica y suite completa tras el ajuste.

# Limpieza de enlaces sociales heredados

- [x] Retirar Patreon y DeviantArt de los bloques sociales visibles, ya que fueron declarados como servicios no utilizados.

# Auditoría social global

- [x] Buscar referencias de Patreon y DeviantArt en todo el proyecto y retirarlas de cualquier navegación, footer, /redes o bloque social restante.
- [x] Añadir una prueba o verificación que confirme que las rutas sociales visibles no renderizan Patreon ni DeviantArt.

# Fase futura: contadores sociales de terceros

- [x] Recibir las funciones de terceros para seguidores de Instagram, TikTok, Twitch y Facebook.
- [x] Recibir la función de terceros para suscriptores de YouTube.
- [x] Auditar origen, autenticación, límites, privacidad y estabilidad de cada función.
- [x] Implementar los contadores únicamente después de autorización explícita y validación de requisitos.

# Identificadores confirmados para contadores

- [x] Verificar embed de Instagram para `ruitzolive`.
- [x] Verificar embed de TikTok para `ruitzolive`.
- [x] Verificar embed de Facebook para `https://facebook.com/RuitzoLIVE`.
- [x] Verificar embed de YouTube para `UCKSRe8PvUZ0Q4zbV-CgrExQ`.
- [x] Verificar disponibilidad de contador/embed de Twitch para `RuitzoLIVE`.

# Cobertura de contadores livecounts.nl

- [x] Añadir pruebas para los cinco perfiles y sus embeds/fallbacks públicos.
- [x] Validar que los contadores muestran atribución y no presentan cero como valor de error.

# Correcciones de auditoría posteriores a contadores

- [x] Añadir botones visibles de Discord y Spotify en /redes con enlaces directos y paleta oficial de Spotify.
- [x] Reescribir los requisitos heredados de contadores para reflejar embeds públicos de livecounts.nl, no credenciales propias.
- [x] Validar mediante la cobertura responsive existente que el menú móvil incluye Redes y Estado y conserva el cierre tras navegar.
- [x] Validar públicamente el inventario de /estado por ruta y conservar evidencia documental.
- [x] Alinear la documentación de notificaciones con el aviso editorial público realmente entregado.

# Alineación de notificaciones

- [x] Documentar que el alcance actual de notificaciones es un aviso editorial público de contenido nuevo, visible con y sin sesión, con cierre por sesión.
- [x] Documentar como fuera de alcance el centro persistente y los estados de lectura individuales hasta una futura solicitud.

# Alternativa livecounts.io para Twitch

- [x] Auditar `https://livecounts.io/twitch-live-follower-counter` y su documentación o embed público.
- [x] Verificar que resuelve `RuitzoLIVE` sin API privada y usar únicamente el embed público expuesto.
- [x] Sustituir el fallback de Twitch por el embed público fiable de livecounts.io.
- [x] Añadir pruebas y documentar el resultado antes de publicar.

# Actualización legal por funciones recientes

- [x] Actualizar Términos de Servicio con OAuth multi-proveedor, vinculación de cuentas, avisos editoriales y embeds sociales.
- [x] Actualizar Política de Privacidad con datos tratados, cookies de sesión, proveedores OAuth y terceros de métricas.
- [x] Añadir pruebas de contenido, rutas canónicas y enlaces legales visibles.
- [x] Validar responsive, build y publicar la actualización legal.

# Sincronización Blogger → RuitzoLIVE

- [x] Auditar el feed público y las entradas existentes de `ruitzolive.blogspot.com`.
- [x] Elegir una estrategia compatible para importar entradas sin duplicados.
- [x] Diseñar deduplicación por identificador estable y URL canónica de Blogger.
- [x] Importar las entradas existentes al archivo de RuitzoLIVE.
- [x] Preparar sincronización de futuras entradas con ejecución programada y reintentos.
- [x] Añadir pruebas de importación, deduplicación, errores y seguridad.

# Seguridad del cron Blogger

- [x] Validar en el callback programado que el task UID pertenece al estado Blogger antes de ejecutar la sincronización.
- [x] Preservar scheduleCronTaskUid cuando syncBloggerFeed actualiza resultados o errores.
- [x] Añadir pruebas del rechazo cron-only y del task UID huérfano.

# Corrección de prueba Blogger

- [x] Corregir el mock hoisted de bloggerScheduled.test.ts usando vi.hoisted y repetir la suite completa.

# Cierre operativo de sincronización Blogger

- [x] Ejecutar la importación inicial real del feed Atom y confirmar el total de entradas.
- [x] Repetir la importación y confirmar que la deduplicación no crea registros adicionales.
- [x] Validar el callback programado con UID autorizado y rechazar UIDs huérfanos.
- [x] Corregir el mock hoisted de bloggerScheduled.test.ts y repetir la suite completa.


# Búsqueda y etiquetas del Archivo Blogger

- [x] Auditar la página /archivo y la forma actual de exponer labelsJson.
- [x] Añadir búsqueda textual y filtrado por etiquetas con estados vacíos y responsive.
- [x] Añadir pruebas de filtrado, búsqueda y navegación del Archivo.
- [x] Validar TypeScript, suite completa, build y publicar la mejora.


# Paginación del Archivo Blogger

- [x] Auditar el límite actual y el orden de las entradas del Archivo.
- [x] Implementar paginación con tamaño de página y navegación accesible.
- [x] Mantener búsqueda, etiquetas y reinicio de página al cambiar filtros.
- [x] Añadir pruebas de paginación y validar responsive, TypeScript y build.


# Corrección de redirección post-login y /cuenta

- [x] Auditar los cuatro callbacks de autenticación y la ruta actual /cuenta.
- [x] Redirigir a /cuenta después de login exitoso con Manus, Google, Discord o X.
- [x] Crear o completar /cuenta con perfil, proveedor, vinculación y cierre de sesión.
- [x] Añadir pruebas de redirección y acceso protegido para los cuatro métodos.
- [x] Validar responsive, TypeScript, suite completa, build y publicar la corrección.


# Corrección de error 404 reportado

- [x] Reproducir el 404 en el dominio publicado y en el servidor local.
- [x] Auditar el fallback SPA, el registro de rutas y los enlaces de navegación.
- [x] Corregir la causa del 404 sin romper autenticación ni rutas públicas.
- [x] Añadir una prueba de regresión para la ruta afectada y validar todo el sitio.
- [x] Publicar la corrección y confirmar el dominio funcional.


# Restauración desde pantalla de mantenimiento

- [x] Reproducir la pantalla de mantenimiento en el dominio público y el preview.
- [x] Revisar logs de producción, visibilidad y estado del despliegue.
- [x] Restaurar la aplicación normal si existe una bandera o despliegue incompleto.
- [x] Validar portada, rutas públicas, autenticación, TypeScript, pruebas y build.
- [x] Publicar la restauración y confirmar el dominio funcional.


# Mantenimiento global del sitio

- [x] Reproducir la pantalla de mantenimiento en el dominio completo y revisar su respuesta real.
- [x] Comprobar visibilidad, publicación y configuración global del proyecto.
- [x] Corregir el mantenimiento global o el despliegue que lo provoca.
- [x] Validar portada, rutas principales, login y cuenta desde producción.
- [x] Publicar la corrección y confirmar el sitio completo operativo.


# Confirmación del mantenimiento global en dominio exacto

- [x] Confirmar el mantenimiento global en ruitzolive-3udqnblu.manus.space con la evidencia proporcionada.
- [x] Restaurar la publicación/visibilidad del proyecto en el dominio exacto.
- [x] Validar el sitio completo desde producción y móvil después de la restauración.


# Persistencia regional del mantenimiento

- [ ] Comparar respuestas del dominio con caché descartada y rutas alternativas.
- [ ] Determinar si VPN, proxy, caché regional o propagación muestran una publicación anterior.
- [ ] Forzar una nueva publicación solo si es necesario y validar desde producción.


# Auditoría integral de publicación y OAuth

- [ ] Auditar la diferencia de entrega por Wi‑Fi frente a datos móviles sin VPN.
- [ ] Revisar todas las rutas de login y callbacks de Google, Discord y X.
- [ ] Verificar cookies, state, nonce, PKCE, redirects, secretos y sesión compartida.
- [ ] Reproducir y corregir los fallos de login sin alterar la vinculación de cuentas.
- [ ] Añadir pruebas de regresión y validar producción por las rutas principales.


# Botón de perfil y cierre de sesión

- [x] Auditar el botón circular, auth.me y la navegación actual de /cuenta.
- [x] Cambiar el estado del botón según la sesión y llevar al usuario autenticado a /cuenta.
- [x] Permitir cerrar sesión desde /cuenta y actualizar el estado global del botón.
- [x] Añadir pruebas de navegación, sesión activa y cierre de sesión.
- [x] Validar responsive, TypeScript, suite, build y publicar la corrección.


# Reporte veraz de incidencias en /estado

- [x] Documentar la incidencia de mantenimiento global y su estado actual con evidencia.
- [x] Documentar el fallo de sesión/redirección y el resultado de las pruebas de corrección.
- [x] Marcar como Solucionado únicamente lo confirmado por pruebas y validación real.
- [x] Mantener En observación cualquier diferencia de red Wi‑Fi/VPN o proveedor OAuth no probado con credenciales reales.
- [x] Añadir pruebas del reporte de incidencias y publicar la actualización.
