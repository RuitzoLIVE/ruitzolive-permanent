export const getCopyrightYear = (date = new Date()) => date.getFullYear();

type SiteFooterProps = {
  description?: string;
  backHref?: string;
  backLabel?: string;
};

export default function SiteFooter({
  description = "El archivo también se escucha.",
  backHref = "/",
  backLabel = "Volver al archivo ↑",
}: SiteFooterProps) {
  const currentYear = getCopyrightYear();

  return (
    <footer className="footer">
      <div className="footer__brand">
        <img src="/manus-storage/ruitzolive-mark_df40bd4d.png" alt="" />
        <span>RuitzoLIVE</span>
      </div>
      <p>{description}</p>
      <div className="footer__legal">
        <small>Ruitzo Studios Media ©{currentYear}</small>
        <a href={backHref}>{backLabel}</a>
      </div>
    </footer>
  );
}
