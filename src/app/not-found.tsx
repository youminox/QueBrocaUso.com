import Link from "next/link";
import { SITE_DOMAIN } from "@/lib/site";

export default function NotFound() {
  return (
    <section className="wrap py-20 text-center">
      <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-xs font-bold text-[#b44813]">
        Error 404
      </span>
      <h1 className="mt-4 font-display text-4xl font-black text-[#231c17]">
        Esta guía o broca no existe en {SITE_DOMAIN}
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-sm text-[#5a4d43]">
        Es posible que el enlace haya cambiado. Usa nuestro Buscador Interactivo de Brocas o
        explora las 8 categorías técnicas para encontrar exactamente lo que necesitas.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/buscador/" className="juno-pill-btn">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-xs">
            →
          </span>
          <span>Ir al Buscador de Brocas</span>
        </Link>
        <Link href="/" className="juno-pill-light border border-[#d9c7af]">
          Volver al Inicio
        </Link>
      </div>
    </section>
  );
}
