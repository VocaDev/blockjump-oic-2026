"use client";
// SQ / EN for the staff pages, login and landing (premium UI).
// Same switch as the verify and employer pages (web/lib/i18n): localStorage "ura_lang", ?lang= in the URL wins,
// <html lang> follows. So a language chosen on /v carries over here and back. Those pages also offer "de";
// here "de" falls back to English. Strings are written inline as L("shqip", "English") so the Albanian stays readable.
import { useSyncExternalStore } from "react";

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

function subscribe(f: () => void) { init(); subs.add(f); return () => { subs.delete(f); }; }

/** Plain function for code outside React (error texts). */
export const tr = (sq: string, en: string) => (getLang() === "en" ? en : sq);

/** `L("Certifikatat", "Certificates")` picks the current language and re-renders on a switch. */
export function useLang() {
  const lang = useSyncExternalStore(subscribe, getLang, () => "sq" as Lang);
  const L = (sq: string, en: string) => (lang === "en" ? en : sq);
  return { lang, setLang, L };
}

export function LangToggle({ dark = false }: { dark?: boolean }) {
  const { lang, L } = useLang();
  return (
    <div className={`u-lang ${dark ? "dark" : ""}`} role="group" aria-label={L("Gjuha", "Language")}>
      {(["sq", "en"] as Lang[]).map((l) => (
        <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)} title={l === "sq" ? "Shqip" : "English"}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
