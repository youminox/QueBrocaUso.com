import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, getClusterById, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import JunoDrillHero from "@/components/JunoDrillHero";
import DrillBitFinder from "@/components/DrillBitFinder";
import AmazonHomeShowcase from "@/components/AmazonHomeShowcase";
import MaterialDrillMatrix from "@/components/MaterialDrillMatrix";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_DOMAIN} — ¿Qué Broca, Diámetro y Taladro Usar en Cada Material?`,
  },
  description:
    "Buscador interactivo de brocas, tacos y herramientas eléctricas en español. Descubre qué broca usar en hormigón, porcelanato, cerámica, madera, metal o acero inoxidable y compara Bosch, DeWalt, Makita y Milwaukee en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Buscador de Brocas, Tacos y Comparativas de Taladros`,
    description:
      "Elige la broca, el taco y el taladro exactos sin romper azulejos ni quemar puntas. Comparativas técnicas y guías prácticas para España y Latinoamérica.",
  },
};

const MARQUEE_1 = [
  "Porcelanato: SIN percusión · 500 RPM · HEX-9 / Diamante",
  "Hormigón armado: SDS-Plus 4 Filos · Bosch 7X / Milwaukee MX4",
  "Acero Inoxidable: HSS-Co Cobalto 5% · 400 RPM + Aceite de corte",
  "Ladrillo hueco: Taladra sin golpe + Fischer DuoPower",
  "Regla de oro: Diámetro de broca = Medida nominal del taco",
  "Madera y Melamina: Brad-Point 3 puntas · Forstner 35 mm",
];

const MARQUEE_2 = [
  "Bosch Professional GSB & GBH",
  "DeWalt 18V/20V XR & DCF850",
  "Makita LXT DHP484 & HR2470",
  "Milwaukee M18 FUEL & Shockwave",
  "Alpen · Rubi · Fischer · Wolfcraft",
  "Black+Decker · Einhell Power X-Change",
  "Amazon España (charlielingan-21) · USA & Latam (charlielingan-20)",
];

