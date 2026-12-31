"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  setUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonFetchedAt,
  type AmazonLiveItem,
} from "@/lib/amazon-creators-client";

interface ShowcaseProduct {
  id: string;
  brand: string;
  name: string;
  badge: string;
  bestFor: string;
  queryES: string;
  queryUS: string;
}

const SHOWCASE_PRODUCTS: ShowcaseProduct[] = [
  {
    id: "bosch-hex-9",
    brand: "Bosch Expert",
    name: "Bosch Expert HEX-9 HardCeramic",
    badge: "Top Porcelanato",
    bestFor: "Gres porcelánico duro y azulejo sin percusión",
    queryES: "Bosch Expert HEX-9 HardCeramic juego brocas",
    queryUS: "Bosch Expert HEX-9 HardCeramic tile drill bit set",
  },
  {
    id: "bosch-sds-7x",
    brand: "Bosch Expert",
    name: "Bosch Expert SDS-Plus-7X",
    badge: "Hormigón Armado",
    bestFor: "4 filos de carburo integral para concreto con varilla",
    queryES: "Bosch Expert SDS-Plus-7X juego brocas hormigon",
    queryUS: "Bosch Bulldog Tough 4-cutter SDS-Plus masonry drill bit set",
  },
  {
    id: "dewalt-extreme",
    brand: "DeWalt",
    name: "DeWalt Juego de Brocas Extreme / ToughCase",
    badge: "Metal y Taller",
    bestFor: "Acero, hierro, madera y mampostería en maletín resistente",
    queryES: "DeWalt juego brocas metal madera ToughCase",
    queryUS: "DeWalt ToughCase drill bit set metal wood",
  },
  {
    id: "makita-set",
    brand: "Makita",
    name: "Makita Maletín Completo de Brocas y Puntas",
    badge: "Set Completo",
    bestFor: "Surtido multifunción para casa, obra y mantenimiento",
    queryES: "Makita maletin brocas y puntas taladro",
    queryUS: "Makita drill and driver bit set case",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveByQuery, setLiveByQuery] = useState<Record<string, AmazonLiveItem[]>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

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
    if (region !== "ES") {
      setLiveByQuery({});
      return;
    }

    let cancelled = false;
    fetchAmazonBundle({
      searchQueries: SHOWCASE_PRODUCTS.map((p) => p.queryES),
      country: "ES",
    }).then((res) => {
      if (!cancelled && res.live) {
        setLiveByQuery(res.searches || {});
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region]);

  let fetchedLabel = "";
  if (region === "ES") {
    for (const p of SHOWCASE_PRODUCTS) {
      const first = liveByQuery[p.queryES]?.[0];
      if (first?.price_display && first?.fetched_at) {
        fetchedLabel = formatAmazonFetchedAt(first.fetched_at);
        if (fetchedLabel) break;
      }
    }
  }

  return (
    <section
      id="vitrina-amazon"
      className="scroll-mt-24 border-t border-[#e4d8c8] bg-[#faf7f2] py-14 sm:py-18"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-[#fdebd8] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#b44813]">
              Vitrina Viva de Brocas y Maletines en Amazon
            </span>
            <h2 className="mt-2 font-display text-3xl font-black text-[#231c17] sm:text-4xl">
              Juegos de brocas estrella Bosch, DeWalt y Makita
            </h2>
            <p className="mt-2 text-sm text-[#5a4d43] sm:text-base">
              Modelos de referencia verificados para porcelanato, hormigón armado, metal y
              bricolaje general.
            </p>
          </div>

          <div className="inline-flex items-center rounded-full border border-[#d9c7af] bg-white p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${
                region === "ES" ? "bg-[#231c17] text-white" : "text-[#5a4d43] hover:text-[#231c17]"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${
                region === "US" ? "bg-[#231c17] text-white" : "text-[#5a4d43] hover:text-[#231c17]"
              }`}
            >
              🌎 Amazon.com
            </button>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHOWCASE_PRODUCTS.map((item) => {
            const results = region === "ES" ? liveByQuery[item.queryES] || [] : [];
            const live =
              results.find((r) => r.in_stock && !r.is_out_of_stock) || results[0] || null;
            const isLiveES = Boolean(region === "ES" && live);
            const imgUrl = isLiveES ? live?.image_large_url || live?.image_medium_url : null;
            const showPrice = Boolean(isLiveES && live?.price_display);
            const showList = Boolean(
              showPrice && live?.list_price_display && live.list_price_display !== live.price_display
            );
            const showDiscount = Boolean(
              showPrice && typeof live?.savings_percentage === "number" && live.savings_percentage > 0
            );
            const href =
              isLiveES && live?.detail_page_url
                ? live.detail_page_url
                : buildAmazonUrl({ queryES: item.queryES, queryUS: item.queryUS }, region);

            return (
              <div
                key={item.id}
                className="workshop-card spot flex flex-col overflow-hidden p-4"
              >
                <div className="flex h-40 w-full items-center justify-center rounded-2xl border border-[#eee5d9] bg-white p-3">
                  {imgUrl && !failedImages[item.id] ? (
                    <img
                      src={imgUrl}
                      alt={item.name}
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#faf7f2] font-mono text-base font-black text-[#231c17]">
                        Ø
                      </span>
                      <span className="mt-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#8c7a6b]">
                        {item.brand}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-3.5 flex flex-1 flex-col">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#fdebd8] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-[#b44813]">
                      {item.badge}
                    </span>
                    {isLiveES && live?.in_stock && !live?.is_out_of_stock && (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
                        ✓ En stock
                      </span>
                    )}
                    {showDiscount && (
                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-white">
                        -{live?.savings_percentage}%
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-base font-extrabold leading-snug text-[#231c17]">
                    {item.name}
                  </h3>
                  <p className="mt-1 flex-1 text-xs leading-relaxed text-[#5a4d43]">
                    {item.bestFor}
                  </p>

                  {/* Strict Hybrid Live EUR Price — ONLY in ES when live === true & price_display exists */}
                  {showPrice && (
                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="font-display text-xl font-black text-[#231c17]">
                        {live?.price_display}
                      </span>
                      {showList && (
                        <span className="font-mono text-xs text-[#8c7a6b] line-through">
                          {live?.list_price_display}
                        </span>
                      )}
                    </div>
                  )}

                  {isLiveES && live?.is_out_of_stock && (
                    <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-900">
                      ⚠ Temporalmente sin stock
                    </p>
                  )}

                  <a
                    href={href}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#f59e0b] px-4 py-2 text-xs font-extrabold text-[#231c17] shadow-xs transition-all hover:bg-[#fbbf24]"
                  >
                    <span>Ver en {region === "ES" ? "Amazon.es" : "Amazon.com"}</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {region === "ES" && fetchedLabel && (
          <p className="mt-4 font-mono text-[10px] text-[#7a6b5e]">
            Precios y disponibilidad de Amazon.es actualizados el {fetchedLabel}. Sujetos a cambios
            en el momento de la compra.
          </p>
        )}
      </div>
    </section>
  );
}
