import React, { useEffect, useState } from "react";
import { createDisqusConfig, DISQUS_EMBED_SCRIPT_ID, DISQUS_SHORTNAME } from "@shared/disqus";

type DisqusApi = {
  reset: (options: { reload: boolean; config: () => void }) => void;
};

declare global {
  interface Window {
    DISQUS?: DisqusApi;
    disqus_config?: () => void;
  }
}

export function getDisqusShortname() {
  return DISQUS_SHORTNAME;
}

export default function DisqusComments({ identifier, title }: { identifier: string; title: string }) {
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">(DISQUS_SHORTNAME ? "loading" : "idle");

  useEffect(() => {
    if (!DISQUS_SHORTNAME) return;
    const pageUrl = `${window.location.origin}/comunidad`;
    const config = createDisqusConfig({ identifier, title, url: pageUrl });
    window.disqus_config = config;
    setState("loading");

    if (window.DISQUS) {
      try {
        window.DISQUS.reset({ reload: true, config });
        setState("ready");
      } catch {
        setState("error");
      }
      return;
    }

    const existing = document.getElementById(DISQUS_EMBED_SCRIPT_ID);
    const script = existing instanceof HTMLScriptElement ? existing : document.createElement("script");
    script.id = DISQUS_EMBED_SCRIPT_ID;
    script.src = `https://${DISQUS_SHORTNAME}.disqus.com/embed.js`;
    script.async = true;
    script.setAttribute("data-timestamp", String(Date.now()));
    script.onload = () => setState("ready");
    script.onerror = () => setState("error");
    if (!existing) (document.head || document.body).appendChild(script);

    const timeout = window.setTimeout(() => setState(current => current === "loading" ? "error" : current), 10000);
    return () => window.clearTimeout(timeout);
  }, [identifier, title]);

  if (!DISQUS_SHORTNAME) {
    return <div className="disqus-state disqus-state--setup" role="status"><strong>Disqus está listo para configurarse.</strong><p>Falta definir el shortname del foro en <code>VITE_DISQUS_SHORTNAME</code>. Mientras tanto puedes volver a Comentarios del sitio.</p></div>;
  }

  return <div className="disqus-comments">
    {state === "loading" && <div className="disqus-state" role="status">Cargando comentarios de Disqus…</div>}
    {state === "error" && <div className="disqus-state disqus-state--error" role="alert">Disqus no pudo cargar. Verifica el shortname y los dominios autorizados en Disqus.</div>}
    <div id="disqus_thread" aria-label="Comentarios de Disqus" />
    <noscript>Activa JavaScript para ver los comentarios de Disqus.</noscript>
  </div>;
}
