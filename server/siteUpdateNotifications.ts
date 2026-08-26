import type { Request, Response } from "express";
import {
  claimSiteNotificationDelivery,
  isSiteAutomationTask,
  markSiteNotificationDelivered,
} from "./db";
import { notifyDiscordAlert, notifyDiscordSiteUpdate } from "./discordAlerts";
import {
  ACTIVE_SITE_UPDATE_KEYS,
  SITE_UPDATE_CATALOG,
  type SiteUpdateDefinition,
} from "./siteUpdateCatalog";
import { sdk } from "./_core/sdk";

export const DISCORD_HEALTH_JOB_KEY = "discord-health";

export async function deliverSiteUpdate(update: SiteUpdateDefinition): Promise<boolean> {
  const deliveryKey = `release:${update.releaseKey}`;
  const shouldDeliver = await claimSiteNotificationDelivery({
    deliveryKey,
    category: update.category,
    updateKey: update.key,
  });
  if (!shouldDeliver) return false;

  const delivered = await notifyDiscordSiteUpdate({
    category: update.category,
    update,
  });
  if (delivered) await markSiteNotificationDelivered(deliveryKey);
  return delivered;
}

/**
 * Entrega, como máximo una vez por clave de versión, el catálogo activo. Un
 * fallo temporal permanece pendiente para que el siguiente arranque o Heartbeat
 * pueda reintentarlo; no se infiere contenido desde cambios arbitrarios del repo.
 */
export async function deliverConfiguredSiteUpdates(): Promise<number> {
  let delivered = 0;
  for (const key of ACTIVE_SITE_UPDATE_KEYS) {
    if (await deliverSiteUpdate(SITE_UPDATE_CATALOG[key])) delivered += 1;
  }
  return delivered;
}

export async function discordHealthHeartbeatHandler(req: Request, res: Response): Promise<void> {
  try {
    const user = await sdk.authenticateRequest(req);
    if (!user.isCron || !user.taskUid) {
      res.status(403).json({ error: "cron_only" });
      return;
    }

    const isRegisteredJob = await isSiteAutomationTask(DISCORD_HEALTH_JOB_KEY, user.taskUid);
    if (!isRegisteredJob) {
      res.status(200).json({ ok: true, skipped: "unrecognized_task" });
      return;
    }

    const deliveredUpdates = await deliverConfiguredSiteUpdates();
    res.status(200).json({ ok: true, deliveredUpdates });
  } catch {
    void notifyDiscordAlert({ source: "server", kind: "server_runtime_error", pathname: "/api/scheduled/discord-health" });
    res.status(500).json({ error: "scheduled_health_check_failed" });
  }
}
