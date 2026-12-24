"use client";

import { useState } from "react";
import Link from "next/link";
import { scrollToFinder } from "@/lib/chat-constants";

interface HeroMaterialPreset {
  id: string;
  label: string;
  shortName: string;
  medallion1Value: string;
  medallion1Sub: string;
  medallion2Value: string;
  medallion2Sub: string;
  medallion3Value: string;
  medallion3Sub: string;
  tipLabel: string;
  bitGradientStart: string;
  bitGradientMid: string;
  bitGradientEnd: string;
  tipAccent: string;
  fluteColor: string;
  bitStyle: "sds" | "porcelain" | "cobalt" | "wood";
}

const PRESETS: HeroMaterialPreset[] = [
  {
    id: "hormigon-armado",
    label: "Hormigón",
    shortName: "SDS-Plus 4 Filos",
    medallion1Value: "6–10",
    medallion1Sub: "mm · Taco UX",
    medallion2Value: "SÍ",
    medallion2Sub: "Con percusión",
    medallion3Value: "900",
    medallion3Sub: "RPM impacto",
    tipLabel: "Punta Widia 4-Cut Carburo",
    bitGradientStart: "#9ca3af",
    bitGradientMid: "#52525b",
    bitGradientEnd: "#27272a",
    tipAccent: "#d95d1e",
    fluteColor: "#18181b",
    bitStyle: "sds",
  },
  {
    id: "porcelanato",
    label: "Porcelanato",
    shortName: "HEX-9 / Diamante",
    medallion1Value: "6–8",
    medallion1Sub: "mm · Baño/Gres",
    medallion2Value: "NO",
    medallion2Sub: "Sin percusión",
    medallion3Value: "550",
    medallion3Sub: "RPM bajas",
    tipLabel: "Carburo Asimétrico / Diamante",
    bitGradientStart: "#e5e7eb",
    bitGradientMid: "#94a3b8",
    bitGradientEnd: "#475569",
    tipAccent: "#f59e0b",
    fluteColor: "#334155",
    bitStyle: "porcelain",
  },
  {
    id: "acero-inoxidable",
    label: "Acero Inox",
    shortName: "HSS-Co Cobalto 5%",
    medallion1Value: "135°",
    medallion1Sub: "Split Point",
    medallion2Value: "NO",
    medallion2Sub: "Aceite corte",
    medallion3Value: "450",
    medallion3Sub: "RPM lentas",
    tipLabel: "Aleación Cobalto M35 Bronce",
    bitGradientStart: "#eab308",
    bitGradientMid: "#b45309",
    bitGradientEnd: "#78350f",
    tipAccent: "#fbbf24",
    fluteColor: "#451a03",
    bitStyle: "cobalt",
  },
  {
    id: "madera-maciza",
    label: "Madera",
    shortName: "Brad-Point / Forstner",
    medallion1Value: "3 pts",
    medallion1Sub: "Cero astillas",
    medallion2Value: "NO",
    medallion2Sub: "Rotación pura",
    medallion3Value: "1800",
    medallion3Sub: "RPM corte fino",
    tipLabel: "Punta Centradora 3 Espolones",
    bitGradientStart: "#d4d4d8",
    bitGradientMid: "#71717a",
    bitGradientEnd: "#27272a",
    tipAccent: "#ea580c",
    fluteColor: "#18181b",
    bitStyle: "wood",
  },
];

