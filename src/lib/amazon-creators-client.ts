import { AMAZON_TAG_ES, type AmazonStoreRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at?: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleResult {
  ok: boolean;
  live: boolean;
  country: AmazonStoreRegion;
  partner_tag: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
  reason?: string;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonStoreRegion;
  partnerTag?: string;
}

const ASIN_RE = /^[A-Z0-9]{10}$/;
const MEMORY_TTL_MS = 10 * 60 * 1000;
const MAX_ASINS_PER_CALL = 10;
const MAX_QUERIES_PER_CALL = 6;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveItem>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const variationCache = new Map<
  string,
  CacheEntry<{ dimensions: string[]; variations: AmazonLiveVariation[] }>
>();
const inflightRequests = new Map<string, Promise<unknown>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = map.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    map.delete(key);
    return null;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T) {
  map.set(key, { value, expiresAt: Date.now() + MEMORY_TTL_MS });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

async function deduplicatedPost<T>(cacheKey: string, payload: Record<string, unknown>): Promise<T> {
  const existing = inflightRequests.get(cacheKey);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return (await res.json()) as T;
    } finally {
      clearTimeout(timer);
      inflightRequests.delete(cacheKey);
    }
  })();

  inflightRequests.set(cacheKey, promise);
  return promise;
}

/**
 * Fetches live Amazon Creators API data (ES only — strict hybrid mode).
 * Supports deduplication, in-memory caching, ASIN batching (up to 10),
 * search query chunking (up to 6 per request), and variation lookups.
 */
