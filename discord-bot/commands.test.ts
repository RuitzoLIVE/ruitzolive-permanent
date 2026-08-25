import { describe, expect, it } from "vitest";
import {
  discordCommandDefinitions,
  getDiscordCommandReply,
  isRuitzoDiscordCommand,
} from "./commands";
import { getDiscordBotConfig, normalizePublicUrl } from "./config";

describe("módulo de comandos Discord", () => {
  const publicUrl = "https://ruitzolive-3udqnblu.manus.space";

  it("define solo comandos de bajo privilegio", () => {
    expect(discordCommandDefinitions.map(command => command.name)).toEqual([
      "ayuda",
      "estado",
      "redes",
      "escuchar",
    ]);
    expect(isRuitzoDiscordCommand("estado")).toBe(true);
    expect(isRuitzoDiscordCommand("borrar")).toBe(false);
  });

  it("construye respuestas que apuntan a rutas públicas del sitio", () => {
    expect(getDiscordCommandReply("estado", publicUrl)).toContain(`${publicUrl}/estado`);
    expect(getDiscordCommandReply("redes", publicUrl)).toContain(`${publicUrl}/redes`);
    expect(getDiscordCommandReply("escuchar", publicUrl)).toContain(`${publicUrl}/ruitzolistening`);
  });
});

describe("configuración del bot Discord", () => {
  it("normaliza un dominio HTTPS y rechaza una URL no segura", () => {
    expect(normalizePublicUrl("https://ruitzolive-3udqnblu.manus.space/ruta")).toBe(
      "https://ruitzolive-3udqnblu.manus.space",
    );
    expect(() => normalizePublicUrl("http://localhost:3000")).toThrow("HTTPS");
  });

  it("no expone ni inicia el bot cuando faltan secretos", () => {
    expect(() => getDiscordBotConfig({})).toThrow("DISCORD_BOT_APPLICATION_ID");
    expect(() =>
      getDiscordBotConfig({
        DISCORD_BOT_APPLICATION_ID: "123",
        DISCORD_BOT_TOKEN: "token-de-prueba",
      }),
    ).not.toThrow();
  });
});
