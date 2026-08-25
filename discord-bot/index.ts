import { Client, Events, GatewayIntentBits } from "discord.js";
import { getDiscordCommandReply, isRuitzoDiscordCommand } from "./commands";
import type { DiscordBotConfig } from "./config";
import { getDiscordBotConfig } from "./config";

export function createRuitzoDiscordBot(config: DiscordBotConfig) {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
  });

  client.once(Events.ClientReady, readyClient => {
    console.info(`[discord-bot] Conectado como ${readyClient.user.tag}.`);
  });

  client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand() || !isRuitzoDiscordCommand(interaction.commandName)) {
      return;
    }

    try {
      await interaction.reply(getDiscordCommandReply(interaction.commandName, config.publicUrl));
    } catch (error) {
      console.error("[discord-bot] No se pudo responder al comando.", error);
    }
  });

  return client;
}

async function start() {
  const config = getDiscordBotConfig();
  const client = createRuitzoDiscordBot(config);
  await client.login(config.token);
}

void start().catch(error => {
  console.error("[discord-bot] Inicio cancelado.", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
