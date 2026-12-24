import Link from "next/link";
import {
  SUBTYPE_LABELS,
  type ArticleCardDTO,
  type ArticleData,
  type ArticleTable,
} from "@/lib/types";
import { getClusterById, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";
import ReadingProgress from "@/components/ReadingProgress";
import AmazonProductCard from "@/components/AmazonProductCard";

function slugifyHeading(text: string, idx: number): string {
  const base = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `seccion-${idx + 1}`;
}

function DataTable({ table }: { table: ArticleTable }) {
  return (
    <div className="my-6 overflow-x-auto rounded-2xl border border-[#e4d8c8] bg-white shadow-xs">
      <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
        {table.caption && (
          <caption className="border-b border-[#e4d8c8] bg-[#faf7f2] px-4 py-2.5 text-left font-mono text-[11px] font-bold uppercase tracking-wider text-[#5a4d43]">
            {table.caption}
          </caption>
        )}
        <thead>
          <tr className="bg-[#231c17] text-[#faf7f2]">
            {table.headers.map((h) => (
              <th key={h} className="px-4 py-3 font-display text-xs font-bold tracking-wide">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#eee5d9]">
          {table.rows.map((row, rIdx) => (
            <tr key={rIdx} className={rIdx % 2 === 0 ? "bg-white" : "bg-[#faf7f2]"}>
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`px-4 py-3 leading-snug ${
                    cIdx === 0 ? "font-bold text-[#231c17]" : "text-[#3a3028]"
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ArticleLayout({
  article,
  related,
  isPublished,
}: {
  article: ArticleData;
  related: ArticleCardDTO[];
  isPublished: boolean;
}) {
  const cluster = getClusterById(article.cluster);
  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const hasPhoto = Boolean(
    article.type === "transactional" && article.requiresImage && article.image
  );

  const tocItems: { id: string; heading: string }[] = [];
  if (article.comparisonTable) {
    tocItems.push({ id: "tabla-comparativa", heading: "Tabla comparativa rápida" });
  }
  if (article.products && article.products.length > 0 && article.type === "transactional") {
    tocItems.push({
      id: "modelos-analizados",
      heading:
        article.transactionalSubtype === "single-product"
          ? "Ficha técnica y alternativas en Amazon"
          : "Modelos recomendados y análisis individual",
    });
  }
  article.sections.forEach((sec, idx) => {
    const secId = sec.id || slugifyHeading(sec.heading, idx);
    if ((sec.level ?? 2) === 2) {
      tocItems.push({ id: secId, heading: sec.heading });
    }
  });
  if (article.buyersGuide) {
    tocItems.push({ id: "guia-de-compra", heading: article.buyersGuide.heading });
  }
  if (article.faqs && article.faqs.length > 0) {
    tocItems.push({ id: "preguntas-frecuentes", heading: "Preguntas frecuentes" });
  }

  // Clean JSON-LD: BreadcrumbList + Article + ItemList (NEVER fake AggregateRating or spam FAQPage)
  const jsonLdGraph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
        ...(cluster
          ? [
              {
                "@type": "ListItem",
                position: 2,
                name: cluster.name,
                item: `${SITE_URL}/categoria/${cluster.id}/`,
              },
            ]
          : []),
        {
          "@type": "ListItem",
          position: cluster ? 3 : 2,
          name: article.title,
          item: canonicalUrl,
        },
      ],
    },
    {
      "@type": "Article",
      headline: article.title,
      description: article.metaDescription,
      mainEntityOfPage: canonicalUrl,
      inLanguage: "es",
      datePublished: article.releaseAt,
      dateModified: article.updatedAt || article.releaseAt,
      ...(hasPhoto && article.image ? { image: `${SITE_URL}${article.image}` } : {}),
      author: {
        "@type": "Person",
        name: LEGAL_OWNER.name,
        alternateName: LEGAL_OWNER.publicName,
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
      },
    },
  ];

  if (article.type === "transactional" && article.products && article.products.length >= 2) {
    jsonLdGraph.push({
      "@type": "ItemList",
      name: article.title,
      itemListElement: article.products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ "@context": "https://schema.org", "@graph": jsonLdGraph }),
        }}
      />

      {/* Dual-Variant Editorial Header Band: Warm Juno Sandstone (With Photo vs Clean Typographic Technical Header) */}
      <section className="juno-stage border-b border-[#d9c7af] py-10 sm:py-14">
        <div className="wrap relative z-10">
          <nav
            aria-label="Migas de pan"
            className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-[#5a4d43]"
          >
            <Link href="/" className="hover:text-[#231c17] transition-colors">
              Inicio
            </Link>
            <span>/</span>
            {cluster && (
              <>
                <Link
                  href={`/categoria/${cluster.id}/`}
                  className="hover:text-[#231c17] transition-colors"
                >
                  {cluster.shortName}
                </Link>
                <span>/</span>
              </>
            )}
            <span className="truncate font-bold text-[#231c17]">{article.primaryKeyword}</span>
          </nav>

          <div className={`mt-5 grid items-center gap-8 ${hasPhoto ? "lg:grid-cols-12" : ""}`}>
            <div className={hasPhoto ? "lg:col-span-7" : "max-w-4xl"}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#231c17] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  {article.type === "transactional" && article.transactionalSubtype
                    ? SUBTYPE_LABELS[article.transactionalSubtype]
                    : "Guía Técnica"}
                </span>
                {cluster && (
                  <span className="rounded-full bg-white/80 px-3 py-1 font-mono text-[11px] font-bold text-[#b44813]">
                    {cluster.icon} {cluster.shortName}
                  </span>
                )}
                {!isPublished && (
                  <span className="rounded-full bg-amber-900/15 px-3 py-1 font-mono text-[10px] font-bold text-[#231c17]">
                    Programado · {article.releaseAt}
                  </span>
                )}
              </div>

              <h1 className="mt-4 font-display text-3xl font-black tracking-tight text-[#231c17] sm:text-4xl lg:text-[2.75rem]">
                {article.title}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#3d3128] sm:text-base">
                {article.metaDescription}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-xs text-[#5a4d43]">
                <span>
                  Por{" "}
                  <Link
                    href="/carlos-eden-lingan-borja/"
                    className="font-bold text-[#231c17] underline decoration-[#d95d1e] underline-offset-2"
                  >
                    {LEGAL_OWNER.publicName} · Equipo Técnico
                  </Link>
                </span>
                <span>·</span>
                <time dateTime={article.releaseAt}>Actualizado: {article.releaseAt}</time>
                <span>·</span>
                <span>{article.readTime}</span>
              </div>

              {/* Clean Typographic Technical Specs Bar for Non-Photo Articles */}
              {!hasPhoto && article.drillSpecBadge && (
                <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {article.drillSpecBadge.materialTarget && (
                    <div className="rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2.5 backdrop-blur-xs">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b44813]">
                        Material objetivo
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#231c17]">
                        {article.drillSpecBadge.materialTarget}
                      </p>
                    </div>
                  )}
                  {article.drillSpecBadge.recommendedBit && (
                    <div className="rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2.5 backdrop-blur-xs">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b44813]">
                        Broca / Herramienta
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#231c17]">
                        {article.drillSpecBadge.recommendedBit}
                      </p>
                    </div>
                  )}
                  {article.drillSpecBadge.rpmAndMode && (
                    <div className="rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2.5 backdrop-blur-xs">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b44813]">
                        RPM y Percusión
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#231c17]">
                        {article.drillSpecBadge.rpmAndMode}
                      </p>
                    </div>
                  )}
                  {article.drillSpecBadge.plugMatch && (
                    <div className="rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2.5 backdrop-blur-xs">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b44813]">
                        Taco / Anclaje
                      </p>
                      <p className="mt-0.5 text-xs font-extrabold text-[#231c17]">
                        {article.drillSpecBadge.plugMatch}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {hasPhoto && article.image && (
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-3xl border-[6px] border-white bg-[#231c17] shadow-2xl">
                  <img
                    src={article.image}
                    alt={article.imageAlt || article.title}
                    width={article.imageWidth || 840}
                    height={article.imageHeight || 560}
                    className="h-auto w-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Sidebar */}
      <article className="wrap py-10 sm:py-14">
        {/* Mandatory Affiliate Transparency Disclosure Near Top */}
        <div className="mb-8 rounded-2xl border border-[#e4d8c8] bg-white px-4 py-3 text-xs text-[#5a4d43]">
          <strong className="text-[#231c17]">Transparencia editorial:</strong> Como Afiliado de
          Amazon, QueBrocaUso.com obtiene comisiones por compras cualificadas realizadas a través de
          los enlaces verificados a Amazon.es y Amazon.com, sin coste adicional para ti.{" "}
          <Link href="/aviso-afiliados-amazon/" className="font-bold text-[#b44813] underline">
            Ver aviso completo
          </Link>
          .
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Primary Column */}
          <div className="lg:col-span-8">
            {/* Direct Answer / Featured Snippet Box */}
            <div className="rounded-2xl border-l-4 border-[#d95d1e] bg-white p-5 shadow-xs sm:p-6">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
                {article.type === "transactional"
                  ? "Veredicto Rápido y Clave de Compra"
                  : "Respuesta Directa de Taller"}
              </p>
              <p className="mt-2 text-base font-medium leading-relaxed text-[#231c17]">
                {article.directAnswer}
              </p>
            </div>

            {/* Mobile TOC */}
            {tocItems.length > 0 && (
              <nav
                aria-label="Tabla de contenidos"
                className="mt-6 rounded-2xl border border-[#e4d8c8] bg-[#f6eee2]/60 p-5 lg:hidden"
              >
                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5a4d43]">
                  Índice de contenidos
                </p>
                <ol className="mt-2.5 space-y-1.5 text-xs font-semibold text-[#231c17]">
                  {tocItems.map((item, idx) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className="hover:text-[#d95d1e]">
                        {idx + 1}. {item.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            {/* Quick Comparison Table Above the Fold */}
            {article.comparisonTable && (
              <section id="tabla-comparativa" className="mt-9 scroll-mt-24">
                <h2 className="font-display text-2xl font-black text-[#231c17] sm:text-3xl">
                  Tabla comparativa rápida
                </h2>
                <DataTable table={article.comparisonTable} />
              </section>
            )}

            {/* Transactional Product Cards Near Top */}
            {article.type === "transactional" &&
              article.products &&
              article.products.length > 0 && (
                <section id="modelos-analizados" className="mt-10 scroll-mt-24">
                  <h2 className="font-display text-2xl font-black text-[#231c17] sm:text-3xl">
                    {article.transactionalSubtype === "single-product"
                      ? "Ficha técnica y alternativas directas en Amazon"
                      : article.transactionalSubtype === "vs-comparison"
                      ? "Los modelos enfrentados cara a cara en Amazon"
                      : "Modelos recomendados y análisis individual"}
                  </h2>
                  {article.products.map((prod, idx) => (
                    <AmazonProductCard key={prod.name} product={prod} index={idx} />
                  ))}
                </section>
              )}

            {/* Structured Editorial Sections */}
            <div className="prose-qbu mt-10 space-y-9">
              {article.sections.map((sec, idx) => {
                const secId = sec.id || slugifyHeading(sec.heading, idx);
                const HeadingTag = sec.level === 3 ? "h3" : "h2";
                return (
                  <section key={secId} id={secId} className="scroll-mt-24">
                    <HeadingTag
                      className={
                        sec.level === 3
                          ? "mb-3 font-display text-xl font-extrabold text-[#231c17]"
                          : "mb-3 font-display text-2xl font-black text-[#231c17] sm:text-3xl"
                      }
                    >
                      {sec.heading}
                    </HeadingTag>

                    {sec.paragraphs?.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}

                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul>
                        {sec.bullets.map((b, bIdx) => (
                          <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    )}

                    {sec.callout && (
                      <div className="my-5 rounded-2xl border border-[#f59e0b]/40 bg-[#fef8eb] p-4 sm:p-5">
                        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
                          💡 {sec.callout.label}
                        </p>
                        <p className="!mb-0 mt-1.5 text-sm text-[#231c17]">{sec.callout.text}</p>
                      </div>
                    )}

                    {sec.table && <DataTable table={sec.table} />}
                  </section>
                );
              })}
            </div>

            {/* Contextual Amazon Recommendation on Informational Pages */}
            {article.type === "informational" &&
              article.products &&
              article.products.length > 0 && (
                <section className="mt-10 scroll-mt-24">
                  <h2 className="font-display text-2xl font-black text-[#231c17]">
                    Herramienta o broca recomendada para este trabajo
                  </h2>
                  {article.products.map((prod) => (
                    <AmazonProductCard key={prod.name} product={prod} />
                  ))}
                </section>
              )}

            {/* Buyer's Guide Section */}
            {article.buyersGuide && (
              <section
                id="guia-de-compra"
                className="prose-qbu mt-10 scroll-mt-24 rounded-2xl border border-[#e4d8c8] bg-white p-6 sm:p-8"
              >
                <h2 className="mb-3 font-display text-2xl font-black text-[#231c17] sm:text-3xl">
                  {article.buyersGuide.heading}
                </h2>
                {article.buyersGuide.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </section>
            )}

            {/* FAQs Accordion */}
            {article.faqs && article.faqs.length > 0 && (
              <section id="preguntas-frecuentes" className="mt-10 scroll-mt-24">
                <h2 className="font-display text-2xl font-black text-[#231c17] sm:text-3xl">
                  Preguntas frecuentes
                </h2>
                <div className="mt-4 space-y-3">
                  {article.faqs.map((faq) => (
                    <details
                      key={faq.question}
                      className="group rounded-2xl border border-[#e4d8c8] bg-white p-5 open:border-[#d95d1e]/50"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-base font-extrabold text-[#231c17]">
                        <span>{faq.question}</span>
                        <span className="font-mono text-lg text-[#d95d1e] transition-transform group-open:rotate-45">
                          +
                        </span>
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-[#3a3028]">{faq.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* E-E-A-T Editorial Methodology & Author Box */}
            <section className="mt-10 rounded-2xl border border-[#d9c7af] bg-[#f6eee2] p-6">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
                Cómo evaluamos en {SITE_NAME}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#3a3028]">
                Nuestras comparativas y tablas de equivalencia contrastan fichas técnicas oficiales
                de fabricantes (Bosch, DeWalt, Makita, Milwaukee, Alpen, Rubi, Fischer y Wolfcraft),
                normativas DIN de afilado, rangos reales de RPM y disponibilidad real en Amazon
                España y Amazon USA/Latam. Responsable editorial:{" "}
                <Link
                  href="/carlos-eden-lingan-borja/"
                  className="font-bold text-[#231c17] underline"
                >
                  {LEGAL_OWNER.name} ({LEGAL_OWNER.publicName})
                </Link>
                .{" "}
                <Link href="/sobre-nosotros/" className="font-bold text-[#b44813] underline">
                  Ver metodología editorial →
                </Link>
              </p>
            </section>
          </div>

          {/* Sticky Sidebar (Desktop TOC + Finder Promo + Dynamic Published Related Links) */}
          <aside className="space-y-6 lg:col-span-4">
            {tocItems.length > 0 && (
              <div className="sticky top-22 space-y-6">
                <nav
                  aria-label="Índice del artículo"
                  className="hidden rounded-2xl border border-[#e4d8c8] bg-white p-5 lg:block"
                >
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
                    En esta guía
                  </p>
                  <ol className="mt-3 space-y-2 text-xs font-semibold text-[#3a3028]">
                    {tocItems.map((item, idx) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="block rounded-lg px-2 py-1 transition-colors hover:bg-[#faf7f2] hover:text-[#d95d1e]"
                        >
                          {idx + 1}. {item.heading}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>

                <div className="rounded-2xl bg-[#231c17] p-5 text-[#faf7f2]">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#f59e0b]">
                    Herramienta Gratuita
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-black text-white">
                    ¿Dudas con tu diámetro o taco?
                  </h3>
                  <p className="mt-1.5 text-xs text-[#e8d8c3]">
                    Usa nuestro Buscador Interactivo para combinar material, taladro y peso a
                    colgar en 5 segundos.
                  </p>
                  <Link
                    href="/buscador/"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#f59e0b] px-4 py-2.5 text-xs font-extrabold text-[#231c17] transition-colors hover:bg-[#fbbf24]"
                  >
                    Abrir Buscador de Brocas →
                  </Link>
                </div>

                {related.length > 0 && (
                  <div className="rounded-2xl border border-[#e4d8c8] bg-white p-5">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5a4d43]">
                      Guías y Rankings Relacionados
                    </p>
                    <ul className="mt-3 divide-y divide-[#eee5d9]">
                      {related.map((rel) => (
                        <li key={rel.slug} className="py-2.5 first:pt-0 last:pb-0">
                          <Link
                            href={`/${rel.slug}/`}
                            className="group block text-xs font-bold leading-snug text-[#231c17] hover:text-[#d95d1e]"
                          >
                            {rel.title}
                            <span className="mt-0.5 block font-mono text-[10px] font-normal text-[#5a4d43]">
                              {rel.type === "transactional" && rel.transactionalSubtype
                                ? SUBTYPE_LABELS[rel.transactionalSubtype]
                                : "Guía Práctica"}{" "}
                              · {rel.readTime}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </article>
    </>
  );
}
