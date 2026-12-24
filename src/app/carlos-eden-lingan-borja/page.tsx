import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: `Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de ${SITE_DOMAIN}`,
  description:
    "Conoce a Carlos Eden Lingan Borja (Charlie Lingan), propietario legal, fundador y director editorial de QueBrocaUso.com, nuestra misión en herramientas y perforación y canal de contacto oficial.",
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: CANONICAL_URL,
    title: `Carlos Eden Lingan Borja (Charlie Lingan) — Fundador de ${SITE_DOMAIN}`,
    description:
      "Identidad oficial del propietario legal y director editorial de QueBrocaUso.com, trayectoria empresarial y contacto directo.",
  },
  robots: { index: true, follow: true },
};

const ownerProfileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: CANONICAL_URL,
  name: `Carlos Eden Lingan Borja — Propietario y Director Editorial de ${SITE_DOMAIN}`,
  inLanguage: "es",
  isPartOf: {
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
  },
  mainEntity: {
    "@type": "Person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Fundador, Propietario Legal y Director Editorial",
    description:
      "Emprendedor digital y responsable editorial de QueBrocaUso.com, impulsor de proyectos empresariales como You Minox, Venzzio y Proflimsa.",
  },
};

const VENTURES = [
  {
    name: "You Minox",
    focus: "Comercio electrónico especializado y posicionamiento de marca",
    detail:
      "Experiencia directa en catálogo especializado, logística comercial y guías de compra honestas pensadas para resolver dudas técnicas reales del consumidor.",
  },
  {
    name: "Venzzio",
    focus: "Desarrollo de marca y estándares de especificación de producto",
    detail:
      "Trayectoria en validación de materiales, control de calidad y presentación clara de beneficios sin promesas exageradas.",
  },
  {
    name: "Proflimsa",
    focus: "Gestión operativa y soluciones profesionales",
    detail:
      "Respaldo en suministro confiable, rigor administrativo y atención directa orientada tanto a clientes particulares como a profesionales exigentes.",
  },
];

