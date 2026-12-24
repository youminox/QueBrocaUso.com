import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones de Uso`,
  description: `Condiciones generales de acceso, uso técnico y responsabilidad del contenido editorial publicado en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
  robots: { index: true, follow: true },
};

export default function TerminosPage() {
  return (
    <section className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
          Condiciones de Uso
        </span>
        <h1 className="mt-3 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
          Términos y Condiciones — {SITE_DOMAIN}
        </h1>
        <div className="prose-qbu mt-6 rounded-3xl border border-[#e4d8c8] bg-white p-6 sm:p-10">
          <p>
            El acceso y navegación por <strong>{SITE_DOMAIN}</strong>, titularidad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#b44813] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address} ·{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
              {LEGAL_OWNER.email}
            </a>
            ), implica la aceptación de los presentes términos.
          </p>
          <h2 className="font-display text-xl font-black text-[#231c17]">
            1. Uso informativo y seguridad en obra/bricolaje
          </h2>
          <p>
            Las guías, tablas de equivalencias broca-taco-tornillo y recomendaciones del buscador
            tienen carácter orientativo. Antes de perforar paredes, techos o estructuras, verifica
            siempre la ausencia de conducciones eléctricas, de gas o agua mediante detector, respeta
            el manual del fabricante de tu herramienta y utiliza equipo de protección individual
            (gafas de seguridad, mascarilla contra polvo y protección auditiva).
          </p>
          <h2 className="font-display text-xl font-black text-[#231c17]">
            2. Precios y disponibilidad en terceros
          </h2>
          <p>
            Los rangos de precios mostrados son orientativos y pueden variar en Amazon.es o
            Amazon.com sin previo aviso. La compraventa se realiza exclusivamente en la plataforma
            del vendedor externo.
          </p>
          <h2 className="font-display text-xl font-black text-[#231c17]">
            3. Propiedad intelectual
          </h2>
          <p>
            Los textos, tablas estructuradas, diseño, código y recursos gráficos originales de{" "}
            {SITE_DOMAIN} pertenecen a {LEGAL_OWNER.name}. Las marcas comerciales citadas (Bosch,
            DeWalt, Makita, Milwaukee, Black+Decker, Fischer, Alpen, Rubi, Wolfcraft, Einhell,
            entre otras) pertenecen a sus respectivos propietarios.
          </p>
        </div>
      </div>
    </section>
  );
}
