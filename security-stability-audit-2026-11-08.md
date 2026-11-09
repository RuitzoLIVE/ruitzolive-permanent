# Auditoría de vulnerabilidad e inestabilidad — RuitzoLIVE

**Fecha:** 8 de noviembre de 2026  
**Proyecto:** `ruitzolive-permanent`  
**Alcance:** servidor Express/tRPC, autenticación OAuth, persistencia, almacenamiento, observabilidad, dependencias, rutas públicas y revisión visual de escritorio/móvil.

## Resumen ejecutivo

El proyecto compila y la suite actual pasa, pero no debe considerarse todavía endurecido para exposición pública sin correcciones adicionales. Se detectaron **3 riesgos prioritarios de seguridad**: tokens de sesión JWT con vigencia de un año sin revocación real, posibilidad de recrear una cuenta eliminada usando un token antiguo, y ausencia de protección HTTP/CSRF de defensa en profundidad. También hay **riesgos de disponibilidad** por límites de cuerpo de 50 MB y endpoints públicos sin rate limiting, además de un sistema de estado que puede reportar componentes como operativos sin comprobar que el proveedor esté realmente disponible.

No se encontró un secreto OAuth o webhook literal en los archivos revisados. Los archivos de pruebas usan variables de entorno. La documentación contiene nombres de variables y URLs de callback, pero no credenciales.

## Evidencia de validación

- `pnpm check`: correcto.
- `pnpm test`: **185 pruebas aprobadas, 1 omitida, 42 archivos**.
- `pnpm build`: correcto.
- `git diff --check`: correcto.
- `git fsck --no-progress --full`: correcto.
- Revisión visual: rutas `/`, `/media`, `/redes`, `/cuenta` y `/estado` en escritorio de 1280×900 y móvil de 390×844.
- Respuestas HTTP locales: `/api/health`, portada, `/media`, `/api/trpc/auth.me` y proxy de almacenamiento respondieron.

Estas pruebas demuestran integridad funcional en el estado actual; no sustituyen un pentest ni una prueba de carga.

## Hallazgos críticos y altos

### A1 — Un token JWT antiguo puede sobrevivir al cierre de sesión y a la eliminación de cuenta

**Severidad:** crítica/alta.  
**Ubicación:** `server/_core/sdk.ts`, `verifySession`, `authenticateRequest`; `server/routers.ts`, `auth.logout` y `auth.deleteAccount`.

La sesión se firma con HS256 y una vigencia por defecto de un año. El cierre de sesión solo borra la cookie; no existe una lista de sesiones revocadas, `sessionVersion`, `jti` revocado ni rotación. Además, si el usuario no aparece en la base de datos, `authenticateRequest` usa el mismo JWT para volver a consultar Manus y ejecuta `upsertUser`. En consecuencia, un token viejo conservado fuera del navegador puede:

1. seguir siendo aceptado hasta su expiración;
2. volver a crear una cuenta que el usuario había eliminado;
3. reactivar el acceso de un dispositivo que el usuario intentó cerrar.

**Corrección recomendada:** introducir sesiones persistidas o, como mínimo, `sessionVersion`/revocation epoch en la tabla de usuario, comprobarla en cada request y revocarla en logout, eliminación y cambio sensible. Después de eliminar una cuenta, rechazar explícitamente cualquier `openId` revocado y no ejecutar el auto-`upsert` si el token corresponde a un usuario previamente eliminado. Reducir la vigencia del JWT y mantener refresh controlado.

### A2 — Falta de headers HTTP defensivas

**Severidad:** alta.  
**Evidencia:** las respuestas locales incluyen `X-Powered-By: Express` y no muestran `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` ni una política de framing.

La ausencia de CSP aumenta el impacto de una inyección de script o de un recurso comprometido. La ausencia de `nosniff` y una política de referrer deja más superficie para interpretación MIME y filtración de URLs. El sitio usa iframes sociales, por lo que la política debe diseñarse con una allowlist explícita, no copiar una CSP genérica.

