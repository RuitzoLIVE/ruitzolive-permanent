# Auditoría visual de RuitzoLIVE

**Fecha:** 6 de diciembre de 2026  
**Proyecto:** `ruitzolive-permanent`  
**Checkpoint revisado:** `ecd83854`  
**Alcance:** escritorio y móvil; rutas `/`, `/blog`, `/media`, `/comunidad`, `/redes`, `/estado`, `/ruitzolistening` y `/cuenta`.

## Resumen ejecutivo

La identidad editorial oscura, el contraste papel/lima y la jerarquía general son consistentes. En las comprobaciones ejecutadas no se detectó desbordamiento horizontal ni imágenes rotas en la portada, `/media` o `/redes`. Los embeds de Instagram, TikTok y YouTube sí generan iframes válidos; los textos de carga desaparecen después de que el proveedor monta el iframe, por lo que no deben tratarse como un fallo permanente.

Las oportunidades principales son de densidad, comunicación de estados externos, tamaño de algunos controles en móvil y robustez del flujo de sesión. No se aplicaron cambios visuales durante esta auditoría.

## Hallazgos priorizados

### P1 — Revisar el flujo de `/cuenta` y el ruido de autenticación

**Evidencia:** navegar a `/cuenta` sin sesión redirige correctamente a `/login`, por la opción `redirectOnUnauthenticated: true` de `client/src/pages/Account.tsx`. La captura anterior falló porque la ruta protegida no llega a renderizar el perfil sin una sesión válida. Los logs muestran repetidamente `JWTClaimValidationFailed: missing required "iss" claim` y algunos casos de `Missing session cookie`.

**Impacto:** no es un defecto visual para visitantes, pero dificulta auditar el estado autenticado y puede hacer que el usuario perciba un fallo si una sesión caducada rebota al login sin explicación. También genera ruido operativo.

**Recomendación:** mantener la protección, pero añadir un estado explícito y amigable para sesión ausente/caducada, conservar el destino `/cuenta` después de iniciar sesión y diferenciar en logs una sesión anónima esperada de un JWT inválido. Validar después con una sesión real; no modificar la política de acceso solo para facilitar capturas.

**Archivos implicados:** `client/src/pages/Account.tsx`, `client/src/_core/hooks/useAuth.ts`, `server/_core/context.ts`, `server/_core/sdk.ts`.

### P2 — Reducir densidad y mejorar la orientación en páginas largas

**Evidencia:** `/media` alcanza aproximadamente 8.6k px de altura y `/estado` aproximadamente 8.8k px en escritorio. Ambas rutas concentran muchos bloques consecutivos. `/estado` incluye disponibilidad, mapa del sitio, novedades, incidencias, resuelto y más contenido histórico.

**Impacto:** aumenta el desplazamiento, dificulta localizar una sección concreta y puede hacer que el usuario interprete una página vacía o lenta mientras espera llegar al contenido relevante.

**Recomendación:** añadir navegación interna compacta por secciones, resumir el bloque inicial de `/estado`, agrupar novedades antiguas en un `<details>` o paginación ligera y considerar una vista por plataforma/filtrado en `/media`. Mantener el contenido público, pero reducir la carga visual inicial.

**Archivos implicados:** `client/src/pages/Media.tsx`, `client/src/pages/Status.tsx`, `client/src/index.css`.

### P2 — Comunicar mejor la dependencia de proveedores externos

**Evidencia:** `/media` monta iframes reales de Instagram, TikTok y YouTube. `/redes` monta seis iframes de Livecounts. Los embeds son correctos en el DOM, pero su disponibilidad y tiempos dependen de terceros; en capturas tempranas aparecen como “Cargando reproductor” o “Loading”.

**Impacto:** el usuario puede confundir una espera normal, un bloqueo del proveedor o una caída externa con un error del sitio. En `/estado`, el bloque superior puede mostrar una alerta cuando una comprobación externa no responde.

**Recomendación:** añadir un timeout visible y específico por proveedor: “El contenido externo tarda en responder” con enlace directo. Tras el timeout, conservar el enlace original y no dejar un skeleton indefinido. En `/redes`, mostrar “Dato externo no disponible” en lugar de cero o una tarjeta aparentemente vacía.

**Archivos implicados:** `client/src/pages/Media.tsx`, `client/src/pages/Redes.tsx`, `client/src/pages/Status.tsx`.

### P2 — Ajustar controles de navegación para toque móvil

**Evidencia:** en escritorio varios enlaces de navegación tienen alturas de 42 px, pero anchos inferiores a 44 px (`Blog`, `Media`, `Redes`, `Estado` y similares). En `/estado`, algunos enlaces de cabecera se reducen visualmente a unos 21 px de alto en el viewport de auditoría, aunque existe un botón de retorno más amplio.

