import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  DISCORD_DOMAIN_VERIFICATION_PATH,
  getDiscordVerificationFilePath,
} from "../../server/domainVerification";

describe("archivo HTTPS de verificación de Discord", () => {
  it("expone el contenido de verificación exacto en .well-known", () => {
    const verificationFile = resolve(process.cwd(), "client/public/.well-known/discord");

    expect(DISCORD_DOMAIN_VERIFICATION_PATH).toBe("/.well-known/discord");
    expect(getDiscordVerificationFilePath("development")).toBe(verificationFile);
    expect(readFileSync(verificationFile, "utf8").trim()).toBe(
      "dh=232c8eaba635bb35b4c36de078aa8d55e71d5226",
    );
  });
});