**Corrección recomendada:** añadir headers en producción mediante Helmet o middleware equivalente; eliminar `X-Powered-By`; definir CSP con los dominios realmente usados por YouTube, Instagram, TikTok, Livecounts, Spotify, Gravatar, Discord CDN y Manus storage; añadir `frame-ancestors`, `base-uri`, `object-src 'none'`, `form-action` y `upgrade-insecure-requests` cuando no rompan los embeds. Activar HSTS solo en el dominio HTTPS definitivo y después de verificar subdominios.

### A3 — El estado de autenticación y servicios puede ser falsamente positivo

**Severidad:** alta para observabilidad.  
**Ubicación:** `server/routers.ts`, `site.status`.

`authentication` solo comprueba que existan Client ID y Secret de Google, Discord y Twitch; no prueba token endpoint, callback ni identidad. `application` se marca siempre `operational`; `storage` se marca siempre `operational`; no hay comprobación real de CDN/storage, Last.fm, Spotify ni de entrega de Discord. Esto puede mostrar “Todos los sistemas operativos” mientras un proveedor o una ruta fundamental está caída.

**Corrección recomendada:** separar `configured`, `reachable` y `authenticated`; hacer checks ligeros con timeouts y caché, nunca pedir ni exponer cuentas de usuarios. `/api/health` debe ser liveness y otro endpoint autenticado o interno debe ser readiness/dependencies. Reportar degraded cuando el último check real expire.

## Riesgos de disponibilidad y abuso

### B1 — Límite global de body parser de 50 MB

**Severidad:** alta para disponibilidad.  
**Ubicación:** `server/_core/index.ts`.

`express.json` y `express.urlencoded` aceptan hasta `50mb` globalmente aunque las únicas cargas visibles son perfiles de imagen con límite posterior de 2 MB. Esto permite consumir memoria y CPU antes de que la validación de tRPC rechace la petición. `urlencoded({ extended: true })` amplía además la superficie de parsing de `qs`.

**Corrección recomendada:** bajar el límite global a un valor pequeño, por ejemplo 256 KB o 1 MB; montar un límite específico solo en el endpoint que recibe imágenes; usar `extended: false` donde no se necesite estructura anidada; limitar profundidad/parámetros de `qs` y rechazar métodos/content-types no utilizados.

### B2 — Endpoints públicos sin rate limiting distribuido

**Severidad:** alta para disponibilidad.  
**Ubicaciones:** `monitoring.reportClientIssue`, `site.registerVisit`, consultas públicas y proxy de storage.

El reporte de errores es público y puede provocar trabajo de red hacia Discord. La deduplicación del cliente es por pestaña y la del servidor vive en memoria del proceso; se reinicia al desplegar y no coordina múltiples instancias. `registerVisit` hace escritura/consulta de base de datos y el visitante puede borrar la cookie. El proxy de almacenamiento acepta cualquier clave y genera una consulta al backend por cada petición.

**Corrección recomendada:** rate limit por IP/route y, para alertas, un buffer asíncrono con límite global y cola; rate limit de visitas con ventana en servidor; cachear respuestas de assets conocidos; aplicar límites también en gateway/CDN. No confiar únicamente en cookies del cliente.

### B3 — El manejador de `uncaughtException` mantiene vivo el proceso

**Severidad:** alta para estabilidad.

El proceso captura `uncaughtException`, envía una alerta y continúa. Después de una excepción no controlada el estado del proceso puede ser inconsistente y producir corrupción silenciosa o respuestas incorrectas.

**Corrección recomendada:** registrar una alerta sanitizada, detener la aceptación de nuevas solicitudes, cerrar conexiones de forma breve y salir con código distinto de cero para que la plataforma reinicie. Mantener `unhandledRejection` con política explícita y health/readiness coherentes.

## Riesgos de autenticación y OAuth

### C1 — La cookie de sesión usa `SameSite=None`

**Severidad:** media/alta según el despliegue.  
**Ubicación:** `server/_core/cookies.ts`.

La cookie principal usa `SameSite=None` para todos los contextos. En producción HTTPS esto permite que se adjunte en solicitudes cross-site. No se observó un middleware CSRF. Aunque tRPC y el tipo de contenido reducen algunos ataques simples, no debe dependerse solo de CORS implícito del navegador.

