import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon`,
  description: `Divulgación oficial de participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon para España (amazon.es) y USA/Latinoamérica (amazon.com).`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
  robots: { index: true, follow: true },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
          Transparencia Comercial
        </span>
        <h1 className="mt-3 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
          Aviso de Afiliados de Amazon — {SITE_DOMAIN}
        </h1>
        <div className="prose-qbu mt-6 rounded-3xl border border-[#e4d8c8] bg-white p-6 sm:p-10">
          <p>
            <strong>En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>
          </p>
          <p>
            <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#b44813] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), participa en el Programa de Afiliados de Amazon EU
            (`amazon.es`) y en el Programa de Afiliados de Amazon Services LLC (`amazon.com`).
          </p>
          <p>
            Cuando haces clic en un botón o enlace hacia Amazon dentro de nuestras comparativas,
            guías o buscador de brocas y realizas una compra, podemos percibir una pequeña comisión
            publicitaria <strong>sin ningún coste adicional para ti</strong>. El precio, envío y
            garantía son gestionados íntegramente por Amazon y los vendedores correspondientes.
          </p>
          <p>
            Amazon y el logotipo de Amazon son marcas comerciales de Amazon.com, Inc. o de sus
            filiales. Para cualquier consulta puedes escribir a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#b44813] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
