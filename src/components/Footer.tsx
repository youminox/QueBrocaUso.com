import Link from "next/link";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-[#3a3028] bg-[#231c17] text-[#e8d8c3]">
      <div className="wrap py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-mono text-xs font-black text-[#231c17]">
                Ø
              </span>
              <span className="font-display text-lg font-black text-white">{SITE_DOMAIN}</span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-[#d9c7af]">
              Guía independiente en español especializada en brocas, perforación, tacos, taladros
              percutores, rotomartillos y herramientas eléctricas. En calidad de Afiliado de Amazon,
              obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables.
            </p>
            <p className="mt-3 font-mono text-[11px] text-[#f59e0b]">
              Amazon España (amazon.es) · Amazon USA y Latinoamérica (amazon.com)
            </p>
          </div>

          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Categorías de Perforación y Herramientas
            </p>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {CLUSTERS.map((c) => (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}/`}
                  className="text-[#d9c7af] transition-colors hover:text-white"
                >
                  {c.icon} {c.shortName}
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Transparencia y Legal
            </p>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/buscador/" className="text-[#d9c7af] hover:text-white">
                  Buscador Interactivo de Brocas
                </Link>
              </li>
              <li>
                <Link href="/sobre-nosotros/" className="text-[#d9c7af] hover:text-white">
                  Sobre Nosotros y Metodología
                </Link>
              </li>
              <li>
                <Link href="/aviso-afiliados-amazon/" className="text-[#d9c7af] hover:text-white">
                  Aviso de Afiliados de Amazon
                </Link>
              </li>
              <li>
                <Link href="/politica-de-privacidad/" className="text-[#d9c7af] hover:text-white">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/terminos-y-condiciones/" className="text-[#d9c7af] hover:text-white">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/aviso-legal/" className="text-[#d9c7af] hover:text-white">
                  Aviso Legal y Contacto
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Global Ownership Line Linking Internally to /carlos-eden-lingan-borja/ */}
        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#d9c7af] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-extrabold text-white underline decoration-[#f59e0b] underline-offset-4 transition-colors hover:text-[#f59e0b]"
            >
              {LEGAL_OWNER.name}
            </Link>
            .
          </p>
          <p className="font-mono text-[11px] text-[#cbb69b]">
            © {new Date().getFullYear()} {SITE_DOMAIN} · Lima, Peru ·{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="hover:text-white underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
