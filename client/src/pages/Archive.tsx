import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Loader2, Radio, Search, Tag, X } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export type ArchivePost = {
  bloggerId: string;
  title: string;
  excerpt: string | null;
  labelsJson: string | null;
  contentHtml: string;
  canonicalUrl: string;
  publishedAt: string | number | Date;
};

export function parseLabels(labelsJson: string | null) {
  if (!labelsJson) return [];
  try {
    const parsed = JSON.parse(labelsJson);
    return Array.isArray(parsed)
      ? parsed.filter((label): label is string => typeof label === "string" && label.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
}

export function filterArchivePosts(posts: ArchivePost[], query: string, selectedTag: string) {
  const normalizedQuery = normalize(query.trim());
  const normalizedTag = normalize(selectedTag);
  return posts.filter(post => {
    const labels = parseLabels(post.labelsJson);
    const matchesTag = selectedTag === "all" || labels.some(label => normalize(label) === normalizedTag);
    if (!matchesTag) return false;
    if (!normalizedQuery) return true;
    const searchable = normalize([post.title, post.excerpt ?? "", ...labels].join(" "));
    return searchable.includes(normalizedQuery);
  });
}

export const ARCHIVE_PAGE_SIZE = 12;

export default function Archive() {
  const [page, setPage] = useState(0);
  const [allPosts, setAllPosts] = useState<ArchivePost[]>([]);
  const { data: pagePosts, isLoading, isFetching, isError } = trpc.blogger.posts.useQuery({
    limit: ARCHIVE_PAGE_SIZE,
    offset: page * ARCHIVE_PAGE_SIZE,
  });
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");

  useEffect(() => {
    if (!pagePosts) return;
    setAllPosts(current => {
      if (page === 0) return pagePosts;
      const byId = new Map(current.map(post => [post.bloggerId, post]));
      pagePosts.forEach(post => byId.set(post.bloggerId, post));
      return Array.from(byId.values());
    });
  }, [page, pagePosts]);

  const postsWithLabels = useMemo(() => allPosts.map(post => ({
    post,
    labels: parseLabels(post.labelsJson),
  })), [allPosts]);

  const tags = useMemo(() => {
    const unique = new Map<string, string>();
    postsWithLabels.forEach(({ labels }) => labels.forEach(label => {
      const key = normalize(label);
      if (!unique.has(key)) unique.set(key, label);
    }));
    return Array.from(unique.values()).sort((a, b) => a.localeCompare(b, "es"));
  }, [postsWithLabels]);

  const filteredPosts = useMemo(
    () => filterArchivePosts(postsWithLabels.map(({ post }) => post), query, selectedTag),
    [postsWithLabels, query, selectedTag],
  );

  const hasFilters = query.trim().length > 0 || selectedTag !== "all";
  const hasMore = pagePosts?.length === ARCHIVE_PAGE_SIZE;

  return (
    <main className="archive-page container py-12 md:py-20">
      <header className="archive-page__header">
        <p className="eyebrow"><Radio size={14} /> Archivo sincronizado</p>
        <h1>Entradas de RuitzoLIVE</h1>
        <p className="archive-page__intro">
          Publicaciones importadas desde Blogger. Busca por título o extracto, o explora el archivo por etiquetas.
        </p>
        <Link href="/" className="text-link">← Volver al inicio</Link>
      </header>

      {isLoading && allPosts.length === 0 && (
        <div className="archive-state" role="status"><Loader2 className="animate-spin" size={18} /> Cargando archivo…</div>
      )}
      {isError && allPosts.length === 0 && (
        <div className="archive-state archive-state--error" role="alert">No se pudo cargar el archivo sincronizado. Intenta nuevamente más tarde.</div>
      )}
      {!isLoading && !isError && allPosts.length > 0 && (
        <section className="archive-filters" aria-label="Filtrar entradas">
          <label className="archive-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Buscar en el archivo</span>
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Buscar por título, extracto o etiqueta"
              aria-label="Buscar por título, extracto o etiqueta"
            />
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Limpiar búsqueda"><X size={16} /></button>}
          </label>
          <label className="archive-tag-filter">
            <Tag size={16} aria-hidden="true" />
            <span className="sr-only">Filtrar por etiqueta</span>
            <select value={selectedTag} onChange={event => setSelectedTag(event.target.value)} aria-label="Filtrar por etiqueta">
              <option value="all">Todas las etiquetas</option>
              {tags.map(tag => <option value={tag} key={tag}>{tag}</option>)}
            </select>
          </label>
          <p className="archive-filter-count" aria-live="polite">
            {filteredPosts.length} de {allPosts.length} {allPosts.length === 1 ? "entrada" : "entradas"}
          </p>
          {hasFilters && (
            <button type="button" className="archive-clear" onClick={() => { setQuery(""); setSelectedTag("all"); }}>
              Limpiar filtros
            </button>
          )}
        </section>
      )}
      {!isLoading && !isError && allPosts.length === 0 && (
        <div className="archive-state">Todavía no hay entradas sincronizadas.</div>
      )}
      {!isLoading && !isError && allPosts.length > 0 && filteredPosts.length === 0 && (
        <div className="archive-state archive-state--empty" role="status">
          No encontramos entradas con esos filtros. Prueba otra palabra o selecciona “Todas las etiquetas”.
        </div>
      )}

      <section className="archive-grid" aria-label="Entradas sincronizadas">
        {filteredPosts.map((post: ArchivePost) => {
          const labels = parseLabels(post.labelsJson);
          return (
            <article className="archive-entry" key={post.bloggerId}>
              <div className="archive-entry__meta">
                <time dateTime={new Date(post.publishedAt).toISOString()}>
                  {new Date(post.publishedAt).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" })}
                </time>
                <span>Blogger</span>
              </div>
              <h2>{post.title}</h2>
              {labels.length > 0 && (
                <div className="archive-entry__tags" aria-label="Etiquetas">
                  {labels.map(label => <button type="button" className="archive-tag" key={label} onClick={() => setSelectedTag(label)}>{label}</button>)}
                </div>
              )}
              <div className="archive-entry__body" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
              <a className="archive-entry__source" href={post.canonicalUrl} target="_blank" rel="noreferrer">
                Ver publicación original <ExternalLink size={14} />
              </a>
            </article>
          );
        })}
      </section>
      {!isLoading && !isError && allPosts.length > 0 && (hasMore || isFetching) && (
        <div className="archive-pagination">
          <p aria-live="polite">Mostrando {allPosts.length} entradas cargadas</p>
          <button
            type="button"
            className="archive-load-more"
            onClick={() => setPage(current => current + 1)}
            disabled={isFetching}
          >
            {isFetching ? <><Loader2 size={16} className="animate-spin" /> Cargando…</> : "Cargar más entradas"}
          </button>
        </div>
      )}
    </main>
  );
}
