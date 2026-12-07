# RuitzoLIVE — Plataforma web permanente

Plataforma web de RuitzoLIVE para publicar y organizar entradas de blog, reels, vídeos, música, enlaces de comunidad y contenido social en una experiencia responsive.

El proyecto combina una interfaz editorial con backend propio, autenticación OAuth multi-proveedor, base de datos MySQL/TiDB y herramientas de estado, cuenta y reproducción musical.

## Funciones principales

- Página principal con archivo editorial y publicaciones recientes.
- Blog público alimentado por el feed oficial de Blogger, con compatibilidad Atom.
- Directorio de redes sociales, contadores y embeds de plataformas externas.
- Secciones de media, listening, playlists y publicaciones destacadas.
- Comunidad con comentarios propios, respuestas anidadas, reacciones, emotes y archivos multimedia.
- Cuenta de usuario con inicio de sesión y vinculación de proveedores OAuth.
- Proveedores OAuth compatibles según configuración: Manus, Google, Discord, Twitch, Kick, Spotify y X.
- Perfil con selección de avatar cuando el proveedor ofrece imágenes compatibles.
- Página `/estado` con comprobaciones de disponibilidad de servicios y actualización manual.
- Tema visual responsive con personalización de apariencia.
- Persistencia de visitas, sesiones y vinculaciones mediante Drizzle ORM.
- Headers de seguridad, cookies HttpOnly, PKCE, state OAuth y expiración/revocación de sesiones.
- Componentes de marca oficiales mediante `simple-icons` cuando están disponibles.

El sitio utiliza actualmente el sistema de comentarios propio. Las integraciones externas de Disqus y Remark42 fueron retiradas del runtime y no deben configurarse ni reactivarse como opciones de producción sin una nueva decisión de arquitectura.

## Stack

- React 19
- Vite 7
- TypeScript
- Express 4
- tRPC 11
- Drizzle ORM
- MySQL/TiDB
- Tailwind CSS 4 y Radix UI
- Vitest
- OAuth 2.0/2.1 con PKCE

## Requisitos

- Node.js compatible con el proyecto.
- pnpm 10.
- MySQL o TiDB accesible mediante `DATABASE_URL`.
- Credenciales OAuth únicamente para los proveedores que se quieran activar.
- Variables de infraestructura de Manus/WebDev para almacenamiento y servicios integrados cuando se ejecute fuera de ese entorno.

## Instalación local

```bash
git clone https://github.com/RuitzoLIVE/ruitzolive-permanent.git
cd ruitzolive-permanent
pnpm install
```

Configura las variables de entorno en el entorno de ejecución. No guardes archivos `.env` ni secretos en Git.

Después sincroniza el esquema de la base de datos:

```bash
pnpm db:push
```

Inicia el servidor de desarrollo:

```bash
pnpm dev
```

## Comandos disponibles

| Comando | Uso |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo con recarga automática |
| `pnpm build` | Compilación de frontend y backend para producción |
| `pnpm start` | Ejecutar el backend compilado |
| `pnpm check` | Validar TypeScript sin emitir archivos |
| `pnpm test` | Ejecutar la suite de Vitest |
| `pnpm format` | Formatear el proyecto con Prettier |
| `pnpm db:push` | Generar y aplicar migraciones Drizzle |
| `pnpm discord:build` | Compilar el bot de Discord pendiente |
| `pnpm discord:register` | Registrar los comandos del bot de Discord |

## Variables de entorno

Las variables se leen exclusivamente en el servidor. Los valores reales deben configurarse en el proveedor de despliegue o en el entorno local, nunca en el frontend ni en el repositorio.

### Base e infraestructura

```text
DATABASE_URL
JWT_SECRET
VITE_APP_ID
OAUTH_SERVER_URL
OWNER_OPEN_ID
BUILT_IN_FORGE_API_URL
BUILT_IN_FORGE_API_KEY
LASTFM_API_KEY
```

### OAuth

```text
GOOGLE_OAUTH_CLIENT_ID
GOOGLE_OAUTH_CLIENT_SECRET
DISCORD_OAUTH_CLIENT_ID
DISCORD_OAUTH_CLIENT_SECRET
TWITCH_OAUTH_CLIENT_ID
TWITCH_OAUTH_CLIENT_SECRET
KICK_OAUTH_CLIENT_ID
KICK_OAUTH_CLIENT_SECRET
X_OAUTH_CLIENT_ID
X_OAUTH_CLIENT_SECRET
```

### Spotify

```text
SPOTIFY_CLIENT_ID
SPOTIFY_CLIENT_SECRET
SPOTIFY_REDIRECT_URI
```

Cada proveedor OAuth requiere que su callback registrada coincida exactamente con el dominio y la ruta del despliegue. Consulta `docs/oauth-secrets-setup.md` para conocer el flujo de configuración. No publiques client secrets, tokens, cookies ni credenciales de base de datos.

## Estructura del proyecto

```text
client/
  src/
    components/    Componentes reutilizables, de comunidad y de marca
    contexts/      Contextos globales, incluido el tema
    pages/         Rutas y vistas de la aplicación
    App.tsx        Enrutamiento principal
    index.css      Estilos globales y responsive
server/
  _core/           Express, OAuth, seguridad y servicios base
  db.ts            Acceso a datos
  routers.ts       Procedimientos tRPC
  *.ts             Integraciones y lógica de dominio
shared/             Tipos y constantes compartidas
drizzle/            Esquema y migraciones de base de datos
docs/               Notas técnicas y documentación de integraciones
```

Las notas de auditoría y los informes de checkpoints conservan decisiones históricas; no sustituyen la configuración operativa actual. Para cambios de autenticación, despliegue o base de datos, verifica primero el código activo, `package.json` y el esquema/migraciones de `drizzle/`.

## Seguridad

- Mantén los secretos fuera del control de versiones.
- Usa HTTPS en producción.
- Conserva `JWT_SECRET` estable y privado para permitir la validación de sesiones.
- No reutilices client secrets entre proveedores.
- Registra las callbacks OAuth exactas en cada consola de proveedor.
- Las sesiones locales tienen expiración y pueden revocarse al cerrar sesión o eliminar una cuenta.
- Las pruebas que validan credenciales leen variables de entorno y no contienen valores privados.

## Pruebas y validación

Antes de enviar cambios:

```bash
pnpm check
pnpm test
pnpm build
git diff --check
```

Algunas pruebas dependen de servicios externos y pueden requerir credenciales configuradas o estar limitadas por el proveedor. Los fallos de disponibilidad externa deben distinguirse de los errores de compilación o de la lógica local.

## Estado del proyecto

El repositorio se mantiene como la fuente pública del código de RuitzoLIVE. Las credenciales, bases de datos y configuraciones de despliegue permanecen fuera del repositorio.

## Licencia

Este proyecto declara licencia MIT. Revisa el archivo `package.json` y los avisos de terceros antes de redistribuir partes del proyecto.