export default function OwnerProfilePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ownerProfileSchema) }}
      />

      {/* Hero Band */}
      <section className="juno-dark-stage border-b border-white/10 py-14 sm:py-20">
        <div className="juno-grid" aria-hidden="true" />
        <div className="wrap relative z-10">
          <nav aria-label="Migas de pan" className="font-mono text-xs text-[#d9c7af]">
            <Link href="/" className="hover:text-white transition-colors">
              Inicio
            </Link>
            <span className="mx-2 text-[#8c7a6b]">/</span>
            <span className="text-[#f59e0b]">Carlos Eden Lingan Borja</span>
          </nav>

          <div className="mt-6 grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#f59e0b]/40 bg-[#d95d1e]/20 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#f59e0b]">
                <span>Titularidad Legal Verificada</span>
                <span>·</span>
                <span>Transparencia E-E-A-T</span>
              </div>

              <h1 className="mt-4 font-display text-3xl font-black tracking-tight text-white sm:text-5xl">
                CARLOS EDEN LINGAN BORJA{" "}
                <span className="mt-1.5 block text-xl font-bold text-[#f59e0b] sm:text-2xl">
                  Propietario Legal, Fundador y Director Editorial de {SITE_DOMAIN}
                </span>
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#e8d8c3]">
                Esta página acredita con total claridad la titularidad legal y la responsabilidad
                editorial de <strong className="text-white">{SITE_DOMAIN}</strong>, en cumplimiento
                estricto de los estándares E-E-A-T de Google, las políticas de revisión de Google
                AdSense y el Acuerdo Operativo de Amazon Afiliados.
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#f59e0b]">
                  Datos Oficiales del Propietario
                </p>
                <dl className="mt-3 space-y-2.5 text-xs">
                  <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-2">
                    <dt className="text-[#cbb69b]">Propietario legal</dt>
                    <dd className="text-right font-bold text-white">{LEGAL_OWNER.name}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-2">
                    <dt className="text-[#cbb69b]">Nombre público</dt>
                    <dd className="text-right font-semibold text-white">Charlie Lingan</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-2">
                    <dt className="text-[#cbb69b]">Domicilio</dt>
                    <dd className="text-right text-[#f3e8d8]">{LEGAL_OWNER.address}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-[#cbb69b]">Contacto directo</dt>
                    <dd className="text-right">
                      <a
                        href={`mailto:${LEGAL_OWNER.email}`}
                        className="font-mono text-[#f59e0b] underline underline-offset-2 hover:text-white"
                      >
                        {LEGAL_OWNER.email}
                      </a>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="wrap py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div className="workshop-card spot p-6 sm:p-8" data-reveal="">
              <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
                Propósito del Proyecto
              </span>
              <h2 className="mt-3 font-display text-2xl font-black text-[#231c17] sm:text-3xl">
                Por qué creamos {SITE_DOMAIN} para ayudarte a perforar sin fallos
              </h2>
              <div className="prose-qbu mt-4">
                <p>
                  Cualquiera que haya intentado colgar un televisor, instalar una mampara sobre
                  porcelanato o taladrar una viga de hormigón sabe lo frustrante que resulta
                  equivocarse de broca: un azulejo agrietado, una broca de metal quemada en dos
                  segundos o un taco que gira loco en la pared y pone en riesgo lo que estás
                  sujetando.
                </p>
                <p>
                  Creé <strong>{SITE_DOMAIN}</strong> con un objetivo muy concreto: ofrecer en
                  español un recurso claro, práctico y honesto que responda sin rodeos qué tipo y
                  diámetro de broca, qué taco y qué herramienta eléctrica conviene usar en cada
                  material. Desde nuestro Buscador Interactivo hasta las comparativas reales de
                  Bosch, DeWalt, Makita, Milwaukee, Alpen, Rubi y Fischer, cada artículo está
                  pensado para que compres bien a la primera y trabajes con seguridad.
                </p>
                <p>
                  Si tienes cualquier duda técnica, sugerencia de mejora, consulta editorial o
                  quieres comunicarte directamente conmigo, puedes escribirme en cualquier momento al
                  correo{" "}
                  <a
                    href={`mailto:${LEGAL_OWNER.email}`}
                    className="font-bold text-[#b44813] underline"
                  >
                    {LEGAL_OWNER.email}
                  </a>
                  .
                </p>
              </div>
            </div>

            <div className="workshop-card spot p-6 sm:p-8" data-reveal="">
              <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
                Respaldo Empresarial
              </span>
              <h2 className="mt-3 font-display text-2xl font-black text-[#231c17] sm:text-3xl">
                Trayectoria profesional y proyectos de Charlie Lingan
              </h2>
              <div className="prose-qbu mt-4">
                <p>
                  Soy <strong>CARLOS EDEN LINGAN BORJA</strong>, conocido profesionalmente como{" "}
                  <strong>Charlie Lingan</strong>, emprendedor afincado en Lima, Perú. Mi enfoque en
                  proyectos digitales se apoya en la experiencia acumulada gestionando marcas,
                  operaciones de comercio electrónico y suministro real de productos.
                </p>
                <p>
                  Entre las iniciativas empresariales que respaldan esta trayectoria destacan{" "}
                  <strong>You Minox</strong>, <strong>Venzzio</strong> y <strong>Proflimsa</strong>,
                  proyectos que nos han dado una visión práctica sobre estándares de calidad,
                  transparencia comercial y atención real al cliente. Puedes conocer más sobre mi
                  trabajo y proyectos digitales visitando mi web oficial en{" "}
                  <a
                    href="https://charlielingan.com"
                    target="_blank"
                    rel="noopener"
                    className="font-bold text-[#b44813] underline decoration-[#d95d1e] underline-offset-4 hover:text-[#231c17]"
                  >
                    charlielingan.com
                  </a>
                  .
                </p>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {VENTURES.map((v) => (
                  <div
                    key={v.name}
                    className="rounded-2xl border border-[#e4d8c8] bg-[#faf7f2] p-4"
                  >
                    <p className="font-display text-base font-black text-[#231c17]">{v.name}</p>
                    <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#b44813]">
                      {v.focus}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#5a4d43]">{v.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="workshop-card spot p-6" data-reveal="">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
                Compromiso Editorial y Monetización Honesta
              </p>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[#3a3028]">
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-bold text-[#d95d1e]">✓</span>
                  <span>
                    <strong>Independencia en las recomendaciones:</strong> Ninguna marca de
                    herramientas paga para alterar nuestros veredictos ni nuestros rankings.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-bold text-[#d95d1e]">✓</span>
                  <span>
                    <strong>Cumplimiento Amazon Afiliados y Google AdSense:</strong> Todos los
                    enlaces comerciales hacia Amazon España y Amazon USA/Latam están etiquetados con{" "}
                    <code>rel=&quot;nofollow sponsored&quot;</code> y aviso transparente.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 font-bold text-[#d95d1e]">✓</span>
                  <span>
                    <strong>Contacto humano directo:</strong> Escríbeme a{" "}
                    <a
                      href={`mailto:${LEGAL_OWNER.email}`}
                      className="font-bold text-[#231c17] underline"
                    >
                      {LEGAL_OWNER.email}
                    </a>{" "}
                    para correcciones técnicas, prensa o consultas legales.
                  </span>
                </li>
              </ul>

              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#e4d8c8] pt-5">
                <Link
                  href="/sobre-nosotros/"
                  className="rounded-full border border-[#d9c7af] bg-[#faf7f2] px-4 py-2 text-xs font-bold text-[#231c17] hover:border-[#d95d1e]"
                >
                  Metodología Editorial
                </Link>
                <Link
                  href="/aviso-afiliados-amazon/"
                  className="rounded-full border border-[#d9c7af] bg-[#faf7f2] px-4 py-2 text-xs font-bold text-[#231c17] hover:border-[#d95d1e]"
                >
                  Aviso de Afiliados
                </Link>
                <Link
                  href="/aviso-legal/"
                  className="rounded-full border border-[#d9c7af] bg-[#faf7f2] px-4 py-2 text-xs font-bold text-[#231c17] hover:border-[#d95d1e]"
                >
                  Aviso Legal
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
