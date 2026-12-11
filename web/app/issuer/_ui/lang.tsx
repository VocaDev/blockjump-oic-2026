"use client";
// SQ / EN for the staff pages, login and landing (premium UI).
// Same switch as the verify and employer pages (web/lib/i18n): localStorage "ura_lang", ?lang= in the URL wins,
// <html lang> follows. So a language chosen on /v carries over here and back. Those pages also offer "de";
// here "de" falls back to English. Strings are written inline as L("shqip", "English") so the Albanian stays readable.
import { useSyncExternalStore } from "react";
import { getLang, setLang, subscribe, type Lang } from "./lang-core";

export { getLang, setLang, tr, type Lang } from "./lang-core";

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