export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const country: AmazonStoreRegion = req.country === "US" ? "US" : "ES";
  const partnerTag = req.partnerTag || AMAZON_TAG_ES;

  // Strict Hybrid Mode: Creators API live pricing is exclusively for ES.
  if (country !== "ES") {
    return {
      ok: true,
      live: false,
      country,
      partner_tag: partnerTag,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
      reason: "region_not_es",
    };
  }

  const uniqueAsins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );
  const uniqueQueries = Array.from(
    new Set(
      (req.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  );
  const cleanVarAsin = req.variationAsin
    ? req.variationAsin.trim().toUpperCase()
    : "";
  const validVarAsin = ASIN_RE.test(cleanVarAsin) ? cleanVarAsin : "";

  const items: Record<string, AmazonLiveItem> = {};
  const searches: Record<string, AmazonLiveItem[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonLiveVariation[] = [];

  const missingAsins: string[] = [];
  for (const asin of uniqueAsins) {
    const cached = getCached(itemCache, `${country}:${partnerTag}:${asin}`);
    if (cached) {
      items[asin] = cached;
    } else {
      missingAsins.push(asin);
    }
  }

  const missingQueries: string[] = [];
  for (const q of uniqueQueries) {
    const cached = getCached(searchCache, `${country}:${partnerTag}:${q.toLowerCase()}`);
    if (cached) {
      searches[q] = cached;
    } else {
      missingQueries.push(q);
    }
  }

  let needVariations = false;
  if (validVarAsin) {
    const cachedVar = getCached(
      variationCache,
      `${country}:${partnerTag}:${validVarAsin}`
    );
    if (cachedVar) {
      dimensions = cachedVar.dimensions;
      variations = cachedVar.variations;
    } else {
      needVariations = true;
    }
  }

  const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_CALL);
  const queryChunks = chunkArray(missingQueries, MAX_QUERIES_PER_CALL);
  const totalBatches = Math.max(
    asinChunks.length,
    queryChunks.length,
    needVariations ? 1 : 0
  );

  let firstReason: string | undefined;

  if (totalBatches > 0) {
    const tasks = Array.from({ length: totalBatches }, (_, idx) => {
      const batchAsins = asinChunks[idx] || [];
      const batchQueries = queryChunks[idx] || [];
      const batchVarAsin = idx === 0 && needVariations ? validVarAsin : undefined;

      const payload: Record<string, unknown> = {
        action: "bundle",
        country: "ES",
        partner_tag: partnerTag,
        asins: batchAsins,
        search_queries: batchQueries,
      };
      if (batchVarAsin) {
        payload.variation_asin = batchVarAsin;
      }

      const key = `bundle:${partnerTag}:${batchAsins.join(",")}|${batchQueries
        .map((q) => q.toLowerCase())
        .join("||")}|${batchVarAsin || ""}`;

      return deduplicatedPost<Partial<AmazonBundleResult>>(key, payload)
        .then((res) => {
          if (res?.items && typeof res.items === "object") {
            for (const [asin, item] of Object.entries(res.items)) {
              if (item && item.asin) {
                items[asin] = item;
                setCached(itemCache, `${country}:${partnerTag}:${asin}`, item);
              }
            }
          }
          if (res?.searches && typeof res.searches === "object") {
            for (const [q, arr] of Object.entries(res.searches)) {
              if (Array.isArray(arr)) {
                searches[q] = arr;
                setCached(
                  searchCache,
                  `${country}:${partnerTag}:${q.toLowerCase()}`,
                  arr
                );
                for (const item of arr) {
                  if (item?.asin) {
                    setCached(itemCache, `${country}:${partnerTag}:${item.asin}`, item);
                  }
                }
              }
            }
          }
          if (batchVarAsin && Array.isArray(res?.variations)) {
            dimensions = Array.isArray(res.dimensions) ? res.dimensions : [];
            variations = res.variations;
            setCached(variationCache, `${country}:${partnerTag}:${batchVarAsin}`, {
              dimensions,
              variations,
            });
          }
          if (!firstReason && res?.reason) {
            firstReason = res.reason;
          }
        })
        .catch((err) => {
          if (!firstReason) {
            firstReason = err instanceof Error ? err.message : "fetch_failed";
          }
        });
    });

    await Promise.all(tasks);
  }

  const hasAnyLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((arr) => arr.length > 0) ||
    variations.length > 0;

  return {
    ok: true,
    live: hasAnyLive,
    country,
    partner_tag: partnerTag,
    items,
    searches,
    dimensions,
    variations,
    reason: hasAnyLive ? undefined : firstReason,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonStoreRegion = "ES",
  partnerTag: string = AMAZON_TAG_ES
): Promise<{ dimensions: string[]; variations: AmazonLiveVariation[] }> {
  if (country !== "ES") return { dimensions: [], variations: [] };
  const clean = asin.trim().toUpperCase();
  if (!ASIN_RE.test(clean)) return { dimensions: [], variations: [] };

  const cached = getCached(variationCache, `${country}:${partnerTag}:${clean}`);
  if (cached) return cached;

  try {
    const key = `variations:${partnerTag}:${clean}`;
    const res = await deduplicatedPost<{
      ok?: boolean;
      dimensions?: string[];
      variations?: AmazonLiveVariation[];
    }>(key, {
      action: "variations",
      country: "ES",
      partner_tag: partnerTag,
      asin: clean,
    });
    const value = {
      dimensions: Array.isArray(res?.dimensions) ? res.dimensions : [],
      variations: Array.isArray(res?.variations) ? res.variations : [],
    };
    setCached(variationCache, `${country}:${partnerTag}:${clean}`, value);
    return value;
  } catch {
    return { dimensions: [], variations: [] };
  }
}

export async function fetchAmazonSearchAlternatives(
  keywords: string,
  country: AmazonStoreRegion = "ES",
  partnerTag: string = AMAZON_TAG_ES,
  limit = 3
): Promise<AmazonLiveItem[]> {
  if (country !== "ES") return [];
  const clean = keywords.trim();
  if (!clean) return [];

  const cached = getCached(searchCache, `${country}:${partnerTag}:${clean.toLowerCase()}`);
  if (cached) return cached.slice(0, limit);

  try {
    const key = `search:${partnerTag}:${clean.toLowerCase()}:${limit}`;
    const res = await deduplicatedPost<{
      ok?: boolean;
      results?: AmazonLiveItem[];
    }>(key, {
      action: "search",
      country: "ES",
      partner_tag: partnerTag,
      keywords: clean,
      limit,
    });
    const arr = Array.isArray(res?.results) ? res.results : [];
    setCached(searchCache, `${country}:${partnerTag}:${clean.toLowerCase()}`, arr);
    return arr.slice(0, limit);
  } catch {
    return [];
  }
}

/**
 * Formats Amazon Creators API `fetched_at` ISO timestamp in es-ES format
 * for Amazon Associates Operating Agreement price/availability disclosure.
 */
export function formatAmazonFetchedAt(iso?: string | null): string {
  if (!iso) return "";
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return "";
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(dt);
  } catch {
    return "";
  }
}
