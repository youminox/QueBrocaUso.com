"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  detectUserAmazonRegion,
  setUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import { CLUSTERS, SITE_DOMAIN } from "@/lib/site";

export default function Header() {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const detail = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("qbu-region-change", onRegion);
    return () => window.removeEventListener("qbu-region-change", onRegion);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#d9c7af]/80 bg-[#f6eee2]/92 backdrop-blur-md">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#231c17] font-mono text-xs font-black text-[#faf7f2] ring-2 ring-white shadow-xs transition-transform group-hover:scale-105">
            Ø
          </span>
          <div className="leading-tight">
            <span className="block font-display text-base font-black tracking-tight text-[#231c17]">
              {SITE_DOMAIN}
            </span>
            <span className="hidden font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8c4319] sm:block">
              Brocas · Tacos · Taladros · Bricolaje
            </span>
          </div>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 lg:flex">
          <Link
            href="/buscador/"
            className="rounded-full px-3.5 py-1.5 text-xs font-bold text-[#231c17] transition-colors hover:bg-white"
          >
            Buscador de Brocas
          </Link>
          <Link
            href="/categoria/brocas-hormigon-pared/"
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#5a4d43] transition-colors hover:bg-white hover:text-[#231c17]"
          >
            Hormigón
          </Link>
          <Link
            href="/categoria/brocas-porcelanato-vidrio/"
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#5a4d43] transition-colors hover:bg-white hover:text-[#231c17]"
          >
            Porcelanato
          </Link>
          <Link
            href="/categoria/taladros-percutores/"
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#5a4d43] transition-colors hover:bg-white hover:text-[#231c17]"
          >
            Taladros
          </Link>
          <Link
            href="/categoria/tacos-fijaciones-pared/"
            className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#5a4d43] transition-colors hover:bg-white hover:text-[#231c17]"
          >
            Tacos
          </Link>
          <Link
            href="/guias/"
            className="rounded-full bg-[#231c17] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#d95d1e]"
          >
            Todas las Guías
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center rounded-full border border-[#d9c7af] bg-white/85 p-0.5 text-[11px] font-bold"
            role="group"
            aria-label="Tienda Amazon preferida"
          >
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`cursor-pointer rounded-full px-2.5 py-1 transition-colors ${
                region === "ES" ? "bg-[#231c17] text-white" : "text-[#5a4d43] hover:text-[#231c17]"
              }`}
            >
              🇪🇸 ES
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`cursor-pointer rounded-full px-2.5 py-1 transition-colors ${
                region === "US" ? "bg-[#231c17] text-white" : "text-[#5a4d43] hover:text-[#231c17]"
              }`}
            >
              🌎 Latam
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d9c7af] bg-white text-[#231c17] lg:hidden"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#e4d8c8] bg-[#faf7f2] px-4 py-4 lg:hidden">
          <div className="grid gap-1.5">
            <Link
              href="/buscador/"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl bg-[#231c17] px-3.5 py-2.5 text-xs font-bold text-white"
            >
              🎯 Buscador Interactivo de Brocas
            </Link>
            <Link
              href="/guias/"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl border border-[#e4d8c8] bg-white px-3.5 py-2.5 text-xs font-bold text-[#231c17]"
            >
              📚 Todas las Guías y Comparativas
            </Link>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {CLUSTERS.map((c) => (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}/`}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl border border-[#e4d8c8] bg-white px-3 py-2 text-xs font-semibold text-[#3a3028]"
                >
                  {c.icon} {c.shortName}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
