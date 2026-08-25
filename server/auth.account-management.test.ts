import { beforeEach, describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function contextFor(userOverrides: Partial<AuthenticatedUser> = {}) {
  const cleared: Array<{ name: string; options: Record<string, unknown> }> = [];
  const user: AuthenticatedUser = {
    id: 4,
    openId: "google:profile-owner",
    name: "Profile Owner",
    email: "owner@example.com",
    loginMethod: "google",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...userOverrides,
  };
  return {
    ctx: {
      user,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: (name: string, options: Record<string, unknown>) => cleared.push({ name, options }) } as TrpcContext["res"],
    } as TrpcContext,
    cleared,
  };
}

describe("auth.deleteAccount", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("requires the exact deliberate confirmation phrase", async () => {
    const { ctx } = contextFor();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.auth.deleteAccount({ confirmation: "eliminar" } as never)).rejects.toBeTruthy();
  });

  it("deletes a public account and clears only its local session", async () => {
    const remove = vi.spyOn(db, "deletePublicAccount").mockResolvedValue();
    const { ctx, cleared } = contextFor();
    const result = await appRouter.createCaller(ctx).auth.deleteAccount({ confirmation: "ELIMINAR MI CUENTA" });
    expect(result).toEqual({ success: true });
    expect(remove).toHaveBeenCalledWith("google:profile-owner");
    expect(cleared).toEqual([expect.objectContaining({ name: COOKIE_NAME, options: expect.objectContaining({ maxAge: -1 }) })]);
  });

  it("protects the private Manus administration account from public deletion", async () => {
    const remove = vi.spyOn(db, "deletePublicAccount").mockResolvedValue();
    const { ctx } = contextFor({ loginMethod: "manus", role: "admin" });
    await expect(appRouter.createCaller(ctx).auth.deleteAccount({ confirmation: "ELIMINAR MI CUENTA" })).rejects.toThrow("ADMIN_ACCOUNT_PROTECTED");
    expect(remove).not.toHaveBeenCalled();
  });
});

describe("auth.updateProfile", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("persists the visible name and nickname on the authenticated profile only", async () => {
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue({
      id: 4,
      openId: "google:profile-owner",
      name: "Profile Owner",
      email: "owner@example.com",
      loginMethod: "google",
      role: "user",
      displayName: "Ruitzo Personalizado",
      nickname: "ruitzolive",
      avatarUrl: null,
      avatarKey: null,
      avatarSource: null,
      bannerUrl: null,
      bannerKey: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    } as never);
    const { ctx } = contextFor();
    await appRouter.createCaller(ctx).auth.updateProfile({ displayName: " Ruitzo Personalizado ", nickname: " ruitzolive " });
    expect(save).toHaveBeenCalledWith("google:profile-owner", { displayName: "Ruitzo Personalizado", nickname: "ruitzolive" });
  });
});

describe("auth.saveProfile", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("guarda el borrador completo del perfil y la foto seleccionada en una única actualización", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({
      openId: "google:profile-owner",
      email: "owner@example.com",
      avatarKey: null,
      customAvatarUrl: null,
      identities: [{ provider: "discord", providerAvatarUrl: "https://cdn.example/discord-avatar.png" }],
    } as never);
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue({ openId: "google:profile-owner" } as never);

    const { ctx } = contextFor();
    await appRouter.createCaller(ctx).auth.saveProfile({
      displayName: " Ruitzo Personalizado ",
      nickname: " ruitzolive ",
      avatarSource: "discord",
    });

    expect(save).toHaveBeenCalledWith("google:profile-owner", {
      displayName: "Ruitzo Personalizado",
      nickname: "ruitzolive",
      avatarSource: "discord",
    });
  });

  it("persiste la preferencia de ocultar una decoración Discord sin alterar la fuente elegida", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({
      openId: "google:profile-owner",
      email: "owner@example.com",
      identities: [{ provider: "discord", providerAvatarUrl: "https://cdn.example/discord-avatar.png", providerAvatarDecorationUrl: "https://cdn.discordapp.com/avatar-decoration-presets/asset.png?size=256&passthrough=true" }],
    } as never);
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue({ openId: "google:profile-owner" } as never);

    const { ctx } = contextFor();
    await appRouter.createCaller(ctx).auth.saveProfile({ discordAvatarDecorationEnabled: false });

    expect(save).toHaveBeenCalledWith("google:profile-owner", {
      displayName: null,
      nickname: null,
      discordAvatarDecorationEnabled: false,
    });
  });

  it("rechaza una foto no disponible y no guarda cambios parciales", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({
      openId: "google:profile-owner",
      email: "owner@example.com",
      identities: [{ provider: "google", providerAvatarUrl: "https://cdn.example/google-avatar.png" }],
    } as never);
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue({ openId: "google:profile-owner" } as never);

    const { ctx } = contextFor();
    await expect(appRouter.createCaller(ctx).auth.saveProfile({ displayName: "Nuevo", avatarSource: "discord" })).rejects.toThrow("AVATAR_SOURCE_UNAVAILABLE");
    expect(save).not.toHaveBeenCalled();
  });

  it("persiste Gravatar tras confirmar que la imagen pública existe", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({
      openId: "google:profile-owner",
      email: "owner@example.com",
      identities: [],
    } as never);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, headers: new Headers({ "content-type": "image/jpeg" }) }));
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue({ openId: "google:profile-owner" } as never);

    const { ctx } = contextFor();
    await appRouter.createCaller(ctx).auth.saveProfile({ displayName: "Ruitzo", avatarSource: "gravatar" });

    expect(save).toHaveBeenCalledWith("google:profile-owner", {
      displayName: "Ruitzo",
      nickname: null,
      avatarSource: "gravatar",
    });
    vi.unstubAllGlobals();
  });
});

