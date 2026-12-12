import { describe, expect, it } from "vitest";
import { getGravatarUrl, resolveProfileAvatarUrl } from "./db";

describe("resolveProfileAvatarUrl", () => {
  const baseUser = {
    avatarUrl: null,
    avatarSource: null,
    email: "persona@example.com",
    updatedAt: new Date("2026-12-11T00:00:00.000Z"),
  };

  it("prioriza el avatar del proveedor elegido en la cuenta", () => {
    expect(resolveProfileAvatarUrl({ ...baseUser, avatarSource: "google" }, [
      { provider: "google", providerAvatarUrl: "https://lh3.googleusercontent.com/avatar" },
      { provider: "discord", providerAvatarUrl: "https://cdn.discordapp.com/avatar" },
    ])).toBe("https://lh3.googleusercontent.com/avatar");
  });

  it("mantiene el avatar personalizado como fuente explícita", () => {
    expect(resolveProfileAvatarUrl({ ...baseUser, avatarSource: "custom", avatarUrl: "https://cdn.example/custom.png" }, [
      { provider: "google", providerAvatarUrl: "https://lh3.googleusercontent.com/avatar" },
    ])).toBe("https://cdn.example/custom.png");
  });

  it("usa gravatar o un proveedor vinculado cuando no existe una fuente seleccionada", () => {
    expect(resolveProfileAvatarUrl({ ...baseUser, avatarSource: "gravatar" }, [])).toBe(getGravatarUrl(baseUser.email, 256, baseUser.updatedAt.getTime()));
    expect(resolveProfileAvatarUrl(baseUser, [{ provider: "twitch", providerAvatarUrl: "https://static-cdn.jtvnw.net/avatar.png" }])).toBe("https://static-cdn.jtvnw.net/avatar.png");
  });
});
