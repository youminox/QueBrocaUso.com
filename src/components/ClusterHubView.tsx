import Link from "next/link";
import { SUBTYPE_LABELS, type ArticleCardDTO } from "@/lib/types";
import { CLUSTERS, getClusterById, ITEMS_PER_HUB_PAGE } from "@/lib/site";

export default function ClusterHubView({
  title,
  eyebrow,
  description,
  articles,
  currentPage,
  basePath,
  activeClusterId,
}: {
  title: string;
  eyebrow: string;
  description: string;
  articles: ArticleCardDTO[];
  currentPage: number;
  basePath: string;
  activeClusterId?: string;
}) {
  const totalPages = Math.max(1, Math.ceil(articles.length / ITEMS_PER_HUB_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * ITEMS_PER_HUB_PAGE;
  const slice = articles.slice(start, start + ITEMS_PER_HUB_PAGE);

  const pageHref = (p: number) => (p <= 1 ? `${basePath}/` : `${basePath}/pagina/${p}/`);

  return (
    <>
      <section className="juno-stage border-b border-[#d9c7af] py-10 sm:py-14">
        <div className="wrap">
          <nav aria-label="Migas de pan" className="font-mono text-xs text-[#5a4d43]">
            <Link href="/" className="hover:text-[#231c17]">
              Inicio
            </Link>
            <span className="mx-2">/</span>
            <Link href="/guias/" className="hover:text-[#231c17]">
              Guías y Comparativas
            </Link>
            {activeClusterId && (
              <>
                <span className="mx-2">/</span>
                <span className="font-bold text-[#231c17]">{title}</span>
              </>
            )}
          </nav>

          <span className="mt-4 inline-block rounded-full bg-white/80 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
            {eyebrow}
          </span>
          <h1 className="mt-3 font-display text-3xl font-black text-[#231c17] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#3d3128] sm:text-base">
            {description}
          </p>

          {/* Clean HTML Cluster Navigation Pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/guias/"
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                !activeClusterId
                  ? "bg-[#231c17] text-white"
                  : "bg-white/75 text-[#3a3028] hover:bg-white"
              }`}
            >
              Todas las categorías
            </Link>
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  activeClusterId === c.id
                    ? "bg-[#231c17] text-white"
                    : "bg-white/75 text-[#3a3028] hover:bg-white"
                }`}
              >
                {c.icon} {c.shortName}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-12 sm:py-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5a4d43]">
          <p className="font-mono">
            Mostrando <strong>{slice.length}</strong> de <strong>{articles.length}</strong> artículos
            publicados (Página {safePage} de {totalPages})
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {slice.map((a) => {
            const cl = getClusterById(a.cluster);
            const hasPhoto = a.type === "transactional" && a.requiresImage && a.image;
            return (
              <Link
                key={a.slug}
                href={`/${a.slug}/`}
                className="workshop-card spot group flex flex-col overflow-hidden"
                data-reveal=""
              >
                {hasPhoto && a.image && (
                  <div className="relative aspect-[3/2] w-full overflow-hidden border-b border-[#e4d8c8] bg-[#e8d8c3]">
                    <img
                      src={a.image}
                      alt={a.imageAlt || a.title}
                      width={a.imageWidth || 840}
                      height={a.imageHeight || 560}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide ${
                        a.type === "transactional"
                          ? "bg-[#fdebd8] text-[#b44813]"
                          : "bg-[#ede5da] text-[#3a3028]"
                      }`}
                    >
                      {a.type === "transactional" && a.transactionalSubtype
                        ? SUBTYPE_LABELS[a.transactionalSubtype]
                        : "Guía Práctica"}
                    </span>
                    {cl && (
                      <span className="font-mono text-[10px] font-semibold text-[#5a4d43]">
                        {cl.shortName}
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2.5 font-display text-lg font-extrabold leading-snug text-[#231c17] group-hover:text-[#d95d1e] transition-colors">
                    {a.title}
                  </h2>

                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-[#5a4d43]">
                    {a.metaDescription}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[#eee5d9] pt-3 font-mono text-[11px] text-[#5a4d43]">
                    <span>{a.readTime}</span>
                    <span className="font-bold text-[#231c17] group-hover:text-[#d95d1e]">
                      Leer análisis →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Real Crawlable HTML Pagination */}
        {totalPages > 1 && (
          <nav
            aria-label="Paginación de artículos"
            className="mt-10 flex flex-wrap items-center justify-center gap-2"
          >
            {safePage > 1 && (
              <Link
                href={pageHref(safePage - 1)}
                className="rounded-full border border-[#d9c7af] bg-white px-4 py-2 text-xs font-bold text-[#231c17] hover:border-[#231c17]"
              >
                ← Anterior
              </Link>
            )}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={pageHref(p)}
                aria-current={p === safePage ? "page" : undefined}
                className={`flex h-9 w-9 items-center justify-center rounded-full font-mono text-xs font-bold ${
                  p === safePage
                    ? "bg-[#231c17] text-white"
                    : "border border-[#d9c7af] bg-white text-[#231c17] hover:border-[#d95d1e]"
                }`}
              >
                {p}
              </Link>
            ))}
            {safePage < totalPages && (
              <Link
                href={pageHref(safePage + 1)}
                className="rounded-full border border-[#d9c7af] bg-white px-4 py-2 text-xs font-bold text-[#231c17] hover:border-[#231c17]"
              >
                Siguiente →
              </Link>
            )}
          </nav>
        )}
      </section>
    </>
  );
}
