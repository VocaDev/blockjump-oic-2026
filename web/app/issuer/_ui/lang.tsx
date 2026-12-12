"use client";
// Bilingual copy uses L. Dictionary keys use the same selected language, including German.
import { useSyncExternalStore } from "react";
import { translate, type Params } from "@/lib/i18n/dict";
import { getLang, setLang, subscribe, type Lang } from "./lang-core";

export { getLang, setLang, tr, type Lang } from "./lang-core";

/** `L("Certifikatat", "Certificates")` picks the current language and re-renders on a switch. */
export function useLang() {
  const lang = useSyncExternalStore(subscribe, getLang, () => "sq" as Lang);
  const L = (sq: string, en: string) => (lang === "sq" ? sq : en);
  const t = (key: string, params?: Params) => translate(lang, key, params);
  return { lang, setLang, L, t };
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
