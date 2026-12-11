"use client";
// T3 (Tringa): language context for the verify and employer pages. Choice is kept in localStorage
// ("ura_lang") and can be forced with ?lang=en. Default: Albanian.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_LANG, LANGS, DICTS, formatDay, formatTime, isLang, translate, type Key, type Lang, type Params } from "./dict";

export { LANGS, DICTS, formatDay, formatTime, isLang, translate, type Key, type Lang, type Params };

const STORAGE = "ura_lang";

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: Key | string, params?: Params) => string;
  time: (at: string | number | null | undefined) => string;
  day: (ymd: string | undefined) => string;
};

const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ children, initial }: { children: ReactNode; initial?: Lang }) {
  const [lang, setLangState] = useState<Lang>(initial ?? DEFAULT_LANG);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(STORAGE);
    } catch {
      /* private mode */
    }
    const pick = isLang(fromUrl) ? fromUrl : isLang(saved) ? saved : null;
    if (pick) setLangState(pick);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE, l);
    } catch {
      /* private mode */
    }
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      t: (key, params) => translate(lang, key, params),
      time: (at) => formatTime(lang, at),
      day: (ymd) => formatDay(lang, ymd),
    }),
    [lang, setLang],
  );
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n(): Ctx {
  const c = useContext(I18nCtx);
  if (!c) throw new Error("useI18n outside <I18nProvider>");
  return c;
}

/** SQ · EN · DE buttons. */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div className={`vr-lang ${className}`} role="group" aria-label={t("lang.label")}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          className={l === lang ? "on" : ""}
          aria-pressed={l === lang}
          title={DICTS[l]["lang.name"]}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
