import { ExternalLink, Loader2, Radio } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Archive() {
  const { data: posts, isLoading, isError } = trpc.blogger.posts.useQuery({ limit: 500 });

  return (
    <main className="archive-page container py-12 md:py-20">
      <header className="archive-page__header">
        <p className="eyebrow"><Radio size={14} /> Archivo sincronizado</p>
        <h1>Entradas de RuitzoLIVE</h1>
        <p className="archive-page__intro">
          Publicaciones importadas desde Blogger. La URL original se conserva como fuente y cada entrada se identifica una sola vez.
        </p>
        <Link href="/" className="text-link">← Volver al inicio</Link>
      </header>

      {isLoading && (
        <div className="archive-state" role="status"><Loader2 className="animate-spin" size={18} /> Cargando archivo…</div>
      )}
      {isError && (
        <div className="archive-state archive-state--error" role="alert">No se pudo cargar el archivo sincronizado. Intenta nuevamente más tarde.</div>
      )}
      {!isLoading && !isError && (!posts || posts.length === 0) && (
        <div className="archive-state">Todavía no hay entradas sincronizadas.</div>
      )}

      <section className="archive-grid" aria-label="Entradas sincronizadas">
        {posts?.map(post => (
          <article className="archive-entry" key={post.bloggerId}>
            <div className="archive-entry__meta">
              <time dateTime={new Date(post.publishedAt).toISOString()}>
                {new Date(post.publishedAt).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" })}
              </time>
              <span>Blogger</span>
            </div>
            <h2>{post.title}</h2>
            <div className="archive-entry__body" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
            <a className="archive-entry__source" href={post.canonicalUrl} target="_blank" rel="noreferrer">
              Ver publicación original <ExternalLink size={14} />
            </a>
          </article>
        ))}
      </section>
    </main>
  );
}
