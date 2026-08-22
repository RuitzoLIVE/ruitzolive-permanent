import React from "react";
import LegalPage from "./LegalPage";

export default function TermsOfService() {
  return (
    <LegalPage eyebrow="DOCUMENTO 01 / CONDICIONES" title="Condiciones del Servicio" updated="22 de agosto de 2026" intro="Estas condiciones describen las reglas básicas para visitar y utilizar el sitio editorial RuitzoLIVE, sus páginas públicas y sus accesos sociales.">
      <section><h2>1. Sobre este sitio</h2><p>RuitzoLIVE es un archivo editorial personal de publicaciones, clips, reels, música y enlaces de comunidad. El contenido puede cambiar, trasladarse o dejar de estar disponible sin que eso implique una garantía de permanencia de los enlaces externos.</p></section>
      <section><h2>2. Uso permitido</h2><p>Puedes navegar, compartir los enlaces públicos y utilizar las funciones disponibles para fines personales y legítimos. No debes intentar interferir con el funcionamiento del sitio, evadir controles de seguridad, automatizar solicitudes abusivas ni utilizar la identidad de otra persona.</p></section>
      <section><h2>3. Enlaces y servicios externos</h2><p>El archivo enlaza con plataformas de terceros como Google, Discord, Last.fm, YouTube, Instagram, Twitch y Spotify. Cada plataforma tiene sus propias condiciones. RuitzoLIVE no controla sus cambios, disponibilidad, contenido ni políticas.</p></section>
      <section><h2>4. Inicio de sesión</h2><p>El acceso social mediante Google, Discord o Manus es opcional. Al utilizarlo, autorizas al proveedor elegido a completar su propio flujo de autenticación y aceptas que RuitzoLIVE reciba los datos básicos necesarios para crear o mantener tu sesión. No se solicitan permisos administrativos de Discord para este acceso.</p></section>
      <section><h2>5. Contenido y disponibilidad</h2><p>Las publicaciones y textos se ofrecen con carácter editorial e informativo. Puede haber errores, contenido retirado o interrupciones técnicas. El estado del sitio intenta comunicar la disponibilidad observable de sus componentes, pero no constituye una garantía de funcionamiento ininterrumpido.</p></section>
      <section><h2>6. Cambios</h2><p>Estas condiciones pueden actualizarse cuando cambien las funciones, las integraciones o la forma en que opera RuitzoLIVE. La fecha de actualización aparece al inicio de esta página. El uso posterior del sitio implica la consulta de la versión vigente.</p></section>
      <section><h2>7. Contacto</h2><p>Para comunicar un problema, solicitar una corrección o informar sobre un enlace, utiliza los canales sociales publicados en el pie de página o la página de <a href="/redes">Redes</a>.</p></section>
      <p className="legal-page__draft">Borrador informativo para revisión del responsable del sitio antes de usarlo como documento legal definitivo.</p>
    </LegalPage>
  );
}
