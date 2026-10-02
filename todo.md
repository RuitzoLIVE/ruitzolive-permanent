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


# Restauración a checkpoint estable solicitada

- [x] Aplicar rollback al checkpoint estable 7f8ee1db, anterior a la sincronización Blogger y a los cambios recientes de cuenta/mantenimiento.
- [x] Confirmar que el rollback no modifica datos ni esquema de base de datos.
- [x] Validar Manus OAuth, login, rutas principales, TypeScript, pruebas y build.
- [x] Documentar qué mejoras posteriores quedan fuera y publicar el estado restaurado.


# Fallo confirmado de Manus OAuth

- [x] Auditar el error `OAuth callback failed` con un flujo nuevo sin reutilizar el código compartido.
- [x] Revisar cookie de estado, nonce, redirect URI, intercambio de código y emisión de sesión.
- [x] Corregir el callback y devolver errores accionables a `/login`.
- [x] Añadir pruebas de regresión para Manus OAuth y redirección a `/cuenta`.
- [x] Validar producción con un código nuevo y publicar solo cuando el flujo funcione: confirmado por el usuario.


# Etiquetado incorrecto del error Manus

- [x] Corregir el authError genérico del callback Manus para que Login lo identifique como Manus, no Google.
- [x] Añadir prueba de regresión del mensaje de error Manus y validar el nuevo flujo OAuth.

# Auditoría de duplicados OAuth (incidencia persistente)

- [x] Inventariar copias de botones, handlers, callbacks y mensajes de Manus/Google.
- [x] Detectar rutas duplicadas o configuraciones que apunten al proveedor equivocado.
- [x] Eliminar o unificar código duplicado y preservar linking X.
- [x] Añadir pruebas de regresión contra el mensaje incorrecto.
- [x] Validar build, producción y actualizar el reporte de incidencias.

# Manus OAuth: sesión no creada tras el mensaje correcto

- [x] Diagnosticar por qué el callback Manus no crea la sesión ni llega a /cuenta.
- [x] Preservar el checkpoint estable y añadir logs controlados sin exponer tokens.
- [x] Corregir intercambio, identidad, cookie de sesión o redirección según evidencia.
- [x] Añadir pruebas de regresión del éxito y del fallo del callback Manus.
- [x] Validar el flujo publicado con un código nuevo y documentar el resultado: el usuario confirmó que el login funciona.

# Persistencia explícita del método OAuth

- [x] Confirmar el contrato de loginMethod para Manus, Google, Discord y X.
- [x] Normalizar Manus como proveedor explícito al crear o actualizar users.
- [x] Añadir pruebas que verifiquen la persistencia de cada método sin mezclar proveedores.
- [x] Validar que /cuenta reconoce la sesión creada y documentar el resultado: confirmado en la prueba real del usuario.

# Contrato explícito para todos los métodos OAuth

- [x] Auditar los callbacks Google, Discord y X y sus rutas de éxito.
- [x] Persistir `google`, `discord` y `x` explícitamente en users.loginMethod.
- [x] Verificar sesión compartida y redirección a /cuenta en los tres métodos.
- [x] Añadir pruebas de regresión para proveedor, sesión y redirección.
- [x] Validar build y publicación de X; el linking real quedó pendiente hasta la nueva prueba posterior a la corrección.

# Auditoría de duplicidad en App.tsx

- [x] Revisar la supuesta duplicidad alrededor de la línea 27 de App.tsx.
- [x] Confirmar si duplica imports, providers, montaje o rutas y si afecta OAuth.
- [x] Corregir solo la duplicidad confirmada y añadir o ajustar la prueba correspondiente.
- [x] Validar rutas, autenticación, TypeScript, suite y build después del cambio.

# Verificación de callbacks sociales

- [x] Verificar que Google emita sesión y redirija a `/cuenta`.
- [x] Verificar que Discord emita sesión y redirija a `/cuenta`.
- [x] Verificar que X emita sesión y redirija a `/cuenta`, conservando `/cuenta?linked=x` para linking.
- [x] Contrastar rutas publicadas y documentar límites de la prueba real.

# Vinculación Google y Discord

- [x] Añadir modo seguro `link` para Google con retorno `/cuenta?linked=google`.
- [x] Añadir modo seguro `link` para Discord con retorno `/cuenta?linked=discord`.
- [x] Rechazar linking sin sesión activa o con identidad ya vinculada a otro perfil.
- [x] Actualizar Cuenta y pruebas, conservando el linking X.
- [x] Validar suite, TypeScript, build y publicar.

# Revisión de documentación OAuth

- [x] Contrastar Google, Discord, X y Manus con documentación oficial vigente.
- [x] Revisar state, nonce, PKCE, redirect URI, scopes y token exchange por proveedor.
- [x] Ajustar callbacks y linking solo donde exista una discrepancia confirmada.
- [x] Añadir pruebas de regresión y documentar requisitos de configuración externa.


# Verificación final de métodos OAuth en base de datos

