import { REST, Routes } from "discord.js";
import { discordCommandDefinitions } from "./commands";
import { getDiscordBotConfig } from "./config";

async function registerCommands() {
  const config = getDiscordBotConfig();
  const rest = new REST({ version: "10" }).setToken(config.token);
  const route = config.guildId
    ? Routes.applicationGuildCommands(config.applicationId, config.guildId)
    : Routes.applicationCommands(config.applicationId);

  await rest.put(route, { body: discordCommandDefinitions });
  console.info(
    `[discord-bot] ${discordCommandDefinitions.length} comandos registrados ${
      config.guildId ? "en el servidor de prueba" : "globalmente"
    }.`,
  );
}

void registerCommands().catch(error => {
  console.error("[discord-bot] No se pudieron registrar los comandos.", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
