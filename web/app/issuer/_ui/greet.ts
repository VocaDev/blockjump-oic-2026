import type { Lang } from "@/lib/i18n/dict";

// Time-of-day greeting in the reader's language.
export function greeting(lang: Lang, d = new Date()): string {
  const h = d.getHours();
  if (lang === "de") return h < 12 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend";
  if (lang === "en") return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return h < 12 ? "Mirëmëngjes" : h < 18 ? "Mirëdita" : "Mirëmbrëma";
}
const MONTHS = { sq: ["Jan", "Shk", "Mar", "Pri", "Maj", "Qer", "Kor", "Gus", "Sht", "Tet", "Nën", "Dhj"], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
/** Last `n` months ending with the current one, as {key: "YYYY-MM", label}. */
export function lastMonths(lang: Lang, n = 6, now = new Date()) {
  const out: { key: string; label: string }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: MONTHS[lang === "sq" ? "sq" : "en"][d.getMonth()] });
  }
  return out;
}
