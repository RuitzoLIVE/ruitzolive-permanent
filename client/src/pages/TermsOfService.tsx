import React from "react";
import LegalPage from "./LegalPage";

export default function TermsOfService() {
  return (
    <LegalPage
      eyebrow="DOCUMENTO 01 / CONDICIONES"
      title="Condiciones del Servicio"
      updated="22 de agosto de 2026"
      intro="Estas condiciones describen las reglas básicas para visitar y utilizar el sitio editorial RuitzoLIVE, sus páginas públicas, accesos sociales, avisos de contenido y contadores externos."
    >
      <section><h2>1. Sobre este sitio</h2><p>RuitzoLIVE es un archivo editorial personal de publicaciones, clips, reels, música y enlaces de comunidad. El contenido puede cambiar, trasladarse o dejar de estar disponible sin que eso implique una garantía de permanencia de los enlaces externos.</p></section>
      <section><h2>2. Uso permitido</h2><p>Puedes navegar, compartir los enlaces públicos y utilizar las funciones disponibles para fines personales y legítimos. No debes intentar interferir con el funcionamiento del sitio, evadir controles de seguridad, automatizar solicitudes abusivas ni utilizar la identidad de otra persona.</p></section>
      <section><h2>3. Enlaces, embeds y servicios externos</h2><p>El archivo enlaza con plataformas de terceros como Google, Discord, X, Last.fm, YouTube, Instagram, TikTok, Facebook, Twitch y Spotify. Algunas páginas muestran contenido o contadores mediante embeds públicos de livecounts.nl y livecounts.io. Esos servicios pueden cambiar su diseño, disponibilidad, precisión, límites o condiciones sin control de RuitzoLIVE. Cada plataforma tiene sus propias condiciones y políticas; RuitzoLIVE no controla sus cambios, disponibilidad ni contenido.</p></section>
      <section><h2>4. Inicio de sesión</h2><p>El acceso social mediante Google, Discord o Twitch es opcional. El acceso Manus se reserva para la administración autorizada del sitio. Al utilizar un proveedor, autorizas su propio flujo de autenticación y aceptas que RuitzoLIVE reciba únicamente los datos básicos necesarios para crear o mantener tu sesión. No se solicitan contraseñas ni permisos administrativos de los proveedores sociales.</p></section>
      <section><h2>5. Vinculación de cuentas</h2><p>Una persona que ya tenga una sesión pública puede vincular Google, Discord o Twitch desde la sección de cuenta. La vinculación conserva un perfil canónico y evita duplicados; requiere una sesión activa, comprobaciones de seguridad y una identidad que no esté asociada con otro perfil. La desvinculación puede limitarse cuando sea necesaria para conservar un método de acceso válido.</p></section>
      <section><h2>6. Avisos y disponibilidad</h2><p>RuitzoLIVE puede mostrar un aviso público sobre contenido nuevo basado en una entrada editorial real del archivo. El aviso puede cerrarse durante la sesión del navegador. Las publicaciones, contadores y páginas pueden contener errores, quedar temporalmente degradados o interrumpirse. La página de estado comunica disponibilidad observable, pero no constituye una garantía de funcionamiento ininterrumpido ni de exactitud permanente de terceros.</p></section>
      <section><h2>7. Contenido y responsabilidad</h2><p>Las publicaciones y textos se ofrecen con carácter editorial e informativo. Los contadores sociales son referencias servidas por terceros y no deben interpretarse como registros oficiales, compromisos comerciales ni garantía de una cifra concreta. El uso de enlaces externos ocurre bajo las condiciones de sus respectivos proveedores.</p></section>
      <section><h2>8. Cambios</h2><p>Estas condiciones pueden actualizarse cuando cambien las funciones, las integraciones o la forma en que opera RuitzoLIVE. La fecha de actualización aparece al inicio de esta página. El uso posterior del sitio implica la consulta de la versión vigente.</p></section>
      <section><h2>9. Contacto</h2><p>Para comunicar un problema, solicitar una corrección o informar sobre un enlace, utiliza los canales sociales publicados en el pie de página o la página de <a href="/redes">Redes</a>.</p></section>
      <p className="legal-page__draft">Borrador informativo para revisión del responsable del sitio antes de usarlo como documento legal definitivo.</p>
    </LegalPage>
  );
}