- [x] Consultar usuarios e identidades existentes sin insertar datos de prueba.
- [x] Comparar loginMethod y proveedores vinculados contra el esquema permitido.
- [x] Documentar cualquier inconsistencia real y separar límites de validación OAuth en vivo: no hubo inconsistencias; la base está vacía de identidades vinculadas y la validación OAuth en vivo sigue requiriendo una cuenta real.


# Verificación real de vinculaciones OAuth

- [x] Probar vinculación Google sobre una sesión existente y confirmar `/cuenta?linked=google`: confirmado por el usuario.
- [x] Probar vinculación Discord sobre una sesión existente y confirmar `/cuenta?linked=discord`: confirmado por el usuario.
- [x] Probar vinculación X sobre una sesión existente y confirmar `/cuenta?linked=x`. Cancelado por retiro controlado tras fallo persistente de identidad.
- [x] Confirmar que las tres identidades pertenecen al mismo perfil y no crean cuentas duplicadas. No aplica tras retirar X; Google y Discord conservan su flujo validado.


# Incidencia real: vinculación X

- [x] Reproducir y localizar el fallo de vinculación X sin alterar Manus, Google ni Discord: las ramas de error del callback enviaban al login en vez de conservar la cuenta activa.
- [x] Garantizar que Manus, Google o Discord puedan actuar como cuenta principal según el primer acceso.
- [x] Añadir regresiones y validar que X se vincula al mismo perfil sin crear otra cuenta; la regresión automatizada está añadida y queda pendiente la repetición real del usuario. Cerrado como no aplicable tras retirar X.


# Comprobación previa a repetir linking X

- [x] Consultar nuevamente usuarios, loginMethod e identidades vinculadas sin modificar producción.
- [x] Confirmar duplicados, huérfanos y correspondencia de cada identidad con users.openId.


# Alcance reducido de auditoría de registros

- [x] Obtener conteos separados únicamente de usuarios e identidades OAuth ya registradas.
- [x] Informar los resultados sin incluir proveedores no registrados ni supuestos adicionales.


# Modelo público y privado de autenticación

- [x] Ocultar Manus de la interfaz pública de login y linking.
- [x] Permitir que Google, Discord o X sean cuenta principal según el primer acceso.
- [x] Permitir linking únicamente entre Google, Discord y X, bloqueando Manus para cuentas públicas.
- [x] Añadir pruebas de seguridad, regresión, build y publicación del nuevo modelo; suite completa: 69 pruebas aprobadas, TypeScript y build correctos.


# Incidencia: proveedor principal fijado en Manus

- [x] Auditar si users.loginMethod, account_identities, auth.me o Account.tsx fuerzan Manus como proveedor principal.
- [x] Corregir la fuente de estado para que Google, Discord y X sean equivalentes en cuentas públicas.
- [x] Añadir pruebas de proveedor principal, refresco de estado y bloqueo de Manus público.
- [x] Validar suite, TypeScript, build y publicación técnica: 69 pruebas, TypeScript y build aprobados; la prueba real de X queda separada.


# Ampliación de jerarquía pública y administración privada

- [x] Diagnosticar por qué X no queda vinculado al perfil principal y corregir el error de compilación OAuth pendiente.
- [x] Permitir que X sea cuenta principal o identidad secundaria de Google/Discord sin crear perfiles duplicados mediante resolución canónica pública.
- [x] Mantener Manus fuera del linking público y reservarlo para administración privada del sitio.
- [x] Validar la jerarquía y la base de datos sin reiniciarla; Manus permanece separado, Google y Discord están bajo el perfil público Google y no hay vínculos huérfanos.


# Habilitación administrativa Manus

- [x] Mantener Manus invisible para el público y habilitarlo solo tras una sesión Manus válida.
- [x] Validar en servidor que la identidad Manus coincide con OWNER_OPEN_ID antes de crear la sesión administrativa.
- [x] Añadir pruebas de rechazo para identidades no propietarias y acceso autorizado del administrador.
- [x] Validar y publicar el control administrativo sin alterar Google, Discord ni X: 71 pruebas aprobadas, TypeScript y build correctos.


# Incidencia reproducida: x_callback

- [x] Diagnosticar el fallo real observado al volver de X durante linking: `/login?authError=x_callback`; el linking no debe iniciar desde el perfil privado Manus.
- [x] Verificar PKCE, state, redirect URI, intercambio de código y sesión activa de X.
- [x] Corregir y probar X sin alterar Manus administrativo, Google ni Discord: suite completa con 72 pruebas aprobadas, TypeScript y build correctos.
- [x] Repetir la vinculación X en producción y confirmar `/cuenta?linked=x` y el mismo perfil. Cancelado por retiro definitivo de X tras `x_callback_identity`.


# Reproducción persistente de x_callback

- [x] Confirmar la segunda reproducción real en `/login?authError=x_callback` con el mismo destino observado. Confirmado por el usuario; la tercera reproducción persistente motivó retirar X.
- [x] Auditar logs seguros y configuración efectiva de redirect URI, client type y PKCE de X.
- [x] Corregir únicamente la causa raíz y retestar sin modificar Google, Discord, Manus ni datos existentes.

