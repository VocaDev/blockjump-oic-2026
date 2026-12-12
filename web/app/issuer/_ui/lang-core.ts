// Language state without React or JSX, so plain modules (CSV parser, error texts) and tests can use it.
// Same switch as web/lib/i18n: localStorage "ura_lang", ?lang= wins, <html lang> follows; "de" falls back to "en".
// No saved choice and no ?lang=: Albanian (the product default). English is one tap away on every page and is remembered.
export type Lang = "sq" | "en";
const KEY = "ura_lang";
let current: Lang = "sq";
let ready = false;
const subs = new Set<() => void>();

function norm(v: string | null | undefined): Lang | null {
  if (v === "sq") return "sq";
  if (v === "en" || v === "de") return "en";
  return null;
}

function init() {
  if (ready || typeof window === "undefined") return;
  ready = true;
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
  current = norm(new URLSearchParams(location.search).get("lang")) ?? norm(saved) ?? "sq";
  document.documentElement.lang = current;
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    const l = norm(e.newValue);
    if (l && l !== current) { current = l; document.documentElement.lang = l; subs.forEach((f) => f()); }
  });
}

export function getLang(): Lang { init(); return current; }

export function setLang(l: Lang) {
  init();
  current = l;
  try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
  document.documentElement.lang = l;
  subs.forEach((f) => f());
}

export function subscribe(f: () => void) { init(); subs.add(f); return () => { subs.delete(f); }; }

/** Plain function for code outside React (error texts). */
export const tr = (sq: string, en: string) => (getLang() === "en" ? en : sq);

