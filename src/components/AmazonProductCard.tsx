"use client";

import { useEffect, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearchAlternatives,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  index?: number;
  liveItem?: AmazonLiveItem | null;
  liveRegion?: AmazonStoreRegion;
  isLiveES?: boolean;
  alternatives?: AmazonLiveItem[];
  variations?: AmazonLiveVariation[];
  variationDimensions?: string[];
  managedByBlock?: boolean;
  hideFootnote?: boolean;
}

export default function AmazonProductCard({
  product,
  index,
  liveItem: externalLiveItem,
  liveRegion: externalRegion,
  isLiveES: externalIsLiveES,
  alternatives: externalAlternatives,
  variations: externalVariations,
  variationDimensions: externalDimensions,
  managedByBlock = false,
  hideFootnote = false,
}: AmazonProductCardProps) {
  const [internalRegion, setInternalRegion] = useState<AmazonStoreRegion>("ES");
  const [selfLiveItem, setSelfLiveItem] = useState<AmazonLiveItem | null>(null);
  const [selfAlternatives, setSelfAlternatives] = useState<AmazonLiveItem[]>([]);
  const [selfVariations, setSelfVariations] = useState<AmazonLiveVariation[]>([]);
  const [selfDimensions, setSelfDimensions] = useState<string[]>([]);
  const [selectedVarAsin, setSelectedVarAsin] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const region = externalRegion ?? internalRegion;

  useEffect(() => {
    if (externalRegion) return;
    setInternalRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const detail = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setInternalRegion(detail);
    };
    window.addEventListener("qbu-region-change", onRegion);
    return () => window.removeEventListener("qbu-region-change", onRegion);
  }, [externalRegion]);

  // Self-hydrate only if used standalone outside AmazonLiveComparisonBlock
  useEffect(() => {
    if (managedByBlock) return;
    if (region !== "ES") {
      setSelfLiveItem(null);
      setSelfAlternatives([]);
      setSelfVariations([]);
      setSelfDimensions([]);
      return;
    }

    let cancelled = false;
    (async () => {
      const bundle = await fetchAmazonBundle({
        asins: product.asinES ? [product.asinES] : [],
        searchQueries: !product.asinES && product.queryES ? [product.queryES] : [],
        variationAsin: product.asinES,
        country: "ES",
      });
      if (cancelled) return;

      let matched: AmazonLiveItem | null = null;
      let alts: AmazonLiveItem[] = [];

      if (product.asinES && bundle.items[product.asinES.toUpperCase()]) {
        matched = bundle.items[product.asinES.toUpperCase()];
      } else if (product.queryES && bundle.searches[product.queryES]?.length) {
        const list = bundle.searches[product.queryES];
        matched = list.find((i) => i.in_stock && !i.is_out_of_stock) || list[0] || null;
        alts = list.filter((i) => i.asin !== matched?.asin && i.in_stock && !i.is_out_of_stock);
      }

      setSelfLiveItem(matched);

      if (bundle.variations.length > 1) {
        setSelfVariations(bundle.variations);
        setSelfDimensions(bundle.dimensions);
      } else if (matched?.asin) {
        const vRes = await fetchAmazonVariations(matched.asin, "ES");
        if (!cancelled && vRes.variations.length > 1) {
          setSelfVariations(vRes.variations);
          setSelfDimensions(vRes.dimensions);
        }
      }

      if (matched?.is_out_of_stock && alts.length === 0 && product.queryES) {
        const foundAlts = await fetchAmazonSearchAlternatives(product.queryES, "ES");
        if (!cancelled) {
          alts = foundAlts.filter(
            (i) => i.asin !== matched?.asin && i.in_stock && !i.is_out_of_stock
          );
        }
      }
      if (!cancelled) setSelfAlternatives(alts.slice(0, 2));
    })();

    return () => {
      cancelled = true;
    };
  }, [managedByBlock, region, product.asinES, product.queryES]);

  const baseLiveItem = managedByBlock ? (externalLiveItem ?? null) : selfLiveItem;
  const variations = managedByBlock ? (externalVariations ?? []) : selfVariations;
  const variationDimensions = managedByBlock
    ? (externalDimensions ?? [])
    : selfDimensions;
  const alternatives = managedByBlock ? (externalAlternatives ?? []) : selfAlternatives;

  const isLiveES =
    region === "ES" &&
    Boolean(managedByBlock ? externalIsLiveES && baseLiveItem : baseLiveItem);

  const activeVariation =
    isLiveES && selectedVarAsin
      ? variations.find((v) => v.asin === selectedVarAsin) || null
      : null;

  const effectiveImageUrl = isLiveES
    ? activeVariation?.image_url ||
      baseLiveItem?.image_large_url ||
      baseLiveItem?.image_medium_url ||
      null
    : null;

  const effectivePriceDisplay = isLiveES
    ? activeVariation
      ? activeVariation.price_display
      : baseLiveItem?.price_display || null
    : null;

  const effectiveListPriceDisplay = isLiveES
    ? activeVariation
      ? activeVariation.list_price_display
      : baseLiveItem?.list_price_display || null
    : null;

  const effectiveSavingsPct = isLiveES
    ? activeVariation
      ? activeVariation.savings_percentage
      : baseLiveItem?.savings_percentage || null
    : null;

  const effectiveInStock = isLiveES
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(baseLiveItem?.in_stock)
    : false;

  const effectiveOutOfStock = isLiveES
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(baseLiveItem?.is_out_of_stock)
    : false;

  const effectiveLiveUrl = isLiveES
    ? activeVariation?.detail_page_url || baseLiveItem?.detail_page_url || null
    : null;

  const showStrictPrice = Boolean(isLiveES && effectivePriceDisplay);
  const showListPrice = Boolean(
    showStrictPrice &&
      effectiveListPriceDisplay &&
      effectiveListPriceDisplay !== effectivePriceDisplay
  );
  const showSavingsBadge = Boolean(
    showStrictPrice && typeof effectiveSavingsPct === "number" && effectiveSavingsPct > 0
  );
  const fetchedLabel = isLiveES ? formatAmazonFetchedAt(baseLiveItem?.fetched_at) : "";
  const inStockAlternatives = isLiveES
    ? alternatives.filter(
        (alt) =>
          alt.in_stock &&
          !alt.is_out_of_stock &&
          alt.asin !== (activeVariation?.asin || baseLiveItem?.asin)
      )
    : [];

  useEffect(() => {
    setImgError(false);
  }, [effectiveImageUrl]);

  return (
    <div className="workshop-card spot my-6 overflow-hidden p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* White-framed Amazon HD Product Photo (shown when ES live photo available, clean fallback if missing on ES) */}
        {isLiveES && (
          <div className="shrink-0 sm:w-40">
            <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#eee5d9] bg-white p-3 shadow-2xs sm:h-40 sm:w-40">
              {effectiveImageUrl && !imgError ? (
                <img
                  src={effectiveImageUrl}
                  alt={product.name}
                  loading="lazy"
                  onError={() => setImgError(true)}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center text-[#8c7a6b]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#faf7f2] font-mono text-base font-black text-[#231c17]">
                    Ø
                  </span>
                  <span className="mt-1.5 font-mono text-[10px] font-bold uppercase tracking-wider">
                    Amazon.es
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Main Header + Strict Hybrid Pricing & CTA */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e4d8c8] pb-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {typeof index === "number" && (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#231c17] font-mono text-xs font-extrabold text-[#f59e0b]">
                    {index + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="rounded-full bg-[#fdebd8] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wide text-[#b44813]">
                    {product.badge}
                  </span>
                )}
                {isLiveES && effectiveInStock && !effectiveOutOfStock && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700">
                    ✓ En stock
                  </span>
                )}
                {showSavingsBadge && (
                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-extrabold text-white">
                    -{effectiveSavingsPct}%
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-display text-xl font-black text-[#231c17]">
                {product.name}
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#b44813]">
                Ideal para: {product.bestFor}
              </p>

              {/* Strict Hybrid Live EUR Price Row — ONLY in ES when live === true & price_display exists */}
              {showStrictPrice && (
                <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-display text-2xl font-black text-[#231c17]">
                    {effectivePriceDisplay}
                  </span>
                  {showListPrice && (
                    <span className="font-mono text-xs font-semibold text-[#8c7a6b] line-through">
                      {effectiveListPriceDisplay}
                    </span>
                  )}
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Precio en vivo Amazon.es
                  </span>
                </div>
              )}
            </div>

            <AmazonButton
              spec={{
                queryES: product.queryES,
                queryUS: product.queryUS,
                asinES: product.asinES,
                asinUS: product.asinUS,
              }}
              liveUrl={effectiveLiveUrl}
              label="Ver en Amazon"
              showRegionToggle
            />
          </div>

          {/* Interactive GetVariations Selector (only when ES live & variations.length > 1) */}
          {isLiveES && variations.length > 1 && (
            <div className="mt-3.5 rounded-xl border border-[#e4d8c8] bg-[#faf7f2] p-3">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5a4d43]">
                Opciones disponibles en Amazon.es
                {variationDimensions.length > 0 ? ` (${variationDimensions.join(" / ")})` : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 6).map((v) => {
                  const isSelected =
                    activeVariation?.asin === v.asin ||
                    (!activeVariation && baseLiveItem?.asin === v.asin);
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVarAsin(v.asin)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                        isSelected
                          ? "border-[#231c17] bg-[#231c17] text-white"
                          : "border-[#d9c7af] bg-white text-[#231c17] hover:border-[#d95d1e] hover:text-[#d95d1e]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && (
                        <span
                          className={`ml-1.5 font-mono text-[10px] ${
                            isSelected ? "text-[#f59e0b]" : "text-[#5a4d43]"
                          }`}
                        >
                          {v.price_display}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Out-of-stock Amber Alert + Automatic In-Stock Alternatives via SearchItems */}
          {isLiveES && effectiveOutOfStock && (
            <div className="mt-3.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5">
              <p className="text-xs font-extrabold text-amber-900">
                ⚠ Temporalmente sin stock en Amazon.es
              </p>
              {inStockAlternatives.length > 0 ? (
                <div className="mt-2.5 space-y-2">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-800">
                    Alternativas disponibles ahora mismo en stock:
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {inStockAlternatives.slice(0, 2).map((alt) => (
                      <a
                        key={alt.asin}
                        href={
                          alt.detail_page_url ||
                          buildAmazonUrl(
                            { queryES: product.queryES, queryUS: product.queryUS, asinES: alt.asin },
                            "ES"
                          )
                        }
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex items-center gap-2.5 rounded-xl border border-amber-200/90 bg-white p-2 text-left transition-colors hover:border-[#d95d1e]"
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#eee5d9] bg-white p-1">
                          {alt.image_medium_url || alt.image_large_url ? (
                            <img
                              src={alt.image_medium_url || alt.image_large_url || ""}
                              alt={alt.title || product.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <span className="font-mono text-xs font-black text-[#231c17]">Ø</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-[11px] font-bold leading-snug text-[#231c17]">
                            {alt.title || product.name}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            {alt.price_display && (
                              <span className="font-mono text-xs font-extrabold text-[#231c17]">
                                {alt.price_display}
                              </span>
                            )}
                            <span className="font-mono text-[10px] font-bold text-emerald-700">
                              ✓ En stock
                            </span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-xs text-amber-800">
                  Puedes comprobar otros vendedores o medidas equivalentes directamente en Amazon.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {(product.shankOrMount || product.materialScope || product.powerOrSpec) && (
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {product.shankOrMount && (
            <div className="rounded-xl border border-[#eee5d9] bg-[#faf7f2] px-3 py-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5a4d43]">
                Vástago / Anclaje
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#231c17]">{product.shankOrMount}</p>
            </div>
          )}
          {product.materialScope && (
            <div className="rounded-xl border border-[#eee5d9] bg-[#faf7f2] px-3 py-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5a4d43]">
                Materiales / Aplicación
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#231c17]">{product.materialScope}</p>
            </div>
          )}
          {product.powerOrSpec && (
            <div className="rounded-xl border border-[#eee5d9] bg-[#faf7f2] px-3 py-2">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#5a4d43]">
                Par / Rendimiento
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#231c17]">{product.powerOrSpec}</p>
            </div>
          )}
        </div>
      )}

      {product.analysis && (
        <p className="mt-4 text-sm leading-relaxed text-[#3a3028]">{product.analysis}</p>
      )}

      {product.keySpecs && product.keySpecs.length > 0 && (
        <div className="mt-4">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#5a4d43]">
            Especificaciones técnicas verificadas
          </p>
          <ul className="mt-2 grid gap-1.5 text-xs text-[#3a3028] sm:grid-cols-2">
            {product.keySpecs.map((spec) => (
              <li key={spec} className="flex items-start gap-2">
                <span className="mt-0.5 text-[#d95d1e]">▪</span>
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-800">
            Puntos fuertes
          </p>
          <ul className="mt-2 space-y-1 text-xs text-emerald-950">
            {product.pros.map((p) => (
              <li key={p} className="flex items-start gap-1.5">
                <span className="font-bold text-emerald-600">+</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-rose-200/80 bg-rose-50/60 p-3.5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-rose-800">
            A tener en cuenta
          </p>
          <ul className="mt-2 space-y-1 text-xs text-rose-950">
            {product.cons.map((c) => (
              <li key={c} className="flex items-start gap-1.5">
                <span className="font-bold text-rose-600">−</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Amazon Associates Legal Timestamp Footer — ONLY when live ES price is rendered */}
      {!hideFootnote && showStrictPrice && fetchedLabel && (
        <p className="mt-4 border-t border-[#eee5d9] pt-2.5 font-mono text-[10px] text-[#7a6b5e]">
          Precio y disponibilidad en Amazon.es actualizados el {fetchedLabel}. Los precios pueden
          variar según el vendedor y el momento de la compra.
        </p>
      )}
    </div>
  );
}