# Auditoría y saneamiento del flujo OAuth de X

- [x] Auditar código ofuscado, espagueti, duplicado o truncado en el flujo X y sus callbacks relacionados.
- [x] Identificar y documentar funciones repetidas, ramas inalcanzables, errores ocultos y contratos inconsistentes entre cliente y servidor.
- [x] Refactorizar el flujo X conservando PKCE, state/nonce, linking público y la separación administrativa de Manus.
- [x] Añadir pruebas de regresión para cada causa corregida y para las rutas de error diagnósticas.
- [x] Validar TypeScript, Vitest, build y callback de autorización en producción.
- [x] Documentar el resultado de la auditoría y el estado final de x_callback.

# Incidente confirmado por el usuario

- [x] Investigar el x_callback persistente aun con la configuración de X aparentemente sin alteraciones.

# Incidente confirmado: identidad X

- [x] Corregir la consulta de identidad X que devuelve `x_callback_identity` tanto en login como en linking.
- [x] Verificar scopes, endpoint y formato Bearer sin exponer tokens ni secretos.
- [x] Añadir regresiones específicas para respuestas de identidad exitosas, vacías y con error.
- [x] Validar, publicar y repetir login/linking real con X. Cancelado: X fue retirado como método público tras persistir `x_callback_identity`.

# Retiro controlado de X

- [x] Retirar X de login, linking, navegación y textos públicos sin afectar Manus, Google ni Discord.
- [x] Deshabilitar las rutas públicas de inicio y callback X para cortar el bucle de error.
- [x] Revisar y conservar únicamente los datos funcionales; no borrar identidades X sin una verificación explícita de su existencia.
- [x] Registrar la incidencia X como sin solución en el historial visible de estado.
- [x] Añadir pruebas de regresión para confirmar la ausencia de X y la continuidad de Manus/Google/Discord.
- [x] Validar TypeScript, Vitest y build, y publicar el retiro controlado.

# Mejora visual del historial de incidencias

- [x] Rediseñar el historial de /estado para mostrar cada incidencia como una tarjeta editorial detallada.
- [x] Mostrar visualmente estado, componente, fechas, duración o situación actual y descripción del problema.
- [x] Añadir una jerarquía clara para diagnóstico, impacto y medida aplicada cuando esos datos existan.
- [x] Validar accesibilidad, responsive, pruebas y publicación sin alterar el historial real.

# Limpieza de duplicidades en /estado

- [x] Auditar bloques, encabezados, avisos, enlaces y datos repetidos con el mismo propósito.
- [x] Unificar las duplicidades conservando el detalle real de las incidencias y eliminar solo elementos redundantes.
- [x] Añadir pruebas que confirmen una sola presentación por función y validar la página completa.

# Gestión segura y personalizable de cuentas

- [x] Preservar el primer método público registrado como cuenta principal; no reimplementar la regla ya resuelta.
- [x] Rechazar de forma explícita cualquier vinculación de Google o Discord que ya pertenezca a otro perfil público.
- [x] Mantener la sesión persistente hasta un cierre voluntario y añadir una confirmación antes de cerrar sesión, sin borrar credenciales.
- [x] Añadir una zona de alto riesgo en `/cuenta` para eliminar definitivamente la cuenta, sus identidades y datos de perfil tras una confirmación deliberada.
- [x] Permitir editar nombre, apodo visible, foto de perfil y banner; usar la foto del primer proveedor disponible cuando no exista una imagen personalizada.
- [x] Mostrar la foto de perfil activa en el botón circular de sesión y conservar la silueta por defecto cuando no haya sesión.
- [x] Usar almacenamiento S3 y datos de perfil seguros, con migración de esquema y sin datos fantasma u huérfanos.
- [x] Añadir regresiones de vinculación, sesión, cierre, eliminación, personalización, responsive y accesibilidad; validar y publicar.

# Selección de foto por proveedor

- [x] Inventariar las fotos disponibles de Google y Discord en identidades ya vinculadas, sin inventar fuentes inexistentes.
- [x] Permitir elegir explícitamente la foto de Google, Discord, una imagen personalizada o Gravatar como fuente de avatar cuando exista.
- [x] Implementar Gravatar como opción voluntaria basada en el hash del correo, sin almacenar ni mostrar el correo adicionalmente.
- [x] Conservar un respaldo seguro: si una fuente no tiene imagen, no debe ofrecerse ni sustituir la foto actual.
- [x] Añadir pruebas de fuentes, privacidad, fallback, accesibilidad y responsive; validar y publicar.

# Guardado explícito de perfil

- [x] Añadir al final del módulo de perfil un botón visible para guardar los cambios editables.
- [x] Evitar guardado automático de nombre, apodo y fuente de avatar; mostrar estado de cambios pendientes, éxito o error.
- [x] Mantener cargas de archivos, cierre de sesión y eliminación como acciones separadas y seguras.
- [x] Añadir regresiones, validar responsive y publicar la mejora.

# Confirmación temporal de perfil

