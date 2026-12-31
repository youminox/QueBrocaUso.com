"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  setUserAmazonRegion,
  type AmazonLinkSpec,
  type AmazonStoreRegion,
} from "@/lib/amazon";

interface AmazonButtonProps {
  spec: AmazonLinkSpec;
  label?: string;
  variant?: "primary" | "secondary" | "compact";
  className?: string;
  showRegionToggle?: boolean;
  liveUrl?: string | null;
  livePriceDisplay?: string | null;
  isLiveES?: boolean;
}

export default function AmazonButton({
  spec,
  label = "Ver en Amazon",
  variant = "primary",
  className = "",
  showRegionToggle = false,
  liveUrl,
  livePriceDisplay,
  isLiveES = false,
}: AmazonButtonProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const detail = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("qbu-region-change", onRegion);
    return () => window.removeEventListener("qbu-region-change", onRegion);
  }, []);

  const href = region === "ES" && liveUrl ? liveUrl : buildAmazonUrl(spec, region);
  const storeBadge = region === "ES" ? "Amazon.es" : "Amazon.com";
  const showPricePill = Boolean(region === "ES" && isLiveES && livePriceDisplay);

  const baseClass =
    variant === "primary"
      ? "inline-flex items-center justify-center gap-2 rounded-full bg-[#f59e0b] px-5 py-2.5 text-sm font-extrabold text-[#231c17] shadow-sm transition-all hover:bg-[#fbbf24] hover:-translate-y-0.5"
      : variant === "compact"
      ? "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#231c17] px-3.5 py-1.5 text-xs font-bold text-white transition-all hover:bg-[#d95d1e]"
      : "inline-flex items-center justify-center gap-2 rounded-full border border-[#231c17]/25 bg-white px-4 py-2.5 text-sm font-bold text-[#231c17] transition-all hover:border-[#d95d1e] hover:text-[#d95d1e]";

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <a
        href={href}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        className={baseClass}
      >
        <span>{label}</span>
        {showPricePill && (
          <span className="rounded-full bg-[#231c17] px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#f59e0b]">
            {livePriceDisplay}
          </span>
        )}
        <span className="rounded-full bg-black/12 px-2 py-0.5 font-mono text-[10px] font-bold">
          {storeBadge}
        </span>
      </a>
      {showRegionToggle && (
        <div className="inline-flex items-center rounded-full border border-[#e4d8c8] bg-[#faf7f2] p-0.5 text-[11px] font-bold">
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
      )}
    </div>
  );
}
