import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial`,
  description: `Conoce cómo investigamos, comparamos y evaluamos brocas, tacos, taladros percutores y rotomartillos en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
  robots: { index: true, follow: true },
};

export default function SobreNosotrosPage() {
  return (
    <section className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
          Metodología E-E-A-T · {SITE_DOMAIN}
        </span>
        <h1 className="mt-3 font-display text-3xl font-black text-[#231c17] sm:text-5xl">
          Sobre {SITE_NAME} y Cómo Evaluamos los Productos
        </h1>

        <div className="prose-qbu mt-8 space-y-6 rounded-3xl border border-[#e4d8c8] bg-white p-6 sm:p-10">
          <p>
            <strong>{SITE_DOMAIN}</strong> es una guía técnica independiente en español dedicada a
            la perforación, brocas, tacos, taladros percutores, rotomartillos, atornilladores de
            impacto y bricolaje doméstico o profesional. El sitio es propiedad legal de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#b44813] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            (Lima, Peru ·{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
              {LEGAL_OWNER.email}
            </a>
            ).
          </p>

          <h2 className="font-display text-2xl font-black text-[#231c17]">
            Cómo investigamos y evaluamos cada broca y herramienta
          </h2>
          <ul>
            <li>
              <strong>Fichas técnicas y normas DIN:</strong> Contrastamos especificaciones reales de
              cada fabricante (Bosch, DeWalt, Makita, Milwaukee, Alpen, Rubi, Fischer, Wolfcraft,
              Black+Decker y Einhell), incluyendo tipo de carburo, porcentaje de cobalto (M35/M42),
              par de apriete real en Nm, energía de impacto en julios (J) y compatibilidad de
              baterías.
            </li>
            <li>
              <strong>Compatibilidad material + herramienta + taco:</strong> No recomendamos
              productos en abstracto: cada ficha explica cuándo desactivar la percusión, qué rango
              de RPM evita quemar el filo y qué taco corresponde a cada diámetro y tipo de pared.
            </li>
            <li>
              <strong>Disponibilidad real para España y Latinoamérica:</strong> Revisamos modelos
              vigentes con repuestos y baterías accesibles tanto en Amazon España (`amazon.es`) como
              en Amazon Estados Unidos y Latinoamérica (`amazon.com`).
            </li>
            <li>
              <strong>Pros y contras honestos:</strong> Señalamos limitaciones reales (por ejemplo,
              cuando un kit se vende sin baterías o cuando un taladro percutor doméstico no basta
              para hormigón armado duro).
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
