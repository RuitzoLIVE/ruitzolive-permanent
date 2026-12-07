/** @vitest-environment jsdom */
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const saveProfile = vi.hoisted(() => vi.fn().mockResolvedValue({ openId: "google:owner" }));
const refreshGravatarAvatar = vi.hoisted(() => vi.fn().mockResolvedValue({ openId: "google:owner", avatarUrl: "https://gravatar.com/avatar/hash?v=2" }));
const identitiesData = vi.hoisted(() => [{ provider: "google" }]);
const profileData = vi.hoisted(() => ({ name: "Ruitzo", displayName: "Ruitzo", nickname: "", avatarSource: null, avatarUrl: null, avatarDecorationUrl: null, avatarKey: null, customAvatarUrl: null, bannerUrl: null, availableAvatarSources: [] }));

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({ user: { name: "Ruitzo", email: "ruitzolive@example.com" }, loading: false, logout: vi.fn() }),
}));

vi.mock("@/components/SiteFooter", () => ({ default: () => <footer /> }));

vi.mock("wouter", () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => <a href={href} {...props}>{children}</a>,
  useLocation: () => ["/cuenta", vi.fn()],
}));

vi.mock("@/components/ui/alert-dialog", () => ({
  AlertDialog: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  AlertDialogAction: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...props}>{children}</button>,
  AlertDialogCancel: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => <button {...props}>{children}</button>,
  AlertDialogContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AlertDialogDescription: ({ children }: { children: React.ReactNode }) => <p>{children}</p>,
  AlertDialogFooter: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AlertDialogHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AlertDialogTitle: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
  AlertDialogTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ auth: { me: { invalidate: vi.fn() } } }),
    auth: {
      identities: { useQuery: () => ({ data: identitiesData, refetch: vi.fn() }) },
      connectionStatus: { useQuery: () => ({ data: { x: { connected: false, source: "none", lastSyncedAt: null }, spotify: { connected: true, source: "auth0", lastSyncedAt: "2026-12-07T14:00:00.000Z" } }, isLoading: false }) },
      profile: { useQuery: () => ({ data: profileData, isLoading: false, refetch: vi.fn() }) },
      unlinkIdentity: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) },
      saveProfile: { useMutation: () => ({ mutateAsync: saveProfile, isPending: false }) },
      uploadProfileImage: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) },
      resetProfileImage: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      checkGravatar: { useQuery: () => ({ data: { available: false }, refetch: vi.fn(), isFetching: false }) },
      refreshGravatarAvatar: { useMutation: () => ({ mutateAsync: refreshGravatarAvatar, isPending: false }) },
      deleteAccount: { useMutation: () => ({ mutateAsync: vi.fn() }) },
    },
  },
}));

import Account, { PROFILE_SAVE_FEEDBACK_DURATION_MS } from "./Account";