**Impacto:** objetivos estrechos y textos comprimidos pueden provocar toques erróneos y dificultar el uso con una mano.

**Recomendación:** asegurar un área interactiva mínima de 44×44 px sin depender solo del texto; usar `padding-inline` y permitir que el menú se convierta en una fila desplazable o menú compacto en anchos pequeños. Verificar foco visible y separación entre objetivos contiguos.

**Archivos implicados:** `client/src/index.css`, componentes de cabecera compartidos y `client/src/App.tsx`.

### P3 — Mejorar la lectura de estados de comprobación en `/estado`

**Evidencia:** durante la comprobación inicial el bloque muestra “Comprobando servicios…” y el hero puede mostrar “Hay un problema” cuando una señal externa no responde. La página explica parte del comportamiento, pero el resumen inicial no separa claramente “sitio funcionando” de “proveedor externo no comprobable”.

**Impacto:** el estado global puede parecer más grave de lo que es, especialmente en móvil, donde la tarjeta de estado ocupa una parte importante del primer viewport.

**Recomendación:** usar estados diferenciados: “Sitio operativo”, “Algunos servicios externos no responden” y “Incidencia del sitio”. Mostrar la hora de la última comprobación y el alcance en una frase corta; reservar el detalle técnico para debajo.

**Archivos implicados:** `client/src/pages/Status.tsx`, `client/src/index.css`, `server/providerHealth.ts`.

### P3 — Afinar jerarquía en hero de `/media` y páginas de directorio

**Evidencia:** la dirección artística es fuerte, pero los titulares grandes como “ARCHIVO MULTIMEDIA” y “MIS REDES SOCIALES” ocupan gran parte del primer viewport y pueden quedar visualmente recortados o comprimidos en anchos intermedios por su composición tipográfica.

**Impacto:** el estilo se conserva, pero el mensaje principal puede perder legibilidad en tablets y ventanas estrechas.

**Recomendación:** probar breakpoints intermedios de 768 px y 1024 px; limitar el tamaño fluido del titular, ajustar `max-width` y reservar espacio para el texto descriptivo y el CTA. No reducir el impacto visual en escritorio grande.

**Archivos implicados:** `client/src/pages/Media.tsx`, `client/src/pages/Redes.tsx`, `client/src/index.css`.

### P3 — Revisar consistencia de estados vacíos en `/ruitzolistening`, `/blog` y `/redes`

**Evidencia:** las rutas dependen de contenido externo o consultas asíncronas y pueden reservar mucho espacio para carga. La auditoría previa observó tarjetas y widgets vacíos durante la espera.

**Impacto:** un estado de carga visualmente grande se puede percibir como contenido roto, especialmente en conexiones móviles lentas.

**Recomendación:** usar skeletons de altura cercana al contenido final, mensajes de espera cortos y estados vacíos con una acción clara. Evitar que el layout salte al terminar la consulta.

**Archivos implicados:** `client/src/pages/Listening.tsx`, `client/src/pages/Blog.tsx`, `client/src/pages/Redes.tsx`, `client/src/index.css`.

## Comprobaciones realizadas

- Portada en escritorio: sin overflow horizontal (`scrollWidth` igual al viewport), sin imágenes rotas y jerarquía H1/H2/H3 válida.
- `/media`: iframes válidos de Instagram, TikTok y YouTube; sin imágenes rotas; sin overflow horizontal; los fallbacks de carga no permanecen en el DOM cuando el iframe termina de montar.
- `/redes`: seis iframes válidos de Livecounts; sin imágenes rotas; sin overflow horizontal.
- `/estado`: botón “Actualizar ahora” presente; filtros visibles; sin overflow horizontal; la página sigue siendo muy extensa.
- `/cuenta`: la redirección anónima a `/login` es intencional; queda pendiente validar la vista con una sesión real.
- No se alteraron archivos de la aplicación ni estilos como parte de esta auditoría.

## Plan recomendado

1. Validar una sesión autenticada real y resolver la diferenciación entre sesión ausente, expirada y JWT inválido.
2. Diseñar un tratamiento común de timeout/fallback para embeds y métricas externas.
3. Ajustar navegación táctil y breakpoints intermedios.
4. Reducir la densidad inicial de `/media` y `/estado` mediante navegación por secciones y resúmenes progresivos.
5. Ejecutar de nuevo pruebas visuales en 375, 768, 1280 y 1920 px, además de `pnpm check`, `pnpm test`, `pnpm build` y `git diff --check`.