**Corrección recomendada:** usar `SameSite=Lax` si el flujo lo permite, y añadir token CSRF/origin check para mutaciones autenticadas si se conserva `None`. Permitir únicamente `Origin`/`Host` canónicos y auditar logout, perfil, unlink y delete.

### C2 — Las callbacks construyen redirect URI a partir de headers reenviados

**Severidad:** media/alta según el reverse proxy.  
**Ubicaciones:** Google, Discord, Twitch, Spotify y X OAuth.

Las funciones `callbackUrl`/equivalentes usan `x-forwarded-host` y `x-forwarded-proto`. Si el proxy no elimina headers enviados por el cliente, puede existir host-header poisoning o redirect URI inesperado, además de fallos de cookie segura.

**Corrección recomendada:** configurar `trust proxy` de forma explícita y limitada; usar una allowlist de hosts públicos; preferir una `PUBLIC_ORIGIN` fija para producción y aceptar el preview solo mediante configuración controlada. Rechazar host/protocolo no permitidos antes de iniciar OAuth.

### C3 — El JWT no valida que `appId` corresponda al proyecto actual

**Severidad:** media.

`verifySession` exige que `appId` sea una cadena no vacía, pero no compara su valor con `ENV.appId`. La firma sigue siendo necesaria, pero validar el issuer/appId evita aceptar tokens firmados con el mismo secreto en una configuración compartida o mal rotada.

**Corrección recomendada:** comprobar `payload.appId === ENV.appId`, añadir `iss` y `aud`, y rotar secretos con versionado.

### C4 — No hay fail-fast para secretos esenciales

**Severidad:** media.

`ENV` convierte variables ausentes en cadenas vacías y el servidor intenta arrancar. Esto produce degradaciones tardías y puede dejar una aplicación publicada con autenticación o almacenamiento incompleto.

**Corrección recomendada:** validar variables requeridas al iniciar producción; distinguir configuración obligatoria de proveedores opcionales; no iniciar si faltan `JWT_SECRET`, `DATABASE_URL`, `VITE_APP_ID`, OAuth server y forge credentials esenciales.

## Observabilidad y consistencia funcional

### D1 — El inventario de rutas de `/estado` está incompleto

`client/src/pages/App.tsx` ya contiene `/acercaderuitzo`, pero `publicPages` y `SAFE_PATHS` no la incluyen. La ruta funciona visualmente, pero el monitor no la comprueba y los eventos de cliente de esa página se sanitizan a `/otra`. También están fuera del inventario las rutas legales, aunque sí existen.

**Corrección recomendada:** derivar el inventario público desde una fuente única compartida o añadir una prueba que compare rutas públicas declaradas, rutas monitorizadas y `SAFE_PATHS`.

### D2 — Mensajes de consola esperables de autenticación

La navegación pública genera repetidamente `[Auth] Missing session cookie` porque `/auth.me` se consulta sin sesión. No es una vulnerabilidad, pero ensucia logs y dificulta distinguir incidentes reales.

**Corrección recomendada:** bajar este caso a debug o no registrarlo como warning; conservar warning para tokens inválidos, firmas fallidas y sincronización fallida.

### D3 — El warning de pnpm indica configuración ignorada

`pnpm audit` informa que el campo `pnpm` de `package.json` ya no se lee y que `patchedDependencies`/`overrides` fueron ignorados. Si se esperaba que esos overrides corrigieran paquetes, actualmente no están aplicándose.

**Corrección recomendada:** mover la configuración a `pnpm-workspace.yaml` según la versión soportada, regenerar lockfile y verificar con `pnpm why`/`pnpm audit` que las versiones efectivas son las corregidas.

## Dependencias

`pnpm audit` reportó **5 críticas, 68 altas, 103 moderadas y 18 bajas** sobre 881 dependencias enumeradas. El resultado está inflado por el formato del proyecto y mezcla toolchain con runtime, pero no debe ignorarse. Se observaron rutas afectadas por:

