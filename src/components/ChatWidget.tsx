"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import { formatAmazonFetchedAt } from "@/lib/amazon-creators-client";

export interface ChatRecommendedProduct {
  id?: string;
  asin?: string | null;
  title: string;
  badge?: string | null;
  why?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean | null;
  fetched_at?: string | null;
  live?: boolean;
  region?: AmazonStoreRegion;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor técnico de QueBrocaUso.com. Dime qué material quieres perforar (hormigón, porcelanato, acero inoxidable, pladur, madera) y qué taladro tienes, y te indico la broca exacta, el diámetro, el taco y las RPM ideales.";

const INITIAL_SUGGESTIONS = [
  "¿Qué broca uso para perforar porcelanato sin romperlo?",
  "¿Qué taco y broca necesito para colgar una TV de 65\" en ladrillo hueco?",
  "¿DeWalt DCD796 o Bosch GSB 18V-55 para casa y obra?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("qbu-visitor");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (ev: Event) => {
      const detail = (ev as CustomEvent<AmazonStoreRegion>).detail;
      if (detail === "ES" || detail === "US") setRegion(detail);
    };
    window.addEventListener("qbu-region-change", onRegion);

    try {
      let vid = localStorage.getItem("qbu_visitor_id");
      if (!vid) {
        vid = `qbu-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("qbu_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore storage errors
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener("qbu-region-change", onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackProductClick(prod: ChatRecommendedProduct) {
    try {
      const payload = JSON.stringify({
        action: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: prod.asin || prod.id || "chat-product",
        article_title: prod.title,
        category: "chat-product",
        target_url: prod.url,
        page_url: window.location.href,
      });
      if (typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(
          CHAT_ENDPOINT,
          new Blob([payload], { type: "application/json" })
        );
        return;
      }
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // never block link click
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const currentRegion = detectUserAmazonRegion();
    setRegion(currentRegion);
    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba en unos segundos o usa nuestro Buscador Interactivo de Brocas arriba.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, selecciona tu material en el Buscador Interactivo de QueBrocaUso.com para ver la broca y el taco exactos.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="flex h-[540px] w-[375px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#d9c7af] bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-[#231c17] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d95d1e] font-mono text-xs font-black text-white">
                Ø
              </span>
              <div>
                <p className="font-display text-sm font-extrabold leading-tight">
                  Asesor QueBrocaUso
                </p>
                <p className="font-mono text-[10px] text-[#f59e0b]">
                  En línea · Brocas, Tacos y Taladros ({region})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="cursor-pointer rounded-lg px-2 py-1 text-xs text-[#e8d8c3] hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#faf7f2] p-3.5 text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                      m.role === "user"
                        ? "bg-[#231c17] text-white"
                        : "border border-[#e4d8c8] bg-white text-[#231c17] shadow-xs"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>

                {/* Rich Visual Amazon Product Cards from AI Chat Super-Power */}
                {m.role === "assistant" &&
                  m.recommended_products &&
                  m.recommended_products.length > 0 && (
                    <div className="space-y-2 pl-1">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#b44813]">
                        Recomendaciones verificadas en Amazon
                      </p>
                      {m.recommended_products.map((prod, pIdx) => {
                        const effectiveRegion = prod.region || region;
                        const isLiveES = Boolean(
                          effectiveRegion === "ES" && prod.live === true
                        );
                        const showPrice = Boolean(isLiveES && prod.price_display);
                        const showList = Boolean(
                          showPrice &&
                            prod.list_price_display &&
                            prod.list_price_display !== prod.price_display
                        );
                        const showDiscount = Boolean(
                          showPrice &&
                            typeof prod.savings_percentage === "number" &&
                            prod.savings_percentage > 0
                        );
                        const fetchedLabel = showPrice
                          ? formatAmazonFetchedAt(prod.fetched_at)
                          : "";

                        return (
                          <div
                            key={`${prod.asin || prod.title}-${pIdx}`}
                            className="rounded-xl border border-[#e4d8c8] bg-white p-2.5 shadow-2xs"
                          >
                            <div className="flex items-start gap-2.5">
                              {prod.image_url && (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#eee5d9] bg-white p-1.5">
                                  <img
                                    src={prod.image_url}
                                    alt={prod.title}
                                    loading="lazy"
                                    className="max-h-full max-w-full object-contain"
                                  />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1">
                                  {prod.badge && (
                                    <span className="rounded-full bg-[#fdebd8] px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#b44813]">
                                      {prod.badge}
                                    </span>
                                  )}
                                  {isLiveES && prod.in_stock && !prod.is_out_of_stock && (
                                    <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-700">
                                      ✓ En stock
                                    </span>
                                  )}
                                  {showDiscount && (
                                    <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white">
                                      -{prod.savings_percentage}%
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 line-clamp-2 font-display text-xs font-extrabold leading-snug text-[#231c17]">
                                  {prod.title}
                                </p>

                                {prod.why && (
                                  <p className="mt-0.5 line-clamp-2 text-[11px] text-[#5a4d43]">
                                    {prod.why}
                                  </p>
                                )}

                                {showPrice && (
                                  <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                                    <span className="font-display text-sm font-black text-[#231c17]">
                                      {prod.price_display}
                                    </span>
                                    {showList && (
                                      <span className="font-mono text-[10px] text-[#8c7a6b] line-through">
                                        {prod.list_price_display}
                                      </span>
                                    )}
                                  </div>
                                )}

                                {isLiveES && prod.is_out_of_stock && (
                                  <p className="mt-1 font-mono text-[10px] font-bold text-amber-800">
                                    ⚠ Temporalmente sin stock
                                  </p>
                                )}

                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  onClick={() => trackProductClick(prod)}
                                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#f59e0b] px-3 py-1 text-[11px] font-extrabold text-[#231c17] transition-colors hover:bg-[#fbbf24]"
                                >
                                  <span>
                                    Ver en {effectiveRegion === "ES" ? "Amazon.es" : "Amazon.com"}
                                  </span>
                                  <span>→</span>
                                </a>

                                {fetchedLabel && (
                                  <p className="mt-1 font-mono text-[9px] text-[#8c7a6b]">
                                    Act. {fetchedLabel}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#e4d8c8] bg-white px-3.5 py-2 text-[#5a4d43]">
                  Calculando broca y taco...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#e4d8c8] bg-[#f6eee2] px-3 py-2">
              {suggestions.slice(0, 3).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="cursor-pointer rounded-full border border-[#d9c7af] bg-white px-2.5 py-1 text-left text-[11px] font-semibold text-[#231c17] hover:border-[#d95d1e] hover:text-[#d95d1e]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#e4d8c8] bg-white p-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: ¿Broca para colgar mueble en pladur?"
              className="flex-1 rounded-full border border-[#d9c7af] bg-[#faf7f2] px-3.5 py-2 text-xs text-[#231c17] placeholder:text-[#8c7a6b] focus:border-[#d95d1e] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="cursor-pointer rounded-full bg-[#231c17] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#d95d1e] disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir chat de asesoría técnica de brocas"
          className="juno-pill-btn cursor-pointer border border-white/20 !py-2.5 !pr-4 !pl-3 shadow-2xl"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#d95d1e] font-mono text-xs font-black text-white">
            Ø
          </span>
          <span className="text-xs font-extrabold">¿Qué broca uso? Chat</span>
        </button>
      )}
    </div>
  );
}
