# Bot de Discord de RuitzoLIVE

Este directorio contiene un bot **preparado para desplegar posteriormente**. No se importa desde el servidor web ni se conecta mientras no se ejecute explícitamente `pnpm discord:bot` con sus secretos configurados.

## Alcance inicial

| Comando | Respuesta |
|---|---|
| `/ayuda` | Resume los comandos y enlaza al sitio oficial. |
| `/estado` | Enlace a `/estado`. |
| `/redes` | Enlace a `/redes`. |
| `/escuchar` | Enlace a `/ruitzolistening`. |

El cliente solicita únicamente `GatewayIntentBits.Guilds`. No lee mensajes, miembros, presencias ni contenido de mensajes; por lo tanto, no necesita intents privilegiados para este alcance.

## Configuración futura

Cuando haya un entorno de proceso persistente, define de forma segura estas variables **solo en el servidor**:

| Variable | Propósito |
|---|---|
| `DISCORD_BOT_TOKEN` | Token del usuario bot. Nunca debe copiarse al cliente, al repositorio o a capturas. |
| `DISCORD_BOT_APPLICATION_ID` | ID de la aplicación de Discord que posee el bot. |
| `DISCORD_BOT_GUILD_ID` | Opcional. Registra comandos solo en un servidor de prueba antes de hacerlos globales. |
| `DISCORD_BOT_PUBLIC_URL` | Opcional. URL HTTPS del sitio; por defecto usa el dominio publicado de RuitzoLIVE. |

En el portal de Discord, habilita una instalación de servidor con los scopes `bot` y `applications.commands`. Otorga únicamente permisos necesarios en cada canal. Para el alcance actual, no habilites intents privilegiados.

## Operación futura

1. Configura las variables como secretos del entorno.
2. Ejecuta `pnpm discord:register` para registrar los comandos. Usa `DISCORD_BOT_GUILD_ID` primero para probarlos en un solo servidor.
3. Ejecuta `pnpm discord:bot` desde una instancia persistente. Este proceso mantiene la conexión Gateway, por lo que no es compatible con un hosting que se suspenda automáticamente.

> `pnpm build` solo compila el módulo a `dist/discord-bot`; no inicia el bot ni usa el token.

## Referencias

1. [Discord.js — cliente, intents y comandos](https://discord.js.org/docs/packages/discord.js/main)
2. [Discord — Gateway](https://docs.discord.com/developers/events/gateway)
3. [Discord — Application Commands](https://docs.discord.com/developers/interactions/application-commands)