- `tar` 7.5.1 bajo `@tailwindcss/oxide`;
- `pnpm` 10.18.1, con varios avisos de instalación/path traversal;
- `vite` 7.1.9 y `rollup` 4.52.4;
- `esbuild` 0.18.20/0.21.5;
- `express` 4.21.2 → `qs` 6.13.0;
- `streamdown` → `mdast-util-to-hast` 13.2.0;
- `lodash`/`lodash-es` y `uuid` en ramas transitivas.

El build actual es correcto, pero el pipeline debe actualizar el toolchain y separar dependencias de producción de desarrollo. Especial atención merece `express/qs` porque sí pertenece a la ruta del servidor y no solo al build.

## Revisión visual responsive

### Confirmado como correcto en la captura

- La portada mantiene jerarquía editorial y controles accesibles en escritorio y móvil.
- `/media`, `/redes`, `/cuenta` y `/estado` renderizan sin error visible en ambas dimensiones probadas.
- El botón móvil «Inicio» aparece en subpáginas.
- No se observó un desbordamiento horizontal global en la medición del documento cargado.

### Mejora visual pendiente

En la captura móvil de la portada, el encabezado de la sección inferior «Media» aparece parcialmente desplazado hacia el borde izquierdo en el límite de la captura. No impide la carga, pero conviene revisar el margen/transform de esa sección en 390 px y 320 px para asegurar que el texto no quede cortado en dispositivos pequeños.

## Plan priorizado

### Inmediato antes de considerar el sitio endurecido

1. Diseñar revocación de sesiones y corregir la recreación de cuentas eliminadas.
2. Añadir headers de seguridad y una CSP compatible con los embeds reales.
3. Reducir body parser y añadir rate limiting en visitas, monitoring, OAuth start/callback y storage.
4. Validar host/origin canónico para todas las callbacks OAuth.
5. Corregir `uncaughtException` para salir de forma segura y dejar que el runtime reinicie.

### Siguiente ciclo

6. Separar liveness/readiness y hacer checks reales con caché para auth, storage, Last.fm, Spotify y Discord.
7. Unificar inventario de rutas; añadir `/acercaderuitzo` a monitorización y sanitización.
8. Mover overrides de pnpm a configuración vigente, actualizar lockfile y atender primero runtime `express/qs`.
9. Validar `appId`, issuer y audiencia del JWT; añadir fail-fast de configuración.
10. Revisar el margen móvil de la sección Media de la portada en 390 px y 320 px.

## Conclusión

**Estado actual: funcional, pero con endurecimiento pendiente.** No hay evidencia de que el código esté roto en la suite o en el build, y las rutas principales renderizan. Sin embargo, los problemas de ciclo de vida de sesiones/cuentas, headers, límites y checks falsamente positivos son suficientemente importantes para no marcar la auditoría como “solucionada”.


## Seguimiento — 9 de noviembre de 2026

### Correcciones aplicadas

- **A1 resuelto parcialmente y endurecido:** los JWT locales ahora tienen una vigencia máxima de 8 horas, `jti`, `iat`, `iss` y `aud`; cada sesión se registra en `auth_sessions`, se valida contra la base de datos en cada request y se puede revocar individualmente en logout. La eliminación de una cuenta revoca todas sus sesiones antes de borrar el perfil.
- **A2 corregido:** se añadieron `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, CSP y HSTS en producción. La CSP permite únicamente los proveedores de embeds conocidos por RuitzoLIVE.
- **B1 mitigado:** el parser JSON bajó de 50 MB a 4 MB y el parser URL-encoded a 256 KB.
- Se añadieron regresiones de autenticación: **187 pruebas pasan y 1 permanece omitida**.
- El build de producción, `git diff --check`, `git fsck` y una prueba smoke del servidor compilado pasaron correctamente.

### Pendientes que no se modificaron en esta intervención

Continúan pendientes el rate limiting distribuido, los checks reales de dependencias en `/estado`, la salida controlada tras `uncaughtException`, la allowlist de host/origin para callbacks OAuth, la validación fail-fast de configuración, la actualización de dependencias vulnerables y la revisión fina del margen móvil de la sección Media.
