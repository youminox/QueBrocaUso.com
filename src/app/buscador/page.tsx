import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";
import DrillBitFinder from "@/components/DrillBitFinder";
import MaterialDrillMatrix from "@/components/MaterialDrillMatrix";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Buscador Interactivo de Brocas, Diámetros y Tacos`,
  description:
    "Selecciona el material (hormigón, porcelanato, cerámica, madera, acero inoxidable, pladur), tu taladro y la carga a colgar para saber qué broca y taco usar exactamente.",
  alternates: { canonical: `${SITE_URL}/buscador/` },
  robots: { index: true, follow: true },
};

export default function BuscadorPage() {
  const published = getPublishedArticleIndex();
  const publishedSlugs = published.map((a) => a.slug);

  return (
    <>
      <section className="juno-stage border-b border-[#d9c7af] py-10 sm:py-14">
        <div className="wrap">
          <nav aria-label="Migas de pan" className="font-mono text-xs text-[#5a4d43]">
            <Link href="/" className="hover:text-[#231c17]">
              Inicio
            </Link>
            <span className="mx-2">/</span>
            <span className="font-bold text-[#231c17]">Buscador Interactivo</span>
          </nav>
          <span className="mt-4 inline-block rounded-full bg-white/80 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
            Selector Técnico {SITE_DOMAIN}
          </span>
          <h1 className="mt-3 font-display text-3xl font-black text-[#231c17] sm:text-5xl">
            Buscador Interactivo: ¿Qué Broca y Taco Debo Usar?
          </h1>
          <p className="mt-3 max-w-3xl text-sm text-[#3d3128] sm:text-base">
            Combina tu superficie, tu herramienta eléctrica y el peso a fijar para obtener al
            instante la broca exacta, diámetro en milímetros y pulgadas, RPM, modo de percusión y
            modelo recomendado en Amazon.
          </p>
        </div>
      </section>

      <section className="wrap py-10 sm:py-14">
        <DrillBitFinder publishedSlugs={publishedSlugs} />
      </section>

      <section className="wrap pb-16">
        <MaterialDrillMatrix />
      </section>
    </>
  );
}
