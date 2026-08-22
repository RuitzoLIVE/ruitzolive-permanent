import React from "react";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";

type LegalPageProps = {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  children: React.ReactNode;
};

export default function LegalPage({ eyebrow, title, intro, updated, children }: LegalPageProps) {
  return (
    <div className="site-shell legal-page">
      <a className="skip-link" href="#contenido-legal">Saltar al contenido legal</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / DOCUMENTOS</span><span>ARCHIVO 001 / INFORMACIÓN PÚBLICA</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><span>Ruitzo<span>LIVE</span></span></a>
          <nav className="legal-nav" aria-label="Navegación legal"><a href="/terminos-de-servicio">Términos</a><a href="/politica-de-privacidad">Privacidad</a></nav>
          <a className="masthead__cta" href="/"><ArrowLeft size={16} /> Volver al archivo</a>
        </div>
      </header>
      <main id="contenido-legal" className="legal-content">
        <div className="legal-content__meta"><span className="register-dot" /> {eyebrow}<span>Actualizado: {updated}</span></div>
        <h1>{title}</h1>
        <p className="legal-content__intro">{intro}</p>
        <div className="legal-content__notice"><ShieldCheck size={18} /><span>Documento público de RuitzoLIVE. Si algo no refleja tu experiencia en el sitio, utiliza los canales sociales del pie de página para comunicarlo.</span></div>
        <div className="legal-content__body">{children}</div>
        <div className="legal-content__switcher" aria-label="Documentos legales"><a href="/terminos-de-servicio">Condiciones del Servicio <ArrowUpRight size={15} /></a><a href="/politica-de-privacidad">Política de Privacidad <ArrowUpRight size={15} /></a></div>
      </main>
      <SiteFooter description="Información pública para una navegación más clara." backHref="#contenido-legal" backLabel="Volver arriba ↑" />
    </div>
  );
}
