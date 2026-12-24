export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/quebrocauso-chat";

export const OPEN_CHAT_EVENT = "qbu-open-chat";
export const PREFILL_FINDER_EVENT = "qbu-prefill-finder";

export function openChat(initialPrompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_CHAT_EVENT, {
      detail: { prompt: initialPrompt || "" },
    })
  );
}

export function scrollToFinder(preset?: { materialId?: string; toolId?: string }) {
  if (typeof window === "undefined") return;
  if (preset) {
    window.dispatchEvent(new CustomEvent(PREFILL_FINDER_EVENT, { detail: preset }));
  }
  const el = document.getElementById("buscador-brocas");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/buscador/";
  }
}