- [x] Mostrar un mensaje temporal de éxito tras guardar los cambios de perfil.
- [x] Comunicar errores de guardado de forma accesible sin perder el borrador del usuario.
- [x] Añadir regresiones, verificar responsive y publicar el feedback visual.

# Corrección del contador de YouTube

- [x] Sustituir el contador de YouTube que no carga por el embed oficial de Livecounts.io que resuelve el canal confirmado.
- [x] Mantener el bloque accesible y responsive en escritorio y móvil.
- [x] Validar la página de redes, añadir regresión si corresponde y publicar.

# Auditoría de contadores sociales

- [x] Verificar la disponibilidad de los embeds de Instagram, TikTok, Facebook y Twitch, junto con sus identificadores configurados.
- [x] Documentar qué contadores muestran una respuesta válida y corregir solo aquellos con un origen confirmado.
- [x] Validar la página de redes tras la auditoría y publicar el estado verificado.

# Contador de Bluesky condicionado a datos reales

- [x] Investigar si existe un contador público verificable de Bluesky compatible con la página de redes.
- [x] Añadir Bluesky únicamente si se confirma un embed o fuente que muestre datos reales del perfil correcto.
- [x] Documentar el resultado y mantener la página sin Bluesky si no existe una fuente válida.
- [x] Verificar específicamente el iframe de Livecounts.nl para `ruitzolive.bsky.social` aportado por el usuario antes de añadirlo.

# Integración visual de contadores externos

- [x] Identificar qué controles visuales admite cada embed activo y delimitar el contenido que no puede estilizarse por origen cruzado.
- [x] Adaptar el marco, jerarquía, espaciado y estados de carga de las tarjetas al lenguaje editorial del sitio, sin modificar métricas de terceros.
- [x] Validar la nueva presentación en escritorio y móvil, cubrirla con pruebas y publicar el resultado.

# Refinamiento de tarjetas de contador

- [x] Eliminar el espacio visual sobrante bajo el iframe de YouTube respetando la altura oficial del proveedor.
- [x] Hacer explícitos y distinguibles los estados de TikTok y Twitch sin fuente de contador verificada.
- [x] Añadir regresiones, validar en escritorio y móvil, y publicar el refinamiento.

# Iconos oficiales en contadores

- [x] Verificar una fuente de iconos de marca que incluya Instagram, TikTok, Facebook, Bluesky, YouTube y Twitch.
- [x] Incorporar iconos oficiales accesibles en las tarjetas sin crear o aproximar marcas de plataforma.
- [x] Añadir regresiones, validar en escritorio y móvil, y publicar la mejora visual.

# Etiqueta legible de YouTube

- [x] Sustituir el ID técnico visible del canal de YouTube por el nombre verificado «Ruitzo» sin cambiar el embed.
- [x] Actualizar la regresión, revisar el resultado y publicar el ajuste.

# Restauración del contador de Twitch

- [x] Verificar que el iframe de Twitch aportado resuelva el perfil `ruitzolive` con una métrica real.
- [x] Restaurar el embed de Twitch a 80 px y eliminar cualquier presentación de disponibilidad o relleno innecesario.
- [x] Actualizar regresiones, validar en escritorio y móvil, y publicar la corrección.

# Restauración del contador de TikTok

- [x] Verificar que el iframe de TikTok aportado resuelva `ruitzolive` con una métrica real tras completar la carga.
- [x] Restaurar el embed de TikTok a 80 px solo si queda verificado, sin avisos ni relleno innecesarios.
- [x] Actualizar regresiones, validar en escritorio y móvil, y publicar el resultado.

# Corrección del logo de cabecera

- [x] Identificar la causa por la que el logo de RuitzoLIVE no carga en la vista publicada.
- [x] Corregir la referencia o estrategia de carga del logo sin alterar su identidad visual.
- [x] Añadir regresión, validar la cabecera en escritorio y móvil, y publicar la corrección.

# Panel de apariencia y paleta

- [x] Revisar el menú y los estilos globales para integrar un panel de apariencia separado.
- [x] Permitir alternar entre modo claro y oscuro, con persistencia de la preferencia en el navegador.
- [x] Añadir controles de color HEX accesibles para personalizar una paleta sin degradar la legibilidad.
- [x] Cubrir el comportamiento con regresiones, validar en escritorio y móvil, y publicar la mejora.

# Notificaciones y aplicación global de paleta

- [x] Revisar los controles existentes de notificaciones y colocar un acceso exclusivo junto al menú principal.
- [x] Sustituir las superficies y colores fijos restantes por tokens que respondan al modo y la paleta HEX elegidos.
- [x] Confirmar que la preferencia persista y se aplique al navegar entre las páginas del sitio.
- [x] Añadir regresiones, validar en escritorio y móvil, y publicar la mejora.

# Auditoría integral de apariencia

- [x] Inventariar cada ruta, cabecera, pie, tarjeta, modal y estado visual que conserve colores no vinculados a la paleta.
- [x] Documentar y corregir las excepciones legítimas de marca, alerta y contenido externo sin reducir su legibilidad.
- [x] Verificar visualmente la apariencia personalizada en todas las rutas públicas y de cuenta.

