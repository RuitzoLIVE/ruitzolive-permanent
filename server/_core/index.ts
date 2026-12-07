import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { auth } from "express-openid-connect";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerXOAuthRoutes } from "./xOAuth";
import { registerSpotifyOAuthRoutes } from "../spotifyOAuth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { sdk } from "./sdk";
import { serveStatic, setupVite } from "./vite";
import { registerDomainVerificationRoutes } from "../domainVerification";
import { nowPlayingRouter } from "../lastfmNowPlaying";
import { registerBloggerFeedRoutes } from "../bloggerFeed";
import { COMMUNITY_MEDIA_LIMITS, uploadCommunityMedia } from "../communityMedia";
import { ENV } from "./env";
import * as db from "../db";
import { getAuth0SocialProvider } from "./context";
import {
  AUTH0_SUCCESS_RETURN_TO,
  getAuth0CallbackUrl,
  getAuth0CallbackErrorRedirect,
} from "./auth0Feedback";

function isAuth0Configured(): boolean {
  return Boolean(
    ENV.auth0Domain &&
      ENV.auth0ClientId &&
      ENV.auth0ClientSecret &&
      ENV.auth0Secret &&
      ENV.publicAppUrl,
  );
}

type Auth0LinkProvider = "google" | "discord" | "twitch" | "kick" | "x" | "spotify";

function auth0LinkProvider(value: unknown): Auth0LinkProvider | null {
  return ["google", "discord", "twitch", "kick", "x", "spotify"].includes(String(value))
    ? (String(value) as Auth0LinkProvider)
    : null;
}

async function linkAuth0ProfileToLocalUser(
  localUser: Awaited<ReturnType<typeof sdk.authenticateRequest>> | null,
  profile: { sub?: unknown; name?: unknown; email?: unknown } | null | undefined,
) {
  if (!localUser || !profile || localUser.loginMethod === "manus") return;
  const provider = getAuth0SocialProvider(profile);
  const subject = typeof profile.sub === "string" ? profile.sub.trim() : "";
  const accountId = subject.includes("|") ? subject.slice(subject.indexOf("|") + 1) : "";
  if (!provider || !accountId) return;
  await db.linkAccountIdentity({
    userOpenId: localUser.openId,
    provider,
    providerAccountId: accountId.slice(0, 191),
    providerUsername: typeof profile.name === "string" ? profile.name.slice(0, 191) : null,
    providerEmail: typeof profile.email === "string" ? profile.email.slice(0, 320) : null,
  });
}

