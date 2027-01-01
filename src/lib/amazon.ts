export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonLinkSpec {
  queryES: string;
  queryUS: string;
  asinES?: string;
  asinUS?: string;
}

/**
 * Generates an official Amazon Affiliate link with automatic geolocation store support:
 * - Spain & Europe (ES): amazon.es with tag=charlielingan-21
 * - USA & Latin America (US): amazon.com with tag=charlielingan-20
 */
export function buildAmazonUrl(spec: AmazonLinkSpec, region: AmazonStoreRegion): string {
  if (region === "ES") {
    if (spec.asinES) {
      return `https://www.amazon.es/dp/${spec.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    return `https://www.amazon.es/s?k=${encodeURIComponent(spec.queryES)}&tag=${AMAZON_TAG_ES}`;
  }
  if (spec.asinUS) {
    return `https://www.amazon.com/dp/${spec.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(spec.queryUS)}&tag=${AMAZON_TAG_US}`;
}

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") return "ES";
  try {
    const saved = window.localStorage.getItem("qbu_amazon_region_v2");
    if (saved === "ES" || saved === "US") return saved;
  } catch {
    // ignore storage errors
  }
  return "ES";
}

export function setUserAmazonRegion(region: AmazonStoreRegion) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem("qbu_amazon_region_v2", region);
    window.dispatchEvent(new CustomEvent("qbu-region-change", { detail: region }));
  } catch {
    // ignore
  }
}