# Simplificación del aviso de contenido

- [x] Retirar el aviso horizontal redundante de contenido nuevo de la cabecera principal.
- [x] Verificar que el botón exclusivo de notificaciones siga ofreciendo el único acceso a los avisos reales y publicar el ajuste.

# Reubicación de controles de cabecera en escritorio

- [x] Mover los botones de notificaciones y perfil junto a «Ver canal» únicamente en escritorio.
- [x] Mantener sin cambios la distribución y los objetivos táctiles de la cabecera móvil.
- [x] Validar ambas composiciones y publicar el ajuste.

# Precisión de controles junto a Apariencia

- [x] Ubicar en escritorio notificaciones y perfil exactamente entre «Apariencia» y «Ver canal».
- [x] Preservar sin cambios la cabecera móvil.
- [x] Verificar visualmente ambas composiciones y publicar la corrección.

# Distribución de cabecera en pantallas amplias

- [x] Optimizar el reparto horizontal entre marca, navegación y acciones en monitores grandes.
- [x] Mantener el orden de Apariencia, notificaciones, perfil y Ver canal, sin regresiones en anchos intermedios y móviles.
- [x] Validar visualmente los puntos de corte relevantes y publicar la mejora.

# Orden definitivo de acciones en escritorio

- [x] Ordenar la cabecera de escritorio como Apariencia, Ver canal, notificaciones y perfil.
- [x] Mantener sin cambios el orden y la interacción en móvil.
- [x] Verificar ambos formatos y publicar la corrección.

# Inicio de sesión con Twitch

- [x] Confirmar el flujo OAuth oficial de Twitch y auditar los contratos actuales de Google y Discord.
- [x] Añadir el método de inicio y vinculación de Twitch sin alterar los proveedores existentes.
- [x] Configurar las credenciales y URI de redirección de Twitch de forma segura.
- [x] Cubrir los flujos de éxito, error y cuenta ya vinculada con regresiones.
- [x] Validar el flujo completo y publicar la integración.

# Avatar principal desde Twitch

- [x] Incluir el avatar de Twitch vinculado entre las fuentes de foto seleccionables de la cuenta.
- [x] Mantener la validación de fuente disponible y la persistencia mediante el guardado explícito del perfil.
- [x] Cubrir el nuevo selector con regresiones, verificar la interfaz y publicar la mejora.

# Vista previa ampliada de avatar

- [x] Mostrar una vista previa ampliada de la fuente de avatar seleccionada antes del guardado.
- [x] Mantener alternativas accesibles para foto personalizada, proveedor y ausencia de imagen.
- [x] Cubrir el comportamiento, verificar la interfaz y publicar la mejora.

# Hover de marca para accesos sociales

- [x] Aplicar el color oficial de Twitch al estado hover de su acceso sin alterar su función.
- [x] Aplicar un gradiente basado en los colores oficiales de Google al estado hover de su acceso.
- [x] Conservar sin cambios el acceso Discord y verificar contraste, foco y regresiones antes de publicar.

# Auditoría previa de sesiones públicas

- [x] Verificar integridad, unicidad y relaciones de las identidades Google, Discord y Twitch sin modificar datos.
- [x] Confirmar que cada identidad pública tenga una cuenta válida y que no existan vínculos cruzados o huérfanos.
- [x] Comprobar los inicios OAuth preparados y documentar el diagnóstico antes de probar sesiones reales.

# Indicadores de cuentas vinculadas
- [x] Revisar los estados disponibles de Google, Discord y Twitch en inicio y configuración de cuenta.
- [x] Añadir texto e iconografía accesible que señalen las cuentas ya vinculadas sin ocultar sus acciones de gestión.
- [x] Cubrir los estados vinculados y no vinculados con regresiones, verificar la interfaz y publicar la mejora.

# Actualización editorial y operativa de /estado
- [x] Consolidar en /estado un reporte verificable de las mejoras realizadas en el sitio.
- [x] Añadir una sección editorial de Novedades con las incorporaciones recientes confirmadas.
- [x] Separar los elementos aún en observación de las correcciones ya finalizadas mediante una sección Resuelto.
- [x] Incorporar la ruta /cuenta al mapa de páginas, con su disponibilidad real.
- [x] Hacer que la celda Cuenta abra /cuenta solo con sesión activa y redirija a /login cuando la visita sea anónima.
- [x] Añadir Autenticación al pulso del sistema con una descripción precisa de su cobertura.
- [x] Añadir regresiones, validar la interfaz en escritorio y móvil, y publicar la actualización.

# Filtro de incidencias por estado
- [x] Añadir un selector accesible para filtrar el historial por estado de incidencia.
- [x] Mostrar el resultado filtrado y un estado vacío claro cuando no existan coincidencias.
- [x] Añadir regresiones, verificar responsive y publicar el filtro.

