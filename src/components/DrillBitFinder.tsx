"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DRILL_MATERIALS,
  DRILL_TASKS,
  DRILL_TOOLS,
  evaluateToolCompatibility,
} from "@/lib/drill-finder-data";
import { openChat, PREFILL_FINDER_EVENT } from "@/lib/chat-constants";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

export default function DrillBitFinder({
  publishedSlugs = [],
  compact = false,
}: {
  publishedSlugs?: string[];
  compact?: boolean;
}) {
  const [materialId, setMaterialId] = useState(DRILL_MATERIALS[0].id);
  const [toolId, setToolId] = useState(DRILL_TOOLS[0].id);
  const [taskId, setTaskId] = useState(DRILL_TASKS[1].id);
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveTopItem, setLiveTopItem] = useState<AmazonLiveItem | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const detail = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("qbu-region-change", onRegion);
    return () => window.removeEventListener("qbu-region-change", onRegion);
  }, []);

  useEffect(() => {
    const onPrefill = (ev: Event) => {
      const detail = (ev as CustomEvent<{ materialId?: string; toolId?: string }>).detail;
      if (detail?.materialId && DRILL_MATERIALS.some((m) => m.id === detail.materialId)) {
        setMaterialId(detail.materialId);
      }
      if (detail?.toolId && DRILL_TOOLS.some((t) => t.id === detail.toolId)) {
        setToolId(detail.toolId);
      }
    };
    window.addEventListener(PREFILL_FINDER_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_FINDER_EVENT, onPrefill);
  }, []);

  const material = DRILL_MATERIALS.find((m) => m.id === materialId) || DRILL_MATERIALS[0];
  const tool = DRILL_TOOLS.find((t) => t.id === toolId) || DRILL_TOOLS[0];
  const task = DRILL_TASKS.find((t) => t.id === taskId) || DRILL_TASKS[0];
  const compat = evaluateToolCompatibility(material, tool);
  const hasPublishedGuide = publishedSlugs.includes(material.guideSlug);

  useEffect(() => {
    if (region !== "ES" || !material.topBitQueryES) {
      setLiveTopItem(null);
      return;
    }
    let cancelled = false;
    fetchAmazonBundle({
      searchQueries: [material.topBitQueryES],
      country: "ES",
    }).then((res) => {
      if (cancelled) return;
      const list = res.searches[material.topBitQueryES] || [];
      const best = list.find((i) => i.in_stock && !i.is_out_of_stock) || list[0] || null;
      setLiveTopItem(best);
    });
    return () => {
      cancelled = true;
    };
  }, [region, material.topBitQueryES]);

  const isLiveES = Boolean(region === "ES" && liveTopItem);
  const showStrictPrice = Boolean(isLiveES && liveTopItem?.price_display);
  const showListPrice = Boolean(
    showStrictPrice &&
      liveTopItem?.list_price_display &&
      liveTopItem.list_price_display !== liveTopItem.price_display
  );
  const showDiscount = Boolean(
    showStrictPrice &&
      typeof liveTopItem?.savings_percentage === "number" &&
      liveTopItem.savings_percentage > 0
  );
  const liveThumb = isLiveES
    ? liveTopItem?.image_medium_url || liveTopItem?.image_large_url || null
    : null;
  const fetchedLabel = showStrictPrice
    ? formatAmazonFetchedAt(liveTopItem?.fetched_at)
    : "";

  return (
    <div
      id="buscador-brocas"
      className={`workshop-card spot scroll-mt-24 overflow-hidden ${compact ? "p-5 sm:p-7" : "p-6 sm:p-9"}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e4d8c8] pb-5">
        <div>
          <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
            Buscador Interactivo de Perforación
          </span>
          <h2 className="mt-2 font-display text-2xl font-black text-[#231c17] sm:text-3xl">
            ¿Qué broca, diámetro y taco necesito exactamente?
          </h2>
          <p className="mt-1 text-sm text-[#5a4d43]">
            Elige el material que vas a taladrar, tu herramienta disponible y la carga a sujetar.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            openChat(
              `Necesito perforar ${material.label} con ${tool.label} para ${task.label}. ¿Qué broca exacta y taco me recomiendas?`
            )
          }
          className="cursor-pointer rounded-full border border-[#231c17]/20 bg-[#faf7f2] px-4 py-2 text-xs font-bold text-[#231c17] transition-colors hover:border-[#d95d1e] hover:text-[#d95d1e]"
        >
          💬 Consultar caso concreto al Asesor IA
        </button>
      </div>

      {/* 3-Step Selector Controls */}
      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        {/* 1. Material */}
        <div className="lg:col-span-5">
          <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#5a4d43]">
            1. Material que vas a perforar
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {DRILL_MATERIALS.map((m) => {
              const active = m.id === material.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMaterialId(m.id)}
                  className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-all ${
                    active
                      ? "border-[#231c17] bg-[#231c17] text-white shadow-sm"
                      : "border-[#e4d8c8] bg-[#faf7f2] text-[#231c17] hover:border-[#d95d1e]"
                  }`}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Tool & 3. Task */}
        <div className="space-y-4 lg:col-span-7">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#5a4d43]">
              2. Herramienta eléctrica disponible
            </label>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {DRILL_TOOLS.map((t) => {
                const active = t.id === tool.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setToolId(t.id)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      active
                        ? "border-[#d95d1e] bg-[#fdebd8]/75 text-[#231c17] ring-1 ring-[#d95d1e]"
                        : "border-[#e4d8c8] bg-white text-[#3a3028] hover:border-[#231c17]/40"
                    }`}
                  >
                    <p className="text-xs font-extrabold">{t.shortLabel}</p>
                    <p className="mt-0.5 text-[11px] text-[#5a4d43]">{t.chuck}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#5a4d43]">
              3. Peso a colgar o tipo de perforación
            </label>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {DRILL_TASKS.map((tk) => {
                const active = tk.id === task.id;
                return (
                  <button
                    key={tk.id}
                    type="button"
                    onClick={() => setTaskId(tk.id)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      active
                        ? "border-[#231c17] bg-[#231c17] text-white"
                        : "border-[#e4d8c8] bg-white text-[#3a3028] hover:border-[#d95d1e]"
                    }`}
                  >
                    <p className="text-xs font-extrabold">{tk.loadLabel}</p>
                    <p className={`mt-0.5 text-[11px] ${active ? "text-[#e8d8c3]" : "text-[#5a4d43]"}`}>
                      {tk.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live Engineering Result Panel */}
      <div className="mt-7 rounded-2xl border border-[#231c17]/15 bg-[#231c17] p-5 text-[#faf7f2] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#f59e0b]">
              Diagnóstico Técnico Recomendado · {material.shortLabel}
            </p>
            <h3 className="mt-1 font-display text-xl font-black text-white sm:text-2xl">
              {material.bitType}
            </h3>
          </div>
          <span
            className={`rounded-full px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wide ${
              material.percussionMode.startsWith("PROHIBIDA")
                ? "bg-rose-500/20 text-rose-200 border border-rose-400/40"
                : material.percussionMode.startsWith("OBLIGATORIA")
                ? "bg-amber-500/20 text-amber-200 border border-amber-400/40"
                : "bg-sky-500/20 text-sky-200 border border-sky-400/40"
            }`}
          >
            Percusión: {material.percussionMode}
          </span>
        </div>

        {/* Compatibility Alert */}
        <div
          className={`mt-4 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
            compat.status === "ok"
              ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-100"
              : compat.status === "caution"
              ? "border-amber-400/35 bg-amber-500/15 text-amber-100"
              : "border-rose-400/40 bg-rose-500/20 text-rose-100"
          }`}
        >
          <strong className="font-bold">
            {compat.status === "ok"
              ? "✓ Compatibilidad verificada: "
              : compat.status === "caution"
              ? "⚠ Ajuste necesario con tu herramienta: "
              : "✕ Alerta de herramienta incompatible: "}
          </strong>
          {compat.message}
        </div>

        {/* 4 Spec KPI Boxes */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#e8d8c3]/80">
              Diámetro Broca (mm / in)
            </p>
            <p className="mt-1 font-display text-base font-extrabold text-white">
              {task.diameterMm}
            </p>
            <p className="font-mono text-[11px] text-[#f59e0b]">Equiv. {task.diameterInch}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#e8d8c3]/80">
              Taco y Tornillo
            </p>
            <p className="mt-1 text-xs font-bold text-white">{task.plugRec}</p>
            <p className="mt-0.5 text-[11px] text-[#e8d8c3]/80">{task.screwRec}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#e8d8c3]/80">
              Velocidad (RPM) y Vástago
            </p>
            <p className="mt-1 text-xs font-bold text-white">{material.rpmRange}</p>
            <p className="mt-0.5 text-[11px] text-[#e8d8c3]/80">{material.shankRec}</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[#e8d8c3]/80">
              Técnica y Refrigeración
            </p>
            <p className="mt-1 text-[11px] leading-snug text-white/90">{material.coolingNote}</p>
          </div>
        </div>

        <p className="mt-4 text-xs text-[#e8d8c3]">
          <strong className="text-[#f59e0b]">Error a evitar:</strong> {material.warning}
        </p>

        {/* Bottom Action Row: Real Amazon Product + Published Guide */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div className="flex items-center gap-3">
            {liveThumb && (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white p-1.5">
                <img
                  src={liveThumb}
                  alt={material.topBitName}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#e8d8c3]/75">
                Modelo de referencia en Amazon
              </p>
              <p className="font-display text-sm font-extrabold text-white">
                {material.topBitName}
              </p>
              {showStrictPrice && (
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-black text-[#f59e0b]">
                    {liveTopItem?.price_display}
                  </span>
                  {showListPrice && (
                    <span className="font-mono text-[11px] text-[#e8d8c3]/60 line-through">
                      {liveTopItem?.list_price_display}
                    </span>
                  )}
                  {showDiscount && (
                    <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-white">
                      -{liveTopItem?.savings_percentage}%
                    </span>
                  )}
                  {liveTopItem?.in_stock && !liveTopItem?.is_out_of_stock && (
                    <span className="font-mono text-[10px] font-bold text-emerald-300">
                      ✓ En stock
                    </span>
                  )}
                </div>
              )}
              {fetchedLabel && (
                <p className="mt-0.5 font-mono text-[9px] text-[#e8d8c3]/60">
                  Amazon.es act. {fetchedLabel}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <AmazonButton
              spec={{
                queryES: material.topBitQueryES,
                queryUS: material.topBitQueryUS,
              }}
              liveUrl={isLiveES ? liveTopItem?.detail_page_url : null}
              label="Ver broca en Amazon"
              showRegionToggle
            />
            {hasPublishedGuide && (
              <Link
                href={`/${material.guideSlug}/`}
                className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#231c17]"
              >
                Leer guía técnica →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