const HOME_FAQS = [
  {
    q: "¿Cómo sé si debo activar o quitar la percusión del taladro?",
    a: "Activa la percusión únicamente en hormigón, concreto macizo, piedra natural o ladrillo macizo. Desactívala siempre al perforar porcelanato, azulejos cerámicos, vidrio, madera, metal, acero inoxidable, pladur/tablaroca y ladrillo hueco (para no reventar las cámaras interiores del tabique).",
  },
  {
    q: "¿Qué diámetro de broca necesito para cada taco de pared?",
    a: "La regla exacta es 1 a 1: el diámetro de la broca debe coincidir con la medida nominal del taco (broca de 6 mm para taco de 6 mm, broca de 8 mm para taco de 8 mm). Si perforas 1 mm más grande, el taco girará sin expandir y perderá capacidad de carga.",
  },
  {
    q: "¿Cuándo necesito un rotomartillo SDS-Plus en lugar de un taladro percutor normal?",
    a: "Un taladro percutor convencional usa percusión mecánica por discos estriados y sirve para ladrillo, bloque y agujeros ocasionales de 6–8 mm en hormigón. Si vas a perforar hormigón armado de techo o viga de forma habitual, o necesitas diámetros de 10–20 mm, un rotomartillo electroneumático SDS-Plus (como Bosch GBH 2-26 F o Makita HR2470) perfora en segundos sin esfuerzo.",
  },
  {
    q: "¿Los productos recomendados se pueden comprar tanto en España como en Latinoamérica?",
    a: "Sí. Detectamos tu región automáticamente (o puedes cambiarla arriba con un clic) para mostrarte disponibilidad directa en Amazon España (amazon.es) o en Amazon Estados Unidos y Latinoamérica (amazon.com) con modelos equivalentes de Bosch, DeWalt, Makita, Milwaukee, Fischer y Wolfcraft.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  // STRICT RULE: EXCLUSIVELY the transactional articles with verified local < 100 KB .webp photos
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);
  const publishedSlugs = published.map((a) => a.slug);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.publicName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. MotionSites Juno-Inspired Hero Stage */}
      <JunoDrillHero publishedCount={published.length} />

      {/* 2. Dual-Direction 60fps Marquee (prunex1.com engine) */}
      <div className="relative border-b border-[#e4d8c8] bg-white py-5">
        <div className="marquee">
          {[0, 1].map((k) => (
            <div
              key={k}
              className="marquee-track font-display text-sm font-extrabold text-[#231c17]"
              aria-hidden={k === 1}
            >
              {MARQUEE_1.map((t) => (
                <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="h-2 w-2 rotate-45 rounded-[2px] bg-[#d95d1e]" />
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="marquee reverse mt-2.5" aria-hidden="true">
          {[0, 1].map((k) => (
            <div
              key={k}
              className="marquee-track font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#8c4319]"
            >
              {MARQUEE_2.map((t) => (
                <span key={t} className="flex items-center gap-3 whitespace-nowrap">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Interactive Drill Bit & Wall-Plug Finder */}
      <section className="wrap py-12 sm:py-16" data-reveal="">
        <DrillBitFinder publishedSlugs={publishedSlugs} compact />
      </section>

      {/* 3b. Live Amazon ES Showcase — Flagship Drill Bit Sets (Bosch, DeWalt, Makita) */}
      <AmazonHomeShowcase />

      {/* 4. MANDATORY HOME VISUAL GALLERY — 100% REAL .WEBP < 100 KB PHOTOS ONLY */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="rankings-amazon"
          className="scroll-mt-24 border-y border-[#e4d8c8] bg-white py-14 sm:py-20"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4" data-reveal="">
              <div className="max-w-2xl">
                <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
                  Rankings y Análisis Destacados en Amazon
                </span>
                <h2 className="mt-2 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
                  Las {featuredWithPhotos.length} comparativas y modelos estrella del taller
                </h2>
                <p className="mt-2 text-sm text-[#5a4d43] sm:text-base">
                  Selección visual con nuestros principales rankings de brocas, taladros percutores,
                  rotomartillos SDS-Plus, tacos y detectores verificados para España y Latinoamérica.
                </p>
              </div>
              <Link
                href="/guias/"
                className="rounded-full border border-[#231c17]/20 bg-[#faf7f2] px-5 py-2.5 text-xs font-extrabold text-[#231c17] transition-colors hover:border-[#d95d1e] hover:text-[#d95d1e]"
              >
                Ver todas las guías ({published.length}) →
              </Link>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => {
                const cl = getClusterById(item.cluster);
                return (
                  <Link
                    key={item.slug}
                    href={`/${item.slug}/`}
                    className="workshop-card spot group flex flex-col overflow-hidden"
                    data-reveal=""
                  >
                    {item.image && (
                      <div className="relative aspect-[3/2] w-full overflow-hidden border-b border-[#eee5d9] bg-[#e8d8c3]">
                        <img
                          src={item.image}
                          alt={item.imageAlt || item.title}
                          width={item.imageWidth || 840}
                          height={item.imageHeight || 560}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {item.transactionalSubtype && (
                          <span className="absolute top-3 left-3 rounded-full bg-[#231c17]/90 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-xs">
                            {SUBTYPE_LABELS[item.transactionalSubtype]}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-4">
                      {cl && (
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b44813]">
                          {cl.icon} {cl.shortName}
                        </span>
                      )}
                      <h3 className="mt-1.5 font-display text-base font-extrabold leading-snug text-[#231c17] group-hover:text-[#d95d1e] transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-[#5a4d43]">
                        {item.metaDescription}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-[#eee5d9] pt-2.5 font-mono text-[10px] text-[#5a4d43]">
                        <span>{item.readTime}</span>
                        <span className="font-bold text-[#231c17] group-hover:text-[#d95d1e]">
                          Ver análisis →
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. Quick Technical Reference Table */}
      <section className="wrap py-14 sm:py-18">
        <MaterialDrillMatrix />
      </section>

      {/* 6. 8 Silos / Thematic Hubs Grid */}
      <section className="border-y border-[#e4d8c8] bg-[#f3e8d8]/55 py-14 sm:py-18">
        <div className="wrap">
          <div className="max-w-2xl" data-reveal="">
            <span className="inline-block rounded-full bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
              8 Especialidades Técnicas
            </span>
            <h2 className="mt-2 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
              Explora por material o tipo de herramienta
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((c) => (
              <Link
                key={c.id}
                href={`/categoria/${c.id}/`}
                className="workshop-card spot group flex flex-col p-5"
                data-reveal=""
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f3e8d8] text-xl">
                    {c.icon}
                  </span>
                  <span className="rounded-full bg-[#faf7f2] px-2.5 py-1 font-mono text-[10px] font-bold text-[#5a4d43]">
                    {countByCluster.get(c.id) || 0} activas
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-extrabold text-[#231c17] group-hover:text-[#d95d1e] transition-colors">
                  {c.name}
                </h3>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#5a4d43]">
                  {c.description}
                </p>
                <p className="mt-4 font-mono text-[11px] font-bold text-[#231c17] group-hover:text-[#d95d1e]">
                  Entrar a la categoría →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section id="guias-tendencia" className="wrap scroll-mt-24 py-14 sm:py-18">
          <div className="flex flex-wrap items-end justify-between gap-4" data-reveal="">
            <div className="max-w-2xl">
              <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
                Técnicas y Bricolaje en Tendencia
              </span>
              <h2 className="mt-2 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
                Guías paso a paso para perforar sin errores
              </h2>
            </div>
            <Link
              href="/guias/"
              className="font-mono text-xs font-bold uppercase tracking-wider text-[#b44813] hover:underline"
            >
              Ver archivo completo →
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredInfos.map((info) => {
              const cl = getClusterById(info.cluster);
              return (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  className="workshop-card spot group flex flex-col p-5"
                  data-reveal=""
                >
                  {cl && (
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b44813]">
                      {cl.icon} {cl.shortName}
                    </span>
                  )}
                  <h3 className="mt-2 font-display text-base font-extrabold leading-snug text-[#231c17] group-hover:text-[#d95d1e]">
                    {info.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-[#5a4d43]">
                    {info.metaDescription}
                  </p>
                  <span className="mt-3 font-mono text-[10px] font-bold text-[#231c17]">
                    {info.readTime} · Leer guía →
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 8. Home FAQs */}
      <section className="border-t border-[#e4d8c8] bg-white py-14 sm:py-18">
        <div className="wrap max-w-4xl">
          <div className="text-center" data-reveal="">
            <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
              Dudas Frecuentes de Taller
            </span>
            <h2 className="mt-2 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
              Preguntas clave antes de taladrar
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {HOME_FAQS.map((f) => (
              <details
                key={f.q}
                className="group rounded-2xl border border-[#e4d8c8] bg-[#faf7f2] p-5 open:border-[#d95d1e]/50 open:bg-white"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-display text-base font-extrabold text-[#231c17]">
                  <span>{f.q}</span>
                  <span className="font-mono text-lg text-[#d95d1e] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#3a3028]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