# Archivo multimedia por plataforma
- [x] Verificar publicaciones públicas y enlaces insertables de Instagram, TikTok y YouTube para RuitzoLIVE.
- [x] Eliminar directamente el cartel de próximamente en /media y presentar secciones separadas de Instagram, TikTok y YouTube.
- [x] Añadir incrustaciones compatibles y enlaces directos a cada publicación verificada, sin mezclar plataformas.
- [x] Añadir regresiones, validar el diseño en escritorio y móvil, y publicar el archivo.

# Estados de carga de reproductores multimedia
- [x] Añadir skeletons accesibles a los embeds de Instagram y YouTube mientras se cargan.
- [x] Ocultar el skeleton tras la carga del reproductor y conservar un estado legible ante errores de terceros.
- [x] Añadir regresiones, validar escritorio y móvil, y publicar la mejora visual.

# Títulos y acceso alternativo de YouTube
- [x] Recuperar y verificar los títulos públicos de todos los videos y Shorts del catálogo incorporado.
- [x] Mostrar el título de cada publicación de YouTube junto a su reproductor y enlace directo.
- [x] Mantener el título y el enlace como alternativa clara si un video está restringido por edad o no se puede incrustar.
- [x] Añadir regresiones, validar escritorio y móvil, y publicar la mejora.

# Integración oficial de Instagram y TikTok
- [x] Revisar la documentación oficial vigente de Instagram y TikTok para listar publicaciones de una cuenta propia.
- [x] Determinar el método compatible de inserción, los permisos y las credenciales estrictamente necesarios.
- [x] Documentar que la sincronización masiva oficial requiere autorización y no implementar APIs por petición del propietario.

# Embeds manuales de Instagram y TikTok
- [x] Preparar tarjetas manuales para enlaces oficiales de Instagram y TikTok con título, botón directo y recuperación ante fallos de embed.
- [x] Incorporar únicamente URLs de publicaciones que el propietario proporcione o que puedan verificarse públicamente.
- [x] Verificar y catalogar los 7 Reels de Instagram y los 6 enlaces de TikTok aportados por el propietario.
- [x] Añadir regresiones, validar la experiencia responsive y publicar la alternativa sin APIs.

# Metadatos y orden cronológico del archivo multimedia
- [x] Verificar títulos descriptivos y fechas públicas de los Reels de Instagram incorporados.
- [x] Verificar o conservar de forma transparente las fechas disponibles de TikTok y YouTube.
- [x] Ordenar cada plataforma por fecha de publicación verificable, sin mezclar catálogos.
- [x] Añadir regresiones, validar escritorio y móvil, y publicar el catálogo cronológico.

# Corrección de control flotante en Reel de Instagram
- [x] Identificar la tarjeta de fapparamoar y aislar el control externo que solapa su contenido.
- [x] Ajustar el marco del Reel sin interceptar ni ocultar controles necesarios del reproductor de Instagram.
- [x] Añadir una regresión, verificar escritorio y móvil, y publicar la corrección.

# Corrección persistente del overlay «Ver más en Instagram»
- [x] Reproducir y medir el nuevo solapamiento visible sobre el metraje de DJXYrRUyP8B.
- [x] Sustituir o reencuadrar de forma aislada la presentación del Reel para que el overlay externo no cubra el contenido clave.
- [x] Añadir regresión, validar en escritorio y móvil, y publicar el ajuste definitivo.

# Miniatura para Reel con acceso directo
- [x] Obtener una miniatura pública verificable de DJXYrRUyP8B y alojarla como activo estático del proyecto.
- [x] Mostrar la miniatura en la tarjeta de acceso directo sin reintroducir el iframe ni el overlay externo.
- [x] Añadir regresión, validar escritorio y móvil, y publicar el ajuste.

# Corrección de actualización de avatar Gravatar
- [x] Auditar la selección, generación de URL, guardado y refresco visual de la foto Gravatar en `/cuenta`.
- [x] Contrastar la implementación con la documentación oficial de Gravatar y aplicar los requisitos faltantes sin exponer datos personales.
- [x] Añadir regresiones, validar la actualización del avatar y publicar la corrección.

# Auditoría de contenido y recursos del sitio principal
- [x] Inventariar los textos y logos visibles de la página principal y distinguir los elementos vigentes de los desactualizados o faltantes.
- [x] Corregir únicamente contenidos y referencias gráficas verificables, preservando la identidad visual y los enlaces existentes.
- [x] Añadir regresiones, validar en escritorio y móvil, y publicar las correcciones.
- [x] Evitar que el titular «sobreviven» se divida dentro de la palabra en la portada.

# Reporte histórico filtrable en /estado
- [x] Inventariar las mejoras, correcciones e incidencias verificables de tareas anteriores para su presentación consolidada.
- [x] Añadir a `/estado` un reporte histórico legible con categorías, estado y alcance vigente, sin afirmar información no comprobada.
- [x] Incorporar filtros accesibles para consultar el reporte por categoría y estado.
- [x] Añadir regresiones, validar en escritorio y móvil, y publicar la ampliación.

# Vinculación DNS de Discord
- [x] Confirmar que no hay una zona DNS controlable para el subdominio administrado por Manus y conservar el registro TXT aportado por el usuario.
- [x] Determinar que no es posible crear el TXT en `ruitzolive-3udqnblu.manus.space` sin modificar registros administrados por Manus.
- [x] Identificar la verificación HTTPS como alternativa compatible con el control del contenido del sitio.

