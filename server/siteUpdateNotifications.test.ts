import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./db", () => ({
  claimSiteNotificationDelivery: vi.fn(),
  isSiteAutomationTask: vi.fn(),
  markSiteNotificationDelivered: vi.fn(),
}));

vi.mock("./discordAlerts", () => ({
  notifyDiscordAlert: vi.fn(),
  notifyDiscordSiteUpdate: vi.fn(),
}));

vi.mock("./_core/sdk", () => ({
  sdk: { authenticateRequest: vi.fn() },
}));

import {
  claimSiteNotificationDelivery,
  isSiteAutomationTask,
  markSiteNotificationDelivered,
} from "./db";
import { notifyDiscordAlert, notifyDiscordSiteUpdate } from "./discordAlerts";
import {
  deliverConfiguredSiteUpdates,
  deliverSiteUpdate,
  discordHealthHeartbeatHandler,
} from "./siteUpdateNotifications";
import { SITE_UPDATE_CATALOG } from "./siteUpdateCatalog";
import { sdk } from "./_core/sdk";

const mockedClaim = vi.mocked(claimSiteNotificationDelivery);
const mockedIsTask = vi.mocked(isSiteAutomationTask);
const mockedMarkDelivered = vi.mocked(markSiteNotificationDelivered);
const mockedNotifyIssue = vi.mocked(notifyDiscordAlert);
const mockedNotifyUpdate = vi.mocked(notifyDiscordSiteUpdate);
const mockedAuthenticate = vi.mocked(sdk.authenticateRequest);

function responseStub() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  return res;
}

describe("automatización de actualizaciones Discord", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reclama una clave de versión antes de entregar y la confirma únicamente al éxito", async () => {
    mockedClaim.mockResolvedValue(true);
    mockedNotifyUpdate.mockResolvedValue(true);
    mockedMarkDelivered.mockResolvedValue();

    await expect(deliverSiteUpdate(SITE_UPDATE_CATALOG.discord_embeds_and_categories)).resolves.toBe(true);
    expect(mockedClaim).toHaveBeenCalledWith({
      deliveryKey: "release:2026-08-26-discord-embeds-categories",
      category: "news",
      updateKey: "discord_embeds_and_categories",
    });
    expect(mockedNotifyUpdate).toHaveBeenCalledWith({
      category: "news",
      update: SITE_UPDATE_CATALOG.discord_embeds_and_categories,
    });
    expect(mockedMarkDelivered).toHaveBeenCalledWith("release:2026-08-26-discord-embeds-categories");
  });

  it("no entrega ni confirma una actualización que ya fue reclamada o entregada", async () => {
    mockedClaim.mockResolvedValue(false);

    await expect(deliverSiteUpdate(SITE_UPDATE_CATALOG.discord_embeds_and_categories)).resolves.toBe(false);
    expect(mockedNotifyUpdate).not.toHaveBeenCalled();
    expect(mockedMarkDelivered).not.toHaveBeenCalled();
  });

  it("mantiene pendiente una entrega que Discord no acepta", async () => {
    mockedClaim.mockResolvedValue(true);
    mockedNotifyUpdate.mockResolvedValue(false);

    await expect(deliverSiteUpdate(SITE_UPDATE_CATALOG.discord_delivery_automation)).resolves.toBe(false);
    expect(mockedMarkDelivered).not.toHaveBeenCalled();
  });

  it("procesa el catálogo activo sin aceptar texto externo", async () => {
    mockedClaim.mockResolvedValue(true);
    mockedNotifyUpdate.mockResolvedValue(true);
    mockedMarkDelivered.mockResolvedValue();

    await expect(deliverConfiguredSiteUpdates()).resolves.toBe(4);
    expect(mockedNotifyUpdate).toHaveBeenCalledTimes(4);
    expect(mockedNotifyUpdate).toHaveBeenCalledWith({
      category: "news",
      update: SITE_UPDATE_CATALOG.discord_alerts_visual_redesign,
    });
  });

  it("rechaza una llamada programada que no tenga identidad cron", async () => {
    mockedAuthenticate.mockResolvedValue({ isCron: false } as never);
    const res = responseStub();

    await discordHealthHeartbeatHandler({} as never, res as never);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: "cron_only" });
  });

  it("ejecuta comprobaciones solo para el identificador Heartbeat registrado", async () => {
    mockedAuthenticate.mockResolvedValue({ isCron: true, taskUid: "task-safe" } as never);
    mockedIsTask.mockResolvedValue(true);
    mockedClaim.mockResolvedValue(false);
    const res = responseStub();

    await discordHealthHeartbeatHandler({} as never, res as never);
    expect(mockedIsTask).toHaveBeenCalledWith("discord-health", "task-safe");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ ok: true, deliveredUpdates: 0 });
    expect(mockedNotifyIssue).not.toHaveBeenCalled();
  });
});
