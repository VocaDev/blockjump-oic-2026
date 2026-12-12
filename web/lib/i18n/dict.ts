// T3 (Tringa): sq / en / de dictionaries and the plain (non-React) translate function.
import sq from "./sq.json";
import en from "./en.json";
import de from "./de.json";

export const LANGS = ["sq", "en", "de"] as const;
export type Lang = (typeof LANGS)[number];
export type Key = keyof typeof en;
export type Params = Record<string, string | number | undefined>;

export const DICTS: Record<Lang, Record<Key, string>> = { sq, en, de };
export const DEFAULT_LANG: Lang = "sq";
/** Intl locale per language (dates and times). */
export const LOCALE: Record<Lang, string> = { sq: "sq-AL", en: "en-GB", de: "de-DE" };

export const isLang = (x: unknown): x is Lang => typeof x === "string" && (LANGS as readonly string[]).includes(x);

/** t("note.revoked", {at, reason}) → text in `lang`; a missing key falls back to English, then to the key. */
export function translate(lang: Lang, key: Key | string, params: Params = {}): string {
  const s = (DICTS[lang] as Record<string, string>)[key] ?? (DICTS.en as Record<string, string>)[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, p: string) => (params[p] === undefined ? `{${p}}` : String(params[p])));
}

/** Date and time in the reader's language and time zone, e.g. "12 Dec 2026, 09:04". */
export function formatTime(lang: Lang, at: string | number | null | undefined): string {
  if (at === null || at === undefined || at === "") return "—";
  const d = typeof at === "number" ? new Date(at * 1000) : new Date(at);
  if (Number.isNaN(d.getTime())) return String(at);
  return new Intl.DateTimeFormat(LOCALE[lang], { dateStyle: "medium", timeStyle: "short", hourCycle: "h23" }).format(d);
}

/** A YYYY-MM-DD claim (issuedOn) as a date only, no time zone shift. */
export function formatDay(lang: Lang, ymd: string | undefined): string {
  if (!ymd) return "—";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return ymd;
  const date = new Date(`${ymd}T00:00:00Z`);
  if (!Number.isFinite(date.getTime())) return ymd;
  return new Intl.DateTimeFormat(LOCALE[lang], { dateStyle: "medium", timeZone: "UTC" }).format(date);
}
