"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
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
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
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
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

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
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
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
        <div className="flex h-[510px] w-[355px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#d9c7af] bg-white shadow-2xl">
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
                  En línea · Brocas, Tacos y Taladros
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
              <div
                key={idx}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#231c17] text-white"
                      : "border border-[#e4d8c8] bg-white text-[#231c17] shadow-xs"
                  }`}
                >
                  {m.content}
                </div>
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