describe("auth.selectAvatarSource", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("permite guardar una fuente Google que existe en las identidades del perfil activo", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({
      openId: "google:profile-owner",
      email: "owner@example.com",
      avatarUrl: "https://cdn.example/google-avatar.png",
      avatarKey: null,
      identities: [{ provider: "google", providerAvatarUrl: "https://cdn.example/google-avatar.png" }],
    } as never);
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue({ openId: "google:profile-owner" } as never);

    const { ctx } = contextFor();
    await appRouter.createCaller(ctx).auth.selectAvatarSource({ source: "google" });

    expect(save).toHaveBeenCalledWith("google:profile-owner", { avatarSource: "google" });
  });

  it("permite guardar una fuente Twitch que existe en las identidades del perfil activo", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({
      openId: "google:profile-owner",
      email: "owner@example.com",
      avatarUrl: "https://cdn.example/twitch-avatar.png",
      avatarKey: null,
      identities: [{ provider: "twitch", providerAvatarUrl: "https://cdn.example/twitch-avatar.png" }],
    } as never);
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue({ openId: "google:profile-owner" } as never);

    const { ctx } = contextFor();
    await appRouter.createCaller(ctx).auth.selectAvatarSource({ source: "twitch" });

    expect(save).toHaveBeenCalledWith("google:profile-owner", { avatarSource: "twitch" });
  });

  it("permite seleccionar Discord cuando hay avatar base, aunque no haya decoración", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({
      openId: "google:profile-owner",
      email: "owner@example.com",
      avatarKey: null,
      identities: [{ provider: "discord", providerAvatarUrl: "https://cdn.example/discord-avatar.png", providerAvatarDecorationUrl: null }],
    } as never);
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue({ openId: "google:profile-owner" } as never);

    const { ctx } = contextFor();
    await appRouter.createCaller(ctx).auth.selectAvatarSource({ source: "discord" });

    expect(save).toHaveBeenCalledWith("google:profile-owner", { avatarSource: "discord" });
  });

  it("rechaza una fuente de proveedor sin foto en la cuenta autenticada", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({
      openId: "google:profile-owner",
      email: "owner@example.com",
      avatarUrl: null,
      avatarKey: null,
      identities: [{ provider: "google", providerAvatarUrl: "https://cdn.example/google-avatar.png" }],
    } as never);
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue({ openId: "google:profile-owner" } as never);

    const { ctx } = contextFor();
    await expect(appRouter.createCaller(ctx).auth.selectAvatarSource({ source: "discord" })).rejects.toThrow("AVATAR_SOURCE_UNAVAILABLE");
    expect(save).not.toHaveBeenCalled();
  });

  it("no consulta ni ofrece Gravatar si el perfil no tiene correo", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({ openId: "google:profile-owner", email: null } as never);
    const { ctx } = contextFor();
    await expect(appRouter.createCaller(ctx).auth.checkGravatar()).resolves.toEqual({ available: false, avatarUrl: null });
  });

  it("expone la URL de vista previa de Gravatar solo después de verificar la imagen", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({ openId: "google:profile-owner", email: "owner@example.com" } as never);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, headers: new Headers({ "content-type": "image/jpeg" }) }));
    const { ctx } = contextFor();

    await expect(appRouter.createCaller(ctx).auth.checkGravatar()).resolves.toEqual({
      available: true,
      avatarUrl: db.getGravatarUrl("owner@example.com"),
    });
    vi.unstubAllGlobals();
  });

  it("revalida Gravatar y devuelve una URL versionada para evitar una foto cacheada", async () => {
    vi.spyOn(db, "getAccountProfile").mockResolvedValue({ openId: "google:profile-owner", email: "owner@example.com" } as never);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, headers: new Headers({ "content-type": "image/jpeg" }) }));
    const refreshed = { openId: "google:profile-owner", avatarSource: "gravatar", avatarUrl: db.getGravatarUrl("owner@example.com", 256, 1724500000000) };
    const save = vi.spyOn(db, "updateAccountProfile").mockResolvedValue(refreshed as never);

    const { ctx } = contextFor();
    await expect(appRouter.createCaller(ctx).auth.refreshGravatarAvatar()).resolves.toEqual(refreshed);
    expect(save).toHaveBeenCalledWith("google:profile-owner", { avatarSource: "gravatar" });
    expect(new URL(refreshed.avatarUrl).searchParams.get("v")).toBe("1724500000000");
    vi.unstubAllGlobals();
  });
});