function PrecisionDrillBitSvg({ preset }: { preset: HeroMaterialPreset }) {
  return (
    <svg
      viewBox="0 0 220 470"
      className="h-[340px] w-auto drop-shadow-[0_28px_36px_rgba(35,28,23,0.34)] sm:h-[405px] lg:h-[445px]"
      role="img"
      aria-label={`Ilustración técnica de broca ${preset.shortName} para ${preset.label}`}
    >
      <defs>
        <linearGradient id={`bitMetal-${preset.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={preset.bitGradientEnd} />
          <stop offset="28%" stopColor={preset.bitGradientStart} />
          <stop offset="56%" stopColor={preset.bitGradientMid} />
          <stop offset="85%" stopColor={preset.bitGradientStart} />
          <stop offset="100%" stopColor={preset.bitGradientEnd} />
        </linearGradient>
        <linearGradient id="chuckBody" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#17120e" />
          <stop offset="35%" stopColor="#3a3028" />
          <stop offset="68%" stopColor="#231c17" />
          <stop offset="100%" stopColor="#0f0c0a" />
        </linearGradient>
        <linearGradient id="collarAmber" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9a3412" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>
      </defs>

      {/* Top Tip Geometry (Changes per material!) */}
      {preset.bitStyle === "sds" && (
        <g>
          <path d="M84 58 L110 12 L136 58 Z" fill={preset.tipAccent} stroke="#231c17" strokeWidth="2.5" />
          <path d="M98 58 L110 20 L122 58 Z" fill="#fde68a" opacity="0.65" />
          <rect x="81" y="54" width="58" height="12" rx="3" fill="#231c17" />
        </g>
      )}
      {preset.bitStyle === "porcelain" && (
        <g>
          <path d="M84 62 L110 14 L136 62 L123 70 L97 70 Z" fill={preset.tipAccent} stroke="#231c17" strokeWidth="2.5" />
          <path d="M110 14 L110 68" stroke="#ffffff" strokeWidth="2.5" opacity="0.7" />
          <circle cx="110" cy="48" r="5" fill="#fffbeb" opacity="0.8" />
        </g>
      )}
      {preset.bitStyle === "cobalt" && (
        <g>
          <path d="M86 58 L110 22 L134 58 Z" fill={preset.tipAccent} stroke="#451a03" strokeWidth="2.5" />
          <path d="M98 58 L110 28 L120 58 Z" fill="#fef3c7" opacity="0.6" />
        </g>
      )}
      {preset.bitStyle === "wood" && (
        <g>
          <path d="M84 62 L86 38 L98 54 L110 14 L122 54 L134 38 L136 62 Z" fill={preset.tipAccent} stroke="#231c17" strokeWidth="2.5" />
          <path d="M107 52 L110 22 L113 52 Z" fill="#fff7ed" opacity="0.75" />
        </g>
      )}

      {/* Helical Fluted Body */}
      <rect x="86" y="60" width="48" height="225" rx="4" fill={`url(#bitMetal-${preset.id})`} />
      {[74, 114, 154, 194, 234].map((y) => (
        <g key={y}>
          <path
            d={`M86 ${y + 18} C98 ${y + 8}, 122 ${y - 4}, 134 ${y - 14} L134 ${y + 4} C122 ${y + 14}, 98 ${y + 26}, 86 ${y + 36} Z`}
            fill={preset.fluteColor}
            opacity="0.88"
          />
          <path
            d={`M88 ${y + 16} C100 ${y + 7}, 120 ${y - 3}, 132 ${y - 12}`}
            stroke="#ffffff"
            strokeWidth="2"
            opacity="0.45"
            fill="none"
          />
        </g>
      ))}

      {/* Precision Shank & Size Stamp Band */}
      <rect x="88" y="285" width="44" height="44" fill={`url(#bitMetal-${preset.id})`} />
      <rect x="88" y="297" width="44" height="16" fill="#231c17" opacity="0.82" />
      <text
        x="110"
        y="309"
        textAnchor="middle"
        fill="#faf7f2"
        fontSize="9.5"
        fontFamily="monospace"
        fontWeight="700"
      >
        {preset.bitStyle === "sds"
          ? "SDS+"
          : preset.bitStyle === "porcelain"
          ? "HEX-9"
          : preset.bitStyle === "cobalt"
          ? "HSS-Co"
          : "BRAD"}
      </text>

      {/* Industrial Keyless Chuck Assembly (Juno swing-top focal silhouette adaptation) */}
      <path d="M68 332 L152 332 L162 362 L58 362 Z" fill="url(#chuckBody)" />
      <rect x="56" y="360" width="108" height="14" rx="4" fill="url(#collarAmber)" />
      <rect x="54" y="374" width="112" height="62" rx="10" fill="url(#chuckBody)" />
      {/* Grip Knurling Grooves */}
      {[68, 82, 96, 110, 124, 138, 152].map((x) => (
        <rect key={x} x={x - 2} y="384" width="4" height="42" rx="2" fill="#ffffff" opacity="0.14" />
      ))}
      <rect x="74" y="436" width="72" height="16" rx="6" fill="#17120e" />
    </svg>
  );
}

export default function JunoDrillHero({ publishedCount }: { publishedCount: number }) {
  const [activeId, setActiveId] = useState<string>(PRESETS[0].id);
  const active = PRESETS.find((p) => p.id === activeId) || PRESETS[0];

  return (
    <section className="juno-stage border-b border-[#d9c7af] pt-6 pb-8 sm:pt-8 sm:pb-10 lg:pt-10 lg:pb-12">
      <div className="wrap relative z-10">
        {/* 1. Centered Oversized Geometric Wordmark Crown (Signature Juno Top Element) */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/65 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#5a4d43] backdrop-blur-xs">
            <span>España &amp; Latinoamérica</span>
            <span>·</span>
            <span>{publishedCount} Guías Activas Hoy</span>
          </div>
          <p
            aria-hidden="true"
            className="mt-2 font-display text-[3.1rem] font-black leading-[0.88] tracking-[-0.055em] text-[#231c17] select-none sm:text-[4.8rem] lg:text-[6.2rem]"
          >
            quebrocauso
          </p>
        </div>

        {/* 2. Signature Juno 3-Zone Composition: Left Arc Medallions + White Ring Tilted Drill Bit + Right Stacked Condensed Headline */}
        <div className="mt-4 grid items-center gap-8 lg:mt-2 lg:grid-cols-12 lg:gap-6">
          {/* Left + Center: White Precision Ring with 3 Docked Medallions + Handwritten Arrow */}
          <div className="relative mx-auto flex w-full max-w-[520px] items-center justify-center py-6 lg:col-span-7 lg:py-8">
            {/* Handwritten annotation + curved arrow (exact Juno visual cue) */}
            <div className="pointer-events-none absolute top-1 left-2 z-20 hidden sm:block lg:left-4">
              <p className="font-hand text-2xl font-bold leading-tight text-[#231c17] -rotate-6">
                Material exacto.
                <br />
                Cero roturas.
              </p>
              <svg
                width="48"
                height="48"
                viewBox="0 0 48 48"
                fill="none"
                className="ml-8 mt-0.5 text-[#231c17]"
                aria-hidden="true"
              >
                <path
                  d="M10 4 C4 18, 12 32, 34 38 M34 38 L24 32 M34 38 L28 45"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Crisp Thick White Circular Ring */}
            <div className="juno-ring relative flex h-[290px] w-[290px] items-center justify-center rounded-full sm:h-[360px] sm:w-[360px] lg:h-[390px] lg:w-[390px]">
              {/* Subtle warm inner highlight */}
              <div
                className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-br from-white/30 via-transparent to-[#231c17]/5"
                aria-hidden="true"
              />

              {/* 3 Circular Spec Medallions Docked Along the Left Arc */}
              <div className="absolute -left-5 top-8 z-20 sm:-left-10 sm:top-10">
                <div className="juno-medallion flex h-[86px] w-[86px] flex-col items-center justify-center rounded-full px-2 text-center sm:h-[104px] sm:w-[104px]">
                  <span className="font-display text-xl font-black leading-none text-[#231c17] sm:text-2xl">
                    {active.medallion1Value}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold leading-tight text-[#5a4d43] sm:text-[11px]">
                    {active.medallion1Sub}
                  </span>
                </div>
              </div>

              <div className="absolute -left-9 top-1/2 z-20 -translate-y-1/2 sm:-left-14">
                <div className="juno-medallion flex h-[92px] w-[92px] flex-col items-center justify-center rounded-full px-2 text-center sm:h-[112px] sm:w-[112px]">
                  <span className="font-display text-2xl font-black leading-none text-[#d95d1e] sm:text-[1.75rem]">
                    {active.medallion2Value}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold leading-tight text-[#5a4d43] sm:text-[11px]">
                    {active.medallion2Sub}
                  </span>
                </div>
              </div>

              <div className="absolute -left-2 bottom-5 z-20 sm:-left-6 sm:bottom-8">
                <div className="juno-medallion flex h-[86px] w-[86px] flex-col items-center justify-center rounded-full px-2 text-center sm:h-[104px] sm:w-[104px]">
                  <span className="font-display text-xl font-black leading-none text-[#231c17] sm:text-2xl">
                    {active.medallion3Value}
                  </span>
                  <span className="mt-1 text-[10px] font-semibold leading-tight text-[#5a4d43] sm:text-[11px]">
                    {active.medallion3Sub}
                  </span>
                </div>
              </div>

              {/* Central Tilted 3D/SVG Drill Bit & Chuck Breaking Out of the White Ring */}
              <div className="drill-float relative z-10 flex items-center justify-center">
                <PrecisionDrillBitSvg preset={active} />
              </div>

              {/* Material Switcher Badge floating bottom-right of ring */}
              <div className="absolute -bottom-3 right-2 z-20 rounded-full border border-white/80 bg-[#231c17]/92 px-3 py-1 font-mono text-[10px] font-bold text-[#faf7f2] shadow-lg backdrop-blur-xs">
                {active.tipLabel}
              </div>
            </div>
          </div>

          {/* Right Column: Stacked Two-Tone Condensed Headline + Copy + Wavy Underline + Pill CTA */}
          <div className="lg:col-span-5">
            {/* Interactive Material Tabs to morph the drill bit & medallions live */}
            <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Previsualizar broca por material">
              {PRESETS.map((p) => {
                const isSelected = p.id === active.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveId(p.id)}
                    className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-bold transition-all ${
                      isSelected
                        ? "bg-[#231c17] text-white shadow-sm"
                        : "bg-white/60 text-[#3a3028] hover:bg-white"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <h1 className="font-condensed text-[3.2rem] font-bold uppercase leading-[0.94] tracking-[-0.015em] sm:text-[4.15rem] lg:text-[4.7rem]">
              <span className="block text-white drop-shadow-[0_2px_10px_rgba(35,28,23,0.12)]">
                MATERIAL
              </span>
              <span className="block text-[#231c17]">EXACTO, BROCA</span>
              <span className="block text-[#231c17]">PERFECTA.</span>
            </h1>

            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#3d3128] sm:text-base">
              Descubre qué tipo y diámetro de broca, taco y taladro usar en{" "}
              <strong className="font-bold text-[#231c17]">
                hormigón, porcelanato, madera, metal o acero inoxidable
              </strong>{" "}
              sin rajar azulejos ni quemar puntas.
            </p>

            {/* Signature Juno Hand-Drawn White Wavy Underline SVG */}
            <svg
              width="136"
              height="10"
              viewBox="0 0 136 10"
              fill="none"
              className="mt-3 text-white"
              aria-hidden="true"
            >
              <path
                d="M2 6 C22 2, 42 9, 64 5 C86 1, 108 8, 134 4"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-magnetic=""
                onClick={() => scrollToFinder({ materialId: active.id })}
                className="juno-pill-btn cursor-pointer"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-sm">
                  →
                </span>
                <span>Elegir mi broca ahora</span>
              </button>

              <a href="#rankings-amazon" className="juno-pill-light">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#231c17] text-xs text-white">
                  ★
                </span>
                <span>Top 20 en Amazon</span>
              </a>
            </div>
          </div>
        </div>

        {/* 3. Signature Juno Bottom Floating Navigation Dock */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#231c17]/10 pt-5">
          {/* Left Quick Spec Icons (replacing social icons in Juno with Workshop Quick Badges) */}
          <div className="flex items-center gap-2">
            {[
              { code: "SDS+", title: "Hormigón y Rotomartillos", href: "/categoria/brocas-hormigon-pared/" },
              { code: "HSS", title: "Metal y Acero Inoxidable", href: "/categoria/brocas-metal-inoxidable/" },
              { code: "Ømm", title: "Tabla Broca y Taco", href: "/categoria/tacos-fijaciones-pared/" },
            ].map((item) => (
              <Link
                key={item.code}
                href={item.href}
                title={item.title}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#231c17] font-mono text-[10px] font-bold text-[#faf7f2] transition-transform hover:-translate-y-0.5 hover:bg-[#d95d1e]"
              >
                {item.code}
              </Link>
            ))}
          </div>

          {/* Center Soft Pill Anchors (Nutrition / Benefits / Reviews equivalent) */}
          <nav aria-label="Accesos rápidos de portada" className="flex flex-wrap items-center justify-center gap-2">
            <a href="#buscador-brocas" className="juno-dock-pill">
              Buscador de Brocas
            </a>
            <a href="#matriz-materiales" className="juno-dock-pill">
              Tabla Broca + Taco
            </a>
            <a href="#rankings-amazon" className="juno-dock-pill">
              Rankings Amazon
            </a>
            <a href="#guias-tendencia" className="juno-dock-pill">
              Guías Paso a Paso
            </a>
          </nav>

          {/* Right White Pill Button ("Shop all" equivalent) */}
          <Link href="/guias/" className="juno-pill-light">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#231c17] text-xs text-white">
              →
            </span>
            <span>Explorar Todo</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
