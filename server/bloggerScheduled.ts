import type { Request, Response } from "express";
import { sdk } from "./_core/sdk";
import { BLOGGER_SOURCE, syncBloggerFeed } from "./bloggerSync";
import { getBloggerSyncStateByTaskUid } from "./db";

/**
 * Heartbeat callback for the Blogger feed. The platform authenticates cron
 * callers through the signed session and supplies the task UID on the user.
 */
export async function bloggerScheduledSyncHandler(req: Request, res: Response) {
  const timestamp = new Date().toISOString();

  try {
    const user = await sdk.authenticateRequest(req);
    if (!user.isCron || !user.taskUid) {
      return res.status(403).json({ error: "cron-only" });
    }

    const syncState = await getBloggerSyncStateByTaskUid(user.taskUid);
    if (!syncState || syncState.source !== BLOGGER_SOURCE) {
      return res.json({ ok: true, skipped: "orphan", taskUid: user.taskUid, timestamp });
    }

    const result = await syncBloggerFeed();
    return res.json({ ok: true, taskUid: user.taskUid, ...result, timestamp });
  } catch (error) {
    console.error("[Blogger sync] scheduled callback failed", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : String(error),
      context: { url: req.originalUrl, taskUid: null },
      timestamp,
    });
  }
}
