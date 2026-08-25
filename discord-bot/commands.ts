import type { RESTPostAPIChatInputApplicationCommandsJSONBody } from "discord.js";

export const discordCommandDefinitions = [
  {
    name: "ayuda",
    description: "Muestra los enlaces y comandos de RuitzoLIVE.",
  },
  {
    name: "estado",
    description: "Consulta el estado actual de RuitzoLIVE.",
  },
  {
    name: "redes",
    description: "Abre las redes y enlaces de RuitzoLIVE.",
  },
  {
    name: "escuchar",
    description: "Consulta lo que Ruitzo escucha ahora mismo.",
  },
] as const satisfies readonly RESTPostAPIChatInputApplicationCommandsJSONBody[];

export type DiscordCommandName = (typeof discordCommandDefinitions)[number]["name"];

function link(url: string, path: string) {
  return `${url}${path}`;
}

export function isRuitzoDiscordCommand(commandName: string): commandName is DiscordCommandName {
  return discordCommandDefinitions.some(command => command.name === commandName);
}

export function getDiscordCommandReply(commandName: DiscordCommandName, publicUrl: string): string {
  switch (commandName) {
    case "estado":
      return `Estado de RuitzoLIVE: ${link(publicUrl, "/estado")}`;
    case "redes":
      return `Redes y enlaces de RuitzoLIVE: ${link(publicUrl, "/redes")}`;
    case "escuchar":
      return `Lo que Ruitzo escucha ahora mismo: ${link(publicUrl, "/ruitzolistening")}`;
    case "ayuda":
      return [
        "Comandos disponibles:",
        "`/estado` — Estado del sitio.",
        "`/redes` — Redes y enlaces.",
        "`/escuchar` — Música reciente.",
        `Sitio oficial: ${publicUrl}`,
      ].join("\n");
  }
}
