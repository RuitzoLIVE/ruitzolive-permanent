import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { registerDomainVerificationRoutes } from "../domainVerification";
import { notifyDiscordAlert } from "../discordAlerts";
import { deliverConfiguredSiteUpdates, discordHealthHeartbeatHandler } from "../siteUpdateNotifications";
import { nowPlayingRouter } from "../lastfmNowPlaying";
import { registerBloggerFeedRoutes } from "../bloggerFeed";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.disable("x-powered-by");
  const isDevelopment = process.env.NODE_ENV === "development";
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        "frame-ancestors 'self'",
        "form-action 'self' https://accounts.google.com https://discord.com https://id.twitch.tv https://accounts.spotify.com",
        `script-src 'self'${isDevelopment ? " 'unsafe-inline' 'unsafe-eval'" : ""}`,
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com data:",
        "img-src 'self' data: blob: https:",
        "media-src 'self' blob: https:",
        `connect-src 'self' https: wss:${isDevelopment ? " ws:" : ""}`,
        "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.instagram.com https://www.tiktok.com https://livecounts.nl https://livecounts.io https://open.spotify.com",
      ].join("; "),
    );
    if (process.env.NODE_ENV === "production") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });
  // Profile images arrive as base64 JSON; keep a bounded parser instead of a global 50 MB limit.
  app.use(express.json({ limit: "4mb" }));
  app.use(express.urlencoded({ limit: "256kb", extended: false }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);
  registerDomainVerificationRoutes(app);
  // X OAuth is retired after the unresolved identity failure. Keep old links
  // deterministic so stale clients receive a terminal response instead of the SPA.
  app.get("/api/auth/x/start", (_req, res) => res.status(410).json({ error: "x_oauth_disabled" }));
  app.get("/api/auth/x/callback", (_req, res) => res.status(410).json({ error: "x_oauth_disabled" }));
  app.get("/api/health", (_req, res) => res.status(200).json({ ok: true }));
  registerBloggerFeedRoutes(app);
  app.use("/api/now-playing", nowPlayingRouter);
  app.post("/api/scheduled/discord-health", discordHealthHeartbeatHandler);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
      onError({ error, path }) {
        if (error.code === "INTERNAL_SERVER_ERROR") {
          void notifyDiscordAlert({ source: "server", kind: "server_trpc_error", pathname: path ? `/api/trpc/${path}` : "/api/trpc" });
        }
      },
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  app.use((_error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    void notifyDiscordAlert({ source: "server", kind: "server_runtime_error", pathname: "/api" });
    if (!res.headersSent) res.status(500).json({ error: "internal_error" });
  });

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
    if (process.env.NODE_ENV === "production") {
      void deliverConfiguredSiteUpdates();
    }
  });
}

process.on("unhandledRejection", () => void notifyDiscordAlert({ source: "server", kind: "server_unhandled_rejection", pathname: "/" }));
process.on("uncaughtException", () => void notifyDiscordAlert({ source: "server", kind: "server_runtime_error", pathname: "/" }));
startServer().catch(() => void notifyDiscordAlert({ source: "server", kind: "server_startup_error", pathname: "/" }));
