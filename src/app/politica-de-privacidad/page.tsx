import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad`,
  description: `Política de privacidad, tratamiento de datos, cookies, Google AdSense y chat técnico de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
  robots: { index: true, follow: true },
};

export default function PoliticaPrivacidadPage() {
  return (
    <section className="wrap py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
          Protección de Datos
        </span>
        <h1 className="mt-3 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
          Política de Privacidad de {SITE_DOMAIN}
        </h1>
        <div className="prose-qbu mt-6 rounded-3xl border border-[#e4d8c8] bg-white p-6 sm:p-10">
          <p>
            El titular responsable del tratamiento de datos de <strong>{SITE_DOMAIN}</strong> es{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#b44813] underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address}, con correo electrónico oficial{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
          <h2 className="font-display text-xl font-black text-[#231c17]">
            1. Datos recopilados y uso del chat técnico
          </h2>
          <p>
            No exigimos registro de usuario para consultar nuestras guías ni el Buscador Interactivo
            de Brocas. Si utilizas voluntariamente nuestro chat de asesoría online, almacenamos los
            mensajes de la conversación con un identificador anónimo de sesión para ofrecerte
            respuestas coherentes y mejorar la calidad técnica del servicio. Evita introducir datos
            personales sensibles en el chat.
          </p>
          <h2 className="font-display text-xl font-black text-[#231c17]">
            2. Cookies, publicidad (Google AdSense) y afiliados (Amazon)
          </h2>
          <p>
            Guardamos tu preferencia de tienda Amazon (España o USA/Latam) de forma local en tu
            navegador (`localStorage`). Asimismo, terceros proveedores como Google AdSense pueden
            utilizar cookies para mostrar anuncios relevantes, y Amazon utiliza cookies de atribución
            al visitar sus tiendas desde nuestros enlaces patrocinados. Puedes gestionar o bloquear
            cookies desde la configuración de tu navegador.
          </p>
          <h2 className="font-display text-xl font-black text-[#231c17]">
            3. Derechos del usuario
          </h2>
          <p>
            Puedes solicitar el acceso, rectificación o eliminación de cualquier consulta enviada por
            correo electrónico escribiendo a{" "}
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
