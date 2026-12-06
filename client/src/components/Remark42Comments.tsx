import React, { useEffect, useRef, useState } from "react";

const REMARK42_HOST = (import.meta.env.VITE_REMARK42_HOST ?? "").trim().replace(/\/$/, "");
const REMARK42_SITE_ID = (import.meta.env.VITE_REMARK42_SITE_ID ?? "ruitzolive").trim() || "ruitzolive";
const REMARK42_SCRIPT_ID = "remark42-embed-script";

type Remark42Instance = {
  destroy: () => void;
  changeTheme?: (theme: string) => void;
};

type Remark42Api = {
  createInstance: (config: Record<string, unknown>) => Remark42Instance;
};

declare global {
  interface Window {
    remark_config?: { host: string; site_id: string; theme?: string };
    REMARK42?: Remark42Api;
  }
}

export function getRemark42Host() {
  return REMARK42_HOST;
}

function isValidRemarkHost(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && parsed.pathname === "" && !parsed.search && !parsed.hash;
  } catch {
    return false;
  }
}

export default function Remark42Comments({ identifier }: { identifier: string }) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<Remark42Instance | null>(null);
  const [state, setState] = useState<"setup" | "loading" | "ready" | "error">(
    REMARK42_HOST && isValidRemarkHost(REMARK42_HOST) ? "loading" : "setup",
  );

  useEffect(() => {
    if (!REMARK42_HOST || !isValidRemarkHost(REMARK42_HOST)) {
      setState("setup");
      return;
    }

    const pageUrl = `${window.location.origin}/comunidad`;
    const config = {
      host: REMARK42_HOST,
      site_id: REMARK42_SITE_ID,
      node: nodeRef.current,
      url: pageUrl,
      theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
    };
    window.remark_config = { host: REMARK42_HOST, site_id: REMARK42_SITE_ID, theme: config.theme };
    setState("loading");

    const mount = () => {
      if (!window.REMARK42 || !nodeRef.current) {
        setState("error");
        return;
      }
      try {
        instanceRef.current?.destroy();
        instanceRef.current = window.REMARK42.createInstance(config);
        setState("ready");
      } catch {
        setState("error");
      }
    };

    if (window.REMARK42) {
      mount();
    } else {
      const readyHandler = () => mount();
      window.addEventListener("REMARK42::ready", readyHandler, { once: true });
      const existing = document.getElementById(REMARK42_SCRIPT_ID);
      const script = existing instanceof HTMLScriptElement ? existing : document.createElement("script");
      script.id = REMARK42_SCRIPT_ID;
      script.type = "module";
      script.async = true;
      script.defer = true;
      script.src = `${REMARK42_HOST}/web/embed.mjs`;
      script.onerror = () => setState("error");
      if (!existing) (document.head || document.body).appendChild(script);

      const timeout = window.setTimeout(() => setState(current => current === "loading" ? "error" : current), 10000);
      return () => {
        window.clearTimeout(timeout);
        window.removeEventListener("REMARK42::ready", readyHandler);
        instanceRef.current?.destroy();
        instanceRef.current = null;
      };
    }

    return () => {
      instanceRef.current?.destroy();
      instanceRef.current = null;
    };
  }, [identifier]);

  if (!REMARK42_HOST || !isValidRemarkHost(REMARK42_HOST)) {
    return <div className="remark42-state remark42-state--setup" role="status"><strong>Remark42 está preparado para conectarse.</strong><p>Falta configurar <code>VITE_REMARK42_HOST</code> con la URL HTTPS de la instancia de Remark42. Mientras tanto, puedes usar Comentarios del sitio.</p></div>;
  }

  return <div className="remark42-comments">
    {state === "loading" && <div className="remark42-state" role="status">Cargando comentarios de Remark42…</div>}
    {state === "error" && <div className="remark42-state remark42-state--error" role="alert">Remark42 no pudo cargar. Verifica el host HTTPS, el site ID y la configuración de dominios confiables.</div>}
    <div ref={nodeRef} className="remark42-widget" aria-label="Comentarios de Remark42" />
    <noscript>Activa JavaScript para ver los comentarios de Remark42.</noscript>
  </div>;
}
