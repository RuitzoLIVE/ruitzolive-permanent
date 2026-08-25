const DEFAULT_PUBLIC_URL = "https://ruitzolive-3udqnblu.manus.space";

export type DiscordBotConfig = {
  applicationId: string;
  guildId?: string;
  publicUrl: string;
  token: string;
};

function requiredSecret(env: NodeJS.ProcessEnv, key: string): string {
  const value = env[key]?.trim();

  if (!value) {
    throw new Error(`Falta la variable de entorno obligatoria ${key}.`);
  }

  return value;
}

export function normalizePublicUrl(value = DEFAULT_PUBLIC_URL): string {
  const url = new URL(value.trim() || DEFAULT_PUBLIC_URL);

  if (url.protocol !== "https:") {
    throw new Error("DISCORD_BOT_PUBLIC_URL debe usar HTTPS.");
  }

  return url.origin;
}

export function getDiscordBotConfig(env: NodeJS.ProcessEnv = process.env): DiscordBotConfig {
  return {
    applicationId: requiredSecret(env, "DISCORD_BOT_APPLICATION_ID"),
    guildId: env.DISCORD_BOT_GUILD_ID?.trim() || undefined,
    publicUrl: normalizePublicUrl(env.DISCORD_BOT_PUBLIC_URL),
    token: requiredSecret(env, "DISCORD_BOT_TOKEN"),
  };
}
