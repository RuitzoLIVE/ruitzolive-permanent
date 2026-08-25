import type { Express } from "express";
import { resolve } from "node:path";

export const DISCORD_DOMAIN_VERIFICATION_PATH = "/.well-known/discord";

export function getDiscordVerificationFilePath(runtime = process.env.NODE_ENV) {
  const publicDirectory = runtime === "development" ? "client/public" : "dist/public";

  return resolve(process.cwd(), publicDirectory, ".well-known", "discord");
}

export function registerDomainVerificationRoutes(app: Express) {
  app.get(DISCORD_DOMAIN_VERIFICATION_PATH, (_req, res, next) => {
    res.type("text/plain; charset=utf-8");
    res.sendFile(getDiscordVerificationFilePath(), { dotfiles: "allow" }, error => {
      if (error) next(error);
    });
  });
}
