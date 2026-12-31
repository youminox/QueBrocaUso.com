"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  detectUserAmazonRegion,
  setUserAmazonRegion,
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
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  showIndex?: boolean;
}

interface ResolvedProductLive {
  item: AmazonLiveItem | null;
  alternatives: AmazonLiveItem[];
  variations: AmazonLiveVariation[];
  dimensions: string[];
}

export default function AmazonLiveComparisonBlock({
  products,
  showIndex = true,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [resolvedMap, setResolvedMap] = useState<Record<number, ResolvedProductLive>>({});
  const [hasLiveES, setHasLiveES] = useState(false);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const detail = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("qbu-region-change", onRegion);
    return () => window.removeEventListener("qbu-region-change", onRegion);
  }, []);

  const productSignature = useMemo(
    () =>
      products
        .map((p) => `${p.asinES || ""}|${p.queryES || ""}|${p.name}`)
        .join("::"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || products.length === 0) {
      setResolvedMap({});
      setHasLiveES(false);
      return;
    }

    let cancelled = false;

    (async () => {
      const asins = products
        .map((p) => p.asinES?.trim().toUpperCase())
        .filter((a): a is string => Boolean(a));
      const searchQueries = products
        .filter((p) => !p.asinES && Boolean(p.queryES))
        .map((p) => p.queryES);
      const firstKnownAsin = asins[0];

      const bundle = await fetchAmazonBundle({
        asins,
        searchQueries,
        variationAsin: firstKnownAsin,
        country: "ES",
      });

      if (cancelled) return;

      const nextMap: Record<number, ResolvedProductLive> = {};
      let anyLive = false;
      let primaryAsinForVariations: { idx: number; asin: string } | null = null;
      const outOfStockNeedingAlts: { idx: number; query: string; asin: string }[] = [];

      products.forEach((prod, idx) => {
        let item: AmazonLiveItem | null = null;
        let alternatives: AmazonLiveItem[] = [];

        const cleanAsin = prod.asinES?.trim().toUpperCase();
        if (cleanAsin && bundle.items[cleanAsin]) {
          item = bundle.items[cleanAsin];
        } else if (prod.queryES && bundle.searches[prod.queryES]?.length) {
          const results = bundle.searches[prod.queryES];
          item = results.find((r) => r.in_stock && !r.is_out_of_stock) || results[0] || null;
          alternatives = results.filter(
            (r) => r.asin !== item?.asin && r.in_stock && !r.is_out_of_stock
          );
        }

        if (item) {
          anyLive = true;
          if (!primaryAsinForVariations) {
            primaryAsinForVariations = { idx, asin: item.asin };
          }
          if (item.is_out_of_stock && alternatives.length === 0 && prod.queryES) {
            outOfStockNeedingAlts.push({
              idx,
              query: prod.queryES,
              asin: item.asin,
            });
          }
        }

        const isFirstKnown = Boolean(cleanAsin && cleanAsin === firstKnownAsin);
        nextMap[idx] = {
          item,
          alternatives: alternatives.slice(0, 2),
          variations: isFirstKnown ? bundle.variations : [],
          dimensions: isFirstKnown ? bundle.dimensions : [],
        };
      });

      setResolvedMap(nextMap);
      setHasLiveES(anyLive);

      // Fetch variations for the primary resolved ASIN if it was resolved via search
      if (
        primaryAsinForVariations &&
        (!firstKnownAsin ||
          (primaryAsinForVariations as { idx: number; asin: string }).asin !== firstKnownAsin)
      ) {
        const target = primaryAsinForVariations as { idx: number; asin: string };
        const vRes = await fetchAmazonVariations(target.asin, "ES");
        if (!cancelled && vRes.variations.length > 1) {
          setResolvedMap((prev) => ({
            ...prev,
            [target.idx]: {
              ...(prev[target.idx] || {
                item: null,
                alternatives: [],
                variations: [],
                dimensions: [],
              }),
              variations: vRes.variations,
              dimensions: vRes.dimensions,
            },
          }));
        }
      }

      // Fetch automatic in-stock alternatives for any out-of-stock ASIN items
      if (outOfStockNeedingAlts.length > 0) {
        await Promise.all(
          outOfStockNeedingAlts.map(async (entry) => {
            const found = await fetchAmazonSearchAlternatives(entry.query, "ES", undefined, 3);
            if (cancelled) return;
            const filtered = found
              .filter((a) => a.asin !== entry.asin && a.in_stock && !a.is_out_of_stock)
              .slice(0, 2);
            if (filtered.length > 0) {
              setResolvedMap((prev) => ({
                ...prev,
                [entry.idx]: {
                  ...(prev[entry.idx] || {
                    item: null,
                    alternatives: [],
                    variations: [],
                    dimensions: [],
                  }),
                  alternatives: filtered,
                },
              }));
            }
          })
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [region, productSignature, products]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES" || !hasLiveES) return "";
    for (const entry of Object.values(resolvedMap)) {
      if (entry.item?.price_display && entry.item?.fetched_at) {
        const formatted = formatAmazonFetchedAt(entry.item.fetched_at);
        if (formatted) return formatted;
      }
    }
    return "";
  }, [region, hasLiveES, resolvedMap]);

  if (!products || products.length === 0) return null;

  return (
    <div className="mt-4">
      {/* Control Bar: Tarjetas / Tabla Comparativa toggle + Region switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e4d8c8] bg-[#faf7f2] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-full border border-[#d9c7af] bg-white p-0.5 text-xs font-bold"
            role="tablist"
            aria-label="Modo de visualización de productos"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "cards"}
              onClick={() => setViewMode("cards")}
              className={`cursor-pointer rounded-full px-3.5 py-1 transition-colors ${
                viewMode === "cards"
                  ? "bg-[#231c17] text-white"
                  : "text-[#5a4d43] hover:text-[#231c17]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "table"}
              onClick={() => setViewMode("table")}
              className={`cursor-pointer rounded-full px-3.5 py-1 transition-colors ${
                viewMode === "table"
                  ? "bg-[#231c17] text-white"
                  : "text-[#5a4d43] hover:text-[#231c17]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
          {region === "ES" && hasLiveES && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Datos en vivo Amazon.es
            </span>
          )}
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#5a4d43]">
          <span className="hidden sm:inline">Tienda:</span>
          <div className="inline-flex rounded-full border border-[#d9c7af] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 transition-colors ${
                region === "ES" ? "bg-[#231c17] text-white" : "text-[#5a4d43] hover:text-[#231c17]"
              }`}
            >
              🇪🇸 ES
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 transition-colors ${
                region === "US" ? "bg-[#231c17] text-white" : "text-[#5a4d43] hover:text-[#231c17]"
              }`}
            >
              🌎 Latam
            </button>
          </div>
        </div>
      </div>

      {/* View 1: Cards */}
      {viewMode === "cards" ? (
        <div>
          {products.map((prod, idx) => {
            const resolved = resolvedMap[idx];
            return (
              <AmazonProductCard
                key={prod.name}
                product={prod}
                index={showIndex ? idx : undefined}
                liveItem={resolved?.item || null}
                liveRegion={region}
                isLiveES={region === "ES" && Boolean(resolved?.item)}
                alternatives={resolved?.alternatives || []}
                variations={resolved?.variations || []}
                variationDimensions={resolved?.dimensions || []}
                managedByBlock
                hideFootnote
              />
            );
          })}
        </div>
      ) : (
        /* View 2: Live Comparison Table */
        <div className="my-6 overflow-x-auto rounded-2xl border border-[#e4d8c8] bg-white shadow-xs">
          <table className="w-full min-w-[660px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#231c17] text-[#faf7f2]">
                <th className="px-4 py-3 font-display text-xs font-bold tracking-wide">Modelo</th>
                <th className="px-4 py-3 font-display text-xs font-bold tracking-wide">
                  Ideal para
                </th>
                <th className="px-4 py-3 font-display text-xs font-bold tracking-wide">
                  Vástago / Uso
                </th>
                <th className="px-4 py-3 font-display text-xs font-bold tracking-wide">
                  {region === "ES" && hasLiveES ? "Precio / Stock ES" : "Disponibilidad"}
                </th>
                <th className="px-4 py-3 text-right font-display text-xs font-bold tracking-wide">
                  Amazon
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eee5d9]">
              {products.map((prod, idx) => {
                const liveItem = region === "ES" ? resolvedMap[idx]?.item || null : null;
                const isLive = Boolean(region === "ES" && liveItem);
                const imgUrl = isLive
                  ? liveItem?.image_medium_url || liveItem?.image_large_url
                  : null;
                const showPrice = Boolean(isLive && liveItem?.price_display);
                const showList = Boolean(
                  showPrice &&
                    liveItem?.list_price_display &&
                    liveItem.list_price_display !== liveItem.price_display
                );
                const showDiscount = Boolean(
                  showPrice &&
                    typeof liveItem?.savings_percentage === "number" &&
                    liveItem.savings_percentage > 0
                );

                return (
                  <tr key={prod.name} className={idx % 2 === 0 ? "bg-white" : "bg-[#faf7f2]"}>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        {imgUrl && (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#eee5d9] bg-white p-1">
                            <img
                              src={imgUrl}
                              alt={prod.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div>
                          {prod.badge && (
                            <span className="inline-block rounded-full bg-[#fdebd8] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#b44813]">
                              {prod.badge}
                            </span>
                          )}
                          <p className="mt-0.5 font-display text-sm font-extrabold text-[#231c17]">
                            {prod.name}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#3a3028]">{prod.bestFor}</td>
                    <td className="px-4 py-3.5 text-xs text-[#5a4d43]">
                      {prod.shankOrMount || prod.materialScope || prod.powerOrSpec || "Estándar"}
                    </td>
                    <td className="px-4 py-3.5">
                      {showPrice ? (
                        <div>
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="font-display text-base font-black text-[#231c17]">
                              {liveItem?.price_display}
                            </span>
                            {showList && (
                              <span className="font-mono text-[11px] text-[#8c7a6b] line-through">
                                {liveItem?.list_price_display}
                              </span>
                            )}
                            {showDiscount && (
                              <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-white">
                                -{liveItem?.savings_percentage}%
                              </span>
                            )}
                          </div>
                          {liveItem?.is_out_of_stock ? (
                            <span className="mt-1 inline-block font-mono text-[10px] font-bold text-amber-800">
                              ⚠ Sin stock
                            </span>
                          ) : liveItem?.in_stock ? (
                            <span className="mt-1 inline-block font-mono text-[10px] font-bold text-emerald-700">
                              ✓ En stock
                            </span>
                          ) : null}
                        </div>
                      ) : isLive && liveItem?.is_out_of_stock ? (
                        <span className="font-mono text-[11px] font-bold text-amber-800">
                          ⚠ Temporalmente sin stock
                        </span>
                      ) : (
                        <span className="font-mono text-[11px] font-semibold text-[#5a4d43]">
                          Consultar en tienda
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <AmazonButton
                        spec={{
                          queryES: prod.queryES,
                          queryUS: prod.queryUS,
                          asinES: prod.asinES,
                          asinUS: prod.asinUS,
                        }}
                        liveUrl={isLive ? liveItem?.detail_page_url : null}
                        label="Ver oferta"
                        variant="compact"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Single Amazon Associates Legal Timestamp Footer for the entire block */}
      {region === "ES" && latestFetchedAt && (
        <p className="mt-2 font-mono text-[10px] text-[#7a6b5e]">
          Precios y disponibilidad de Amazon.es actualizados el {latestFetchedAt}. Sujetos a
          cambios en el momento de la compra.
        </p>
      )}
    </div>
  );
}
