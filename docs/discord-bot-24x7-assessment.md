# Evaluación inicial: bot Discord activo 24/7

Fecha de consulta: 2026-08-25.

## Hallazgos confirmados

- `discord.js` es una biblioteca de Node.js para interactuar con la API de Discord. La documentación consultada indica que la versión actual requiere Node.js 24.17.0 o posterior y muestra un cliente con `GatewayIntentBits.Guilds`, comandos de barra y `client.login(TOKEN)`.
- El Gateway de Discord mantiene conexiones WebSocket persistentes. La aplicación debe atender el ciclo de conexión, heartbeats, reconexión y reanudación; `discord.js` abstrae gran parte de este manejo.
- Los Gateway Intents limitan los eventos que Discord entrega al bot. Los intents privilegiados, como el acceso al contenido de mensajes, requieren activación explícita y pueden requerir aprobación para aplicaciones verificadas.
- Los comandos de aplicación permiten usar comandos de barra, contexto de usuario y contexto de mensaje. Para una primera versión, los comandos de barra permiten evitar el acceso al contenido de mensajes y aplicar el principio de mínimo privilegio.
- El token del bot es una credencial sensible. Debe mantenerse solo como secreto del servidor, sin versionarse ni exponerlo al navegador.

## Implicación de alojamiento

Un bot basado en Gateway necesita un proceso que se mantenga conectado. La instancia actual de sitio en modo autoscalable no es apta para conservar esa conexión. Una instancia gestionada de proceso continuo sí puede alojar un bot liviano dentro de 1 vCPU y 512 MB, con un coste de cómputo de hasta USD 37.50/mes a utilización plena continua, menos USD 10 de crédito mensual; el cobro es por uso. La alternativa sin coste de alojamiento es ejecutarlo en una computadora del propietario que permanezca encendida.

## Fuentes

1. https://discord.js.org/docs/packages/discord.js/main
2. https://docs.discord.com/developers/events/gateway
3. https://docs.discord.com/developers/interactions/application-commands
4. https://docs.discord.com/developers/quick-start/getting-started