function registerAuth0Middleware(app: express.Express): void {
  if (!isAuth0Configured()) {
    console.info(
      "[Auth0] Auth0 no está configurado; las rutas Auth0 permanecerán desactivadas.",
    );
    return;
  }

  app.use(
    auth({
      authRequired: false,
      auth0Logout: true,
      secret: ENV.auth0Secret,
      baseURL: ENV.publicAppUrl,
      clientID: ENV.auth0ClientId,
      clientSecret: ENV.auth0ClientSecret,
      issuerBaseURL: `https://${ENV.auth0Domain}`,
      routes: {
        // These two routes are wrapped below so the UI receives a safe,
        // provider-neutral result instead of raw OIDC errors.
        login: false,
        callback: false,
        logout: "/api/auth/auth0/logout",
        postLogoutRedirect: "/",
      },
    }),
  );

  app.get("/api/auth/auth0/start", async (req, res, next) => {
    try {
      const selectedProvider = auth0LinkProvider(req.query.provider);
      const linkProvider = req.query.mode === "link" ? selectedProvider : null;
      const localUser = linkProvider ? await sdk.authenticateRequest(req, res).catch(() => null) : null;
      if (linkProvider && (!localUser || localUser.loginMethod === "manus")) {
        res.redirect("/login?authError=auth0_link_requires_session");
        return;
      }
      await res.oidc.login({
        returnTo: linkProvider ? `/cuenta?linked=${linkProvider}` : AUTH0_SUCCESS_RETURN_TO,
        authorizationParams: {
          // The built-in callback route is intentionally disabled so this app
          // can safely handle GET and form_post errors itself. In that mode
          // express-openid-connect cannot infer redirect_uri automatically.
          redirect_uri: getAuth0CallbackUrl(ENV.publicAppUrl),
          ...(selectedProvider ? { connection: selectedProvider === "x" ? "twitter" : selectedProvider } : {}),
        },
      });
    } catch (error) {
      next(error);
    }
  });

  const handleAuth0Callback = async (req: express.Request, res: express.Response) => {
    const localUser = await sdk.authenticateRequest(req, res).catch(() => null);
    try {
      await res.oidc.callback({
        redirectUri: getAuth0CallbackUrl(ENV.publicAppUrl),
      });
      await linkAuth0ProfileToLocalUser(localUser, req.oidc?.user);
    } catch (error) {
      console.warn("[Auth0] Callback failed; redirecting to a public error state.");
      res.redirect(getAuth0CallbackErrorRedirect(error));
    }
  };

  // Auth0 can return either query parameters (GET) or a form_post payload.
  app.get("/api/auth/auth0/callback", handleAuth0Callback);
  app.post(
    "/api/auth/auth0/callback",
    express.urlencoded({ extended: false }),
    handleAuth0Callback,
  );

  // express-openid-connect forwards callback failures through next(error)
  // rather than rejecting res.oidc.callback(). Keep this handler after the
  // callback routes so Express can intercept those failures safely.
  app.use(
    "/api/auth/auth0/callback",
    (
      error: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (res.headersSent) {
        next(error);
        return;
      }
      console.warn("[Auth0] Callback failed; redirecting to a public error state.");
      res.redirect(getAuth0CallbackErrorRedirect(error));
    },
  );

  console.info(
    "[Auth0] Middleware habilitado con rutas /api/auth/auth0/{start,callback,logout}.",
  );
}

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
    const isWebdevPreview = isDevelopment && _req.query.from_webdev === "1";
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (!isWebdevPreview) res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        ...(isWebdevPreview ? [] : ["frame-ancestors 'self'"]),
        "form-action 'self' https://accounts.google.com https://discord.com https://id.twitch.tv https://id.kick.com https://accounts.spotify.com",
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
  // Auth0 is optional during the migration. Its routes are isolated from the
  // existing /login page and the direct provider OAuth routes below.
  registerAuth0Middleware(app);
  // Community media is sent as raw bytes so videos do not pass through a base64 JSON body.
  // Authentication is checked before storagePut; the database receives only the CDN reference.
  app.post("/api/community/media", express.raw({ limit: `${COMMUNITY_MEDIA_LIMITS.request}b`, type: () => true }), async (req, res) => {
    try {
      let user = null;
      try {
        user = await sdk.authenticateRequest(req);
      } catch {
        user = null;
      }
      if (!user) {
        res.status(401).json({ error: "AUTHENTICATION_REQUIRED" });
        return;
      }
      const contentType = String(req.headers["content-type"] ?? "").split(";", 1)[0].trim().toLowerCase();
      const fileNameHeader = String(req.headers["x-file-name"] ?? "archivo");
      const fileName = decodeURIComponent(fileNameHeader).slice(0, 160);
      const bytes = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body ?? []);
      const uploaded = await uploadCommunityMedia(bytes, contentType, fileName);
      res.status(201).json(uploaded);
    } catch (error) {
      const code = error instanceof Error ? error.message : "MEDIA_UPLOAD_FAILED";
      const status = code === "MEDIA_TYPE_NOT_ALLOWED" ? 415 : code === "MEDIA_TOO_LARGE" ? 413 : code === "MEDIA_SIGNATURE_INVALID" || code === "MEDIA_REFERENCE_INVALID" ? 422 : 500;
      if (status === 500) console.error("[Community media] Upload failed", { code });
      res.status(status).json({ error: code });
    }
  });
  // Profile images arrive as base64 JSON; keep a bounded parser instead of a global 50 MB limit.
  app.use(express.json({ limit: "4mb" }));
  app.use(express.urlencoded({ limit: "256kb", extended: false }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);
  registerXOAuthRoutes(app);
  registerSpotifyOAuthRoutes(app);
  registerDomainVerificationRoutes(app);
  app.get("/api/health", (_req, res) => res.status(200).json({ ok: true }));
  registerBloggerFeedRoutes(app);
  app.use("/api/now-playing", nowPlayingRouter);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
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
    if (!res.headersSent) res.status(500).json({ error: "internal_error" });
  });

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

process.on("unhandledRejection", reason => console.error("[Unhandled rejection]", reason));
process.on("uncaughtException", error => console.error("[Uncaught exception]", error));
startServer().catch(error => {
  console.error("[Startup error]", error);
  process.exitCode = 1;
});
