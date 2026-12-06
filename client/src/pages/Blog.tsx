import React, { useEffect } from "react";
import { ArrowUpRight, CalendarDays, Rss } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import BrandMark from "@/components/BrandMark";
import { trpc } from "@/lib/trpc";

function formatPublished(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "long" }).format(date);
}

export default function Blog() {
  const posts = trpc.blogger.posts.useQuery();

  useEffect(() => {
    document.title = "Blog — RuitzoLIVE";
  }, []);

  return (
    <div className="site-shell blog-page">
      <a className="skip-link" href="#blog-main">Saltar a los artículos</a>
      <header className="masthead">
        <div className="masthead__utility"><span>RUITZO LIVE / BLOG 001</span><span>PUBLICACIONES DESDE BLOGGER</span></div>
        <div className="masthead__main">
          <a href="/" className="brand" aria-label="RuitzoLIVE inicio"><BrandMark /><span>Ruitzo<span>LIVE</span></span></a>
          <nav className="masthead__nav masthead__nav--static" aria-label="Navegación principal">
            <a href="/">Archivo</a><a className="is-active" href="/blog" aria-current="page">Blog</a><a href="/media">Media</a><a href="/redes">Redes</a><a href="/comunidad">Comunidad</a>
          </nav>
          <a className="masthead__cta" href="/">Volver al archivo <ArrowUpRight size={16} /></a>
        </div>
      </header>

      <main id="blog-main">
        <section className="blog-hero" aria-labelledby="blog-title">
          <div className="blog-hero__copy">
            <p className="section-kicker"><span className="register-dot" /> RUITZO / PUBLICACIONES</p>
            <h1 id="blog-title">El blog<br /><em>completo.</em></h1>
            <p>Una página dedicada exclusivamente a las publicaciones públicas de RuitzoLIVE en Blogger. Aquí se conserva el orden y el enlace original de cada entrada.</p>
          </div>
          <div className="blog-hero__mark" aria-hidden="true">ATOM<br /><span>01</span></div>
        </section>

        <section className="blog-feed" aria-labelledby="blog-feed-title">
          <div className="blog-feed__heading">
            <div><p className="section-kicker"><span className="register-dot" /> BLOGGER / FEED PÚBLICO</p><h2 id="blog-feed-title">Todas las entradas</h2></div>
            <a className="blog-feed__atom" href="/feeds/posts/default" type="application/atom+xml"><Rss size={15} /> Feed Atom</a>
          </div>

          {posts.isLoading && <div className="blog-state" role="status">Cargando publicaciones…</div>}
          {posts.isError && <div className="blog-state blog-state--error" role="alert">No se pudo actualizar el archivo de Blogger. Puedes volver a intentarlo más tarde.</div>}
          {posts.data && posts.data.posts.length === 0 && <div className="blog-state">No hay publicaciones públicas disponibles.</div>}
          {posts.data && posts.data.posts.length > 0 && (
            <div className="blog-list">
              {posts.data.posts.map((post, index) => (
                <article className="blog-entry" key={post.id}>
                  <div className="blog-entry__index">{String(index + 1).padStart(2, "0")}</div>
                  <div className="blog-entry__body">
                    <div className="blog-entry__meta"><CalendarDays size={14} /> <time dateTime={post.published}>{formatPublished(post.published)}</time><span>{post.author}</span></div>
                    <h3>{post.title}</h3>
                    <p>{post.summary || "Publicación de RuitzoLIVE en Blogger."}</p>
                    <a className="blog-entry__link" href={post.url} target="_blank" rel="noreferrer">Leer publicación original <ArrowUpRight size={15} /></a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <SiteFooter description="El archivo también vive en Blogger." />
    </div>
  );
}
