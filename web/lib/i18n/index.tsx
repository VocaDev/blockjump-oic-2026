"use client";
// T3 (Tringa): language context for the verify and employer pages, keyed dictionaries (sq.json, en.json).
// v3: one source of truth for the language in the whole app. The state lives in app/issuer/_ui/lang-core
// (localStorage "ura_lang", ?lang= in the URL wins, <html lang> follows), so the switch in the sidebar, the
// landing page, the login page and here are always the same and change every page at once.
// The product is bilingual (Albanian, English). A first visit follows the browser language (sq, en; de reads English; else English).
// de.json stays for the dictionary tests; "de" maps to English.
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { getLang, setLang as setCoreLang, subscribe } from "@/app/issuer/_ui/lang-core";
import { DEFAULT_LANG, LANGS, DICTS, formatDay, formatTime, isLang, translate, type Key, type Lang, type Params } from "./dict";

export { LANGS, DICTS, formatDay, formatTime, isLang, translate, type Key, type Lang, type Params };

/** The two languages the interface offers. */
export const UI_LANGS = ["sq", "en"] as const;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key | string, params?: Params) => string;
  time: (at: string | number | null | undefined) => string;
  day: (ymd: string | undefined) => string;
};

const I18nCtx = createContext<Ctx | null>(null);

function useCoreLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => DEFAULT_LANG as "sq");
}

function makeCtx(lang: Lang): Ctx {
  return {
    lang,
    setLang: (l) => setCoreLang(l === "sq" ? "sq" : "en"),
    t: (key, params) => translate(lang, key, params),
    time: (at) => formatTime(lang, at),
    day: (ymd) => formatDay(lang, ymd),
  };
}

export function I18nProvider({ children }: { children: ReactNode; initial?: Lang }) {
  const lang = useCoreLang();
  const value = useMemo(() => makeCtx(lang), [lang]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

/** Works inside or outside <I18nProvider>: both read the same language store. */
export function useI18n(): Ctx {
  const c = useContext(I18nCtx);
  const lang = useCoreLang();
  return useMemo(() => c ?? makeCtx(lang), [c, lang]);
}

/** SQ · EN switch (same look as the one in the app shell). */
export function LangSwitch({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div className={`u-lang ${dark ? "dark" : ""} ${className}`} role="group" aria-label={t("lang.label")}>
      {UI_LANGS.map((l) => (
        <button key={l} type="button" lang={l} aria-pressed={l === lang} title={DICTS[l]["lang.name"]} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