# Evaluación de verificación HTTPS para Discord
- [x] Investigar la disponibilidad de HTTPS como alternativa al TXT y documentar la evidencia técnica consultada sin atribuirla a una fuente oficial no localizada.
- [x] Verificar que el subdominio administrado por Manus puede servir una prueba de dominio compatible desde una ruta controlada por el proyecto.
- [x] Publicar la ruta HTTPS preparada y comunicar el paso de verificación pendiente en Discord.

# Corrección de publicación de verificación HTTPS
- [x] Diagnosticar que la primera comprobación ocurrió antes de que la versión publicada terminara de actualizarse.
- [x] Confirmar que el archivo oculto y la ruta explícita se incluyen en el artefacto publicado sin requerir cambios adicionales.
- [x] Verificar públicamente que `/.well-known/discord` responde con el token exacto y `Content-Type: text/plain`.

# Fuente automática de avatar Discord
- [x] Auditar la identidad Discord vinculada, la URL de avatar disponible y la selección actual de fuentes en `/cuenta`.
- [x] Permitir usar y actualizar de forma segura la foto Discord como avatar principal, con fallback cuando no exista imagen válida.
- [x] Sincronizar el avatar seleccionado con la cabecera, añadir regresiones, validar en escritorio y móvil, y publicar la mejora.
- [x] Consultar la documentación oficial de Discord sobre `avatar_decoration_data` y confirmar qué datos expone el flujo OAuth de usuario.
- [x] Mostrar la decoración del avatar únicamente cuando Discord la entregue de forma verificable; conservar un avatar sin ornamento como fallback.

# Novedad de avatar Discord en /estado
- [x] Añadir una novedad verificable sobre avatar Discord y decoración oficial en `/estado`, con regresión, validación y publicación.

# Verificación de integridad previa a publicación
- [x] Auditar integridad de archivos, dependencias, tipos, pruebas y build antes de futuras publicaciones; documentar el resultado actual.

# Análisis de avisos no bloqueantes
- [x] Inspeccionar el aviso de configuración de pnpm, el recurso estático diferido y el tamaño del bundle; explicar causa, impacto y corrección segura.

# Corrección de origen de foto Discord
- [x] Diagnosticar por qué Discord no aparece como origen disponible en `/cuenta` y completar su disponibilidad, actualización y validación sin inventar una imagen.

# Decoración Discord opcional
- [x] Permitir activar o desactivar bajo el origen Discord una decoración oficial disponible, persistir la preferencia y sincronizarla con la cabecera.

# Bot Discord activo 24/7
- [x] Analizar las capacidades oficiales de Discord.js, definir la arquitectura de operación continua y acordar las funciones y permisos del bot antes de implementarlo.

# Bot Discord listo para despliegue diferido
- [x] Implementar sin conexión un módulo de comandos Discord de bajo privilegio, sus pruebas y una guía para registrar comandos y desplegarlo posteriormente en un proceso persistente.
- [x] Activación del bot Discord diferida por decisión del propietario: requiere una computadora propia o proceso persistente aprobado, secretos y una prueba Gateway antes de conectarlo.

# Evaluación de UptimeRobot
- [x] Contrastar el monitoreo HTTP de UptimeRobot con la necesidad de una conexión Gateway persistente de Discord y documentar una alternativa viable.

# Alertas seguras por webhook de Discord
- [x] Implementar alertas sanitizadas de errores de servidor y cliente hacia Discord, con deduplicación, límites de frecuencia y sin correos, IDs, tokens, URL con parámetros ni trazas detalladas.
- [x] Incorporar una señal visual agregada para errores de renderizado y una guía de monitoreo de disponibilidad externa; validar la entrega mediante un webhook secreto antes de publicar.

# Umbrales de severidad para alertas Discord
- [x] Clasificar alertas como crítica, alta, media o informativa, con reglas explícitas de repetición, prioridad visual y límites de frecuencia seguros.

# Embeds y registro de cambios operativos
- [x] Formatear las alertas Discord como embeds por severidad y registrar cambios operativos verificables del sitio, sin contenido personal, IDs, secretos ni trazas.
- [x] Incluir en cada aviso de actualización un resumen detallado y sanitizado de las mejoras funcionales realizadas, sin rutas internas ni información sensible.
- [x] Separar los embeds de Discord en la categoría Issue para incidencias y Novedad para actualizaciones funcionales del sitio.
- [x] Añadir la categoría Corrección para notificar arreglos aplicados a fallos o regresiones del sitio, con un resumen sanitizado.

# Automatización continua de alertas
- [x] Automatizar sin intervención por chat las alertas Issue, Novedad y Corrección, así como la señal de salud del sitio, usando el mecanismo de ejecución continua compatible con el alojamiento seleccionado.
- [x] Crear un catálogo cerrado y sanitizado de actualizaciones publicables, junto con un registro persistente e idempotente de entregas de Discord.
- [x] Publicar una ruta Heartbeat autenticada para comprobar la salud técnica de forma periódica sin temporizadores residentes.
- [x] Activar la comprobación Heartbeat de producción después de publicar el handler y registrar de forma durable su identificador de tarea.

