# Evaluación de UptimeRobot para un bot Discord Gateway

Fecha de consulta: 25 de agosto de 2026.

## Hallazgo

UptimeRobot es un servicio de **monitoreo**, no de ejecución de procesos. Su página oficial describe monitores HTTP(S), Ping, puertos, keywords, cron/heartbeats y DNS, que comprueban la disponibilidad de un destino y emiten alertas.

El plan gratuito consulta objetivos HTTP(S) cada cinco minutos. Un monitor puede despertar una ruta web mediante peticiones periódicas, pero no inicia ni conserva un proceso separado ni una conexión WebSocket saliente.

## Implicación para RuitzoLIVE

El bot preparado con Discord.js necesita un proceso Node persistente que ejecute `client.login()` y mantenga la conexión saliente al Gateway de Discord. UptimeRobot puede vigilar un endpoint de salud de ese proceso una vez que exista, pero no puede sustituir el proceso ni garantizar que siga conectado 24/7 en hosting autoscalable.

La integración de notificaciones Discord de UptimeRobot es para enviar alertas a Discord; no implementa un bot de comandos propio.

## Alternativas

1. Computadora del propietario encendida y conectada: no añade alojamiento de pago, pero su disponibilidad depende del equipo y de la red.
2. Instancia de proceso persistente: permite conexión Gateway gestionada, con coste de uso.
3. Hosting autoscalable del sitio: apropiado para la web y endpoints HTTP, pero no para garantizar un cliente Gateway 24/7.

## Fuentes

- <https://uptimerobot.com/> (tipos de monitor, intervalos y alertas; consulta el 25 de agosto de 2026).
- <https://docs.discord.com/developers/events/gateway> (conexión persistente del cliente con el Gateway de Discord).