describe("confirmación temporal de guardado de perfil", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    identitiesData.splice(0, identitiesData.length, { provider: "google" });
    Object.assign(profileData, { name: "Ruitzo", displayName: "Ruitzo", nickname: "", avatarSource: null, avatarUrl: null, avatarDecorationUrl: null, avatarKey: null, customAvatarUrl: null, bannerUrl: null, availableAvatarSources: [] });
  });

  it("muestra un aviso temporal accesible después de guardar cambios", async () => {
    render(<Account />);
    fireEvent.change(screen.getByLabelText("Nombre visible"), { target: { value: "Ruitzo nuevo" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios del perfil" }));

    await waitFor(() => expect(saveProfile).toHaveBeenCalledWith({ displayName: "Ruitzo nuevo", nickname: "", avatarSource: null, discordAvatarDecorationEnabled: true }));
    expect(screen.getAllByRole("status").some(node => node.textContent?.includes("Cambios de perfil guardados."))).toBe(true);
    expect(PROFILE_SAVE_FEEDBACK_DURATION_MS).toBe(5_000);
  });

  it("permite elegir el avatar de Twitch vinculado y lo guarda como foto principal", async () => {
    profileData.availableAvatarSources = [{
      provider: "twitch",
      label: "Twitch",
      avatarUrl: "https://cdn.example/twitch-avatar.png",
    }] as never;

    render(<Account />);
    fireEvent.click(screen.getByRole("button", { name: /Twitch/ }));

    expect(screen.getAllByRole("status").some(node => node.textContent?.includes("Seleccionaste la foto de Twitch"))).toBe(true);
    expect((screen.getByRole("img", { name: "Vista previa ampliada de Twitch" }) as HTMLImageElement).src).toBe("https://cdn.example/twitch-avatar.png");
    expect(screen.getByText("Esta foto se aplicará cuando guardes los cambios.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios del perfil" }));

    await waitFor(() => expect(saveProfile).toHaveBeenCalledWith({
      displayName: "Ruitzo",
      nickname: "",
      avatarSource: "twitch",
      discordAvatarDecorationEnabled: true,
    }));
  });

  it("identifica de forma visible y accesible el proveedor que ya está vinculado", () => {
    render(<Account />);

    expect(screen.getByLabelText("Resumen de vinculaciones")).toBeTruthy();
    expect(screen.getByText("MÉTODO PRINCIPAL", { exact: true })).toBeTruthy();
    expect(screen.getByText("Principal")).toBeTruthy();
    expect(screen.getByText("Vinculada")).toBeTruthy();
    const unlinkButton = screen.getByRole("button", { name: "Desvincular cuenta de Google" });
    expect(unlinkButton).toBeTruthy();
    expect(unlinkButton).toHaveProperty("disabled", true);
    expect(unlinkButton.getAttribute("title")).toBe("Conserva al menos un método de acceso");
    expect(screen.getAllByText("Disponible")).toHaveLength(4);
  });

  it("muestra claramente el estado Auth0 de X y Spotify", () => {
    render(<Account />);

    expect(screen.getByRole("article", { name: "X: No conectada" })).toBeTruthy();
    expect(screen.getByRole("article", { name: "Spotify: Sesión actual con Auth0" })).toBeTruthy();
    expect(screen.getByText("Sesión actual con Auth0")).toBeTruthy();
    expect(screen.getAllByText(/Última sincronización:/).some(node => node.textContent?.includes("Dec 7, 2026"))).toBe(true);
    expect(screen.getAllByRole("link", { name: /Vincular X/ })[0]?.getAttribute("href")).toBe("/api/auth/auth0/start?mode=link&provider=x");
  });

  it("muestra una alerta visual de éxito después de vincular Spotify", () => {
    window.history.pushState({}, "", "/cuenta?linked=spotify");
    render(<Account />);
    const notice = document.querySelector(".auth-notice") as HTMLElement;
    expect(notice).toBeTruthy();
    expect(notice.className).toContain("auth-notice--success");
    expect(notice.textContent).toContain("Spotify quedó vinculada");
  });

  it("muestra una alerta visual de error si Spotify rechaza la vinculación", () => {
    window.history.pushState({}, "", "/cuenta?authError=spotify_already_linked");
    render(<Account />);
    const notice = screen.getByRole("alert");
    expect(notice.className).toContain("auth-notice--error");
    expect(notice.textContent).toContain("ya está vinculada a otro perfil");
  });

  it("ofrece actualizar Gravatar y sincroniza la foto de la sesión al confirmar la nueva imagen", async () => {
    profileData.avatarSource = "gravatar" as never;
    (profileData as { avatarUrl: string | null }).avatarUrl = "https://gravatar.com/avatar/hash?v=1";
    const dispatch = vi.spyOn(window, "dispatchEvent");

    render(<Account />);
    fireEvent.click(screen.getByRole("button", { name: /Actualizar Gravatar/ }));

    await waitFor(() => expect(refreshGravatarAvatar).toHaveBeenCalledTimes(1));
    expect(JSON.parse(window.sessionStorage.getItem("ruitzolive-profile-toggle") ?? "{}")).toEqual({
      avatarUrl: "https://gravatar.com/avatar/hash?v=2",
      avatarDecorationUrl: null,
      signedIn: true,
    });
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: "ruitzolive-profile-updated" }));
  });

  it("permite ocultar opcionalmente la decoración oficial de Discord antes de guardar el perfil", async () => {
    identitiesData.splice(0, identitiesData.length, { provider: "discord" });
    Object.assign(profileData, {
      avatarSource: "discord",
      avatarUrl: "https://cdn.example/discord-avatar.png",
      avatarDecorationUrl: "https://cdn.discordapp.com/avatar-decoration-presets/decoration_asset.png?size=256&passthrough=true",
      availableAvatarSources: [{ provider: "discord", label: "Discord", avatarUrl: "https://cdn.example/discord-avatar.png", avatarDecorationUrl: "https://cdn.discordapp.com/avatar-decoration-presets/decoration_asset.png?size=256&passthrough=true" }],
    });

    render(<Account />);

    expect(screen.getByRole("link", { name: /Actualizar desde Discord/ }).getAttribute("href")).toBe("/api/auth/discord/start?mode=link");
    const decorations = document.querySelectorAll(".avatar-with-decoration__decoration");
    expect(decorations.length).toBeGreaterThanOrEqual(2);
    expect(decorations[0]?.getAttribute("src")).toContain("avatar-decoration-presets/decoration_asset.png");

    fireEvent.click(screen.getByRole("button", { name: "Decoración Discord activada" }));
    expect(screen.getByRole("button", { name: "Usar decoración Discord" }).getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios del perfil" }));

    await waitFor(() => expect(saveProfile).toHaveBeenCalledWith({
      displayName: "Ruitzo",
      nickname: "",
      avatarSource: "discord",
      discordAvatarDecorationEnabled: false,
    }));
  });

  it("muestra Discord en el origen de la foto y solicita actualizarlo si la identidad vinculada aún no entregó avatar", () => {
    identitiesData.splice(0, identitiesData.length, { provider: "discord" });
    Object.assign(profileData, {
      avatarSource: "twitch",
      avatarUrl: "https://cdn.example/twitch-avatar.png",
      availableAvatarSources: [
        { provider: "twitch", label: "Twitch", avatarUrl: "https://cdn.example/twitch-avatar.png", avatarDecorationUrl: null, needsAvatarRefresh: false },
        { provider: "discord", label: "Discord", avatarUrl: null, avatarDecorationUrl: null, needsAvatarRefresh: true },
      ],
    });

    render(<Account />);

    expect(screen.getByRole("link", { name: "Actualizar avatar Discord" }).getAttribute("href")).toBe("/api/auth/discord/start?mode=link");
    expect(screen.getByText("Actualizar Discord")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Discord/ })).toBeNull();
  });
});