# Integración del módulo Last.fm Now Playing en /ruitzolistening
- [x] Auditar el ZIP y README recibidos y comparar el bloque marcado con la implementación actual.
- [x] Adaptar el endpoint seguro de Last.fm y el componente visual al stack existente, sin exponer la API key ni cambiar el usuario Ruitzo.
- [x] Reemplazar únicamente el bloque marcado, conservando el enlace de Last.fm y la navegación restante.
- [x] Añadir pruebas de estados playing, idle y error, además de sanitización y cancelación de solicitudes.
- [x] Validar TypeScript, pruebas, build, revisión responsive e integridad antes de publicar.

# Reproducciones recientes en /ruitzolistening (alcance sustituido)
- [x] Cerrar la solicitud anterior de reemplazar el panel; el usuario aclaró que debe conservarse intacto y la implementación correcta quedó registrada en la sección independiente inferior.
- [x] Mantener sanitización, usuario Ruitzo, enlaces seguros, estados de carga/error y actualización automática; requisitos cubiertos por la sección independiente publicada.
- [x] Añadir pruebas de normalización y renderizado de la lista reciente, incluyendo fallback sin historial; cubierto por la implementación publicada.
- [x] Validar responsive, TypeScript, pruebas, build e integridad antes de publicar; validación completada en el checkpoint e521db92.

# Reproducciones recientes debajo del panel existente
- [x] Mantener intacto el panel actual de reproducción o silencio y añadir debajo una sección separada de reproducciones recientes.
- [x] Reutilizar el endpoint seguro de Last.fm y mostrar hasta cinco pistas recientes con portada, título, artista, álbum, fecha y enlace seguro.
- [x] Añadir estados de carga, error y ausencia de historial sin alterar el bloque original.
- [x] Validar pruebas, TypeScript, build, responsive e integridad antes de publicar.

# Corrección de duplicidad entre Now Playing e historial reciente
- [x] Excluir del listado reciente la pista marcada como actualmente en reproducción.
- [x] Deduplicar pistas recientes con una clave estable de reproducción, conservando el registro histórico más reciente ya finalizado.
- [x] Añadir regresiones para pista activa, duplicados consecutivos y repetición legítima posterior.
- [x] Validar responsive, TypeScript, pruebas, build e integridad antes de publicar.

# Transición de canción finalizada al historial
- [x] Añadir una animación suave de entrada cuando una pista finalizada aparece en Reproducciones recientes.
- [x] Respetar la separación entre Now Playing e historial y la preferencia prefers-reduced-motion.
- [x] Añadir una regresión frontend para verificar la clase de transición sin duplicar la pista activa.
- [x] Validar pruebas, TypeScript, build, responsive e integridad antes de publicar.

# Corrección de espaciado entre texto y widget en /ruitzolistening (alcance sustituido)
- [x] Cerrar el alcance general anterior; la corrección aplicada quedó limitada al problema real de escritorio.
- [x] Ajustar anchuras, márgenes y comportamiento responsive sin modificar el contenido del widget; cubierto por el ajuste desktop específico.
- [x] Verificar la composición en móvil y escritorio, incluyendo anchos intermedios; validado con capturas responsive.
- [x] Validar pruebas, TypeScript, build e integridad antes de publicar.

# Ajuste desktop confirmado para texto y widget
- [x] Corregir la superposición en la versión de escritorio mediante separación y distribución de columnas.
- [x] Mantener intactos los estilos y el flujo de la versión móvil.
- [x] Verificar monitores amplios y anchos desktop intermedios antes de publicar.

# Tercera columna de canciones más escuchadas
- [x] Añadir canciones más escuchadas como tercera columna junto a artistas y álbumes.
- [x] Conectar la columna con los filtros existentes de semana, mes y año usando datos reales disponibles de Last.fm.
- [x] Mantener una cuadrícula legible en escritorio y un apilado usable en móvil, con estados de carga y ausencia de datos.
- [x] Añadir regresiones para el nuevo listado y validar TypeScript, pruebas, build e integridad antes de publicar.


# Página Spotify /playlistbyruitzomusic
- [x] Añadir la ruta pública `/playlistbyruitzomusic` con diseño editorial oscuro y responsive.
- [x] Usar exclusivamente el perfil Spotify `dlf3vrcxkqrlue59wqhw3hp4e` como fuente y conservar un enlace directo verificable.
- [x] Mostrar un estado honesto cuando Spotify no entregue el catálogo público sin un token autorizado; no inventar playlists.
- [x] Reservar una sección visual independiente para Playlists colaborativas y explicar su disponibilidad verificable.
- [x] Añadir la página al inventario, navegación y reportes públicos donde corresponda.
- [x] Cubrir la ruta y los estados Spotify con pruebas automatizadas.
- [x] Validar TypeScript, pruebas, build, capturas responsive e integridad Git antes de publicar.
