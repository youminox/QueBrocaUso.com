import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto`,
  description: `Datos identificativos del titular legal de ${SITE_DOMAIN} y canales oficiales de contacto.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
  robots: { index: true, follow: true },
};

export default function AvisoLegalPage() {
  return (
    <section className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
          Información Legal y Contacto
        </span>
        <h1 className="mt-3 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
          Aviso Legal y Contacto — {SITE_DOMAIN}
        </h1>
        <div className="prose-qbu mt-6 rounded-3xl border border-[#e4d8c8] bg-white p-6 sm:p-10">
          <ul>
            <li>
              <strong>Sitio web:</strong> {SITE_DOMAIN} ({SITE_URL})
            </li>
            <li>
              <strong>Propietario legal y responsable editorial:</strong>{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#b44813] underline">
                {LEGAL_OWNER.name}
              </Link>
            </li>
            <li>
              <strong>Domicilio:</strong> {LEGAL_OWNER.address}
            </li>
            <li>
              <strong>Correo electrónico de contacto:</strong>{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#b44813] underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
          </ul>
          <p>
            Para comunicaciones editoriales, reportes técnicos, solicitudes de rectificación o
            asuntos legales relacionados con {SITE_DOMAIN}, puedes escribirnos directamente a{" "}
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
