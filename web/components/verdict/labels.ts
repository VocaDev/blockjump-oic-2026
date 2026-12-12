// Verdict → colour, icon, and the translated note lines. Shared by the verify page and the employer table.
import type { Note, Verdict } from "@/lib/verify/types";
import { verificationStatus } from "@/lib/issuers/details";

export type Tone = "green" | "amber" | "red" | "grey";

export const TONE: Record<Verdict | "error", Tone> = {
  valid: "green",
  changed: "amber",
  revoked: "red",
  expired: "red",
  forged: "red",
  not_accredited_on_day: "red",
  error: "grey",
};

export const ICON: Record<Tone, string> = { green: "✓", amber: "!", red: "✕", grey: "?" };

type T = (key: string, params?: Record<string, string | number | undefined>) => string;
type Time = (at: string | number | null | undefined) => string;

/** One note in the reader's language; times are re-formatted, statuses translated. */
export function noteLine(n: Note, t: T, time: Time): string {
  const p = { ...(n.params ?? {}) } as Record<string, string | number | undefined>;
  if (typeof p.at === "string") p.at = time(p.at);
  if (typeof p.since === "string") p.since = time(p.since);
  if (typeof p.status === "string") p.status = statusText(t, p.status);
  if (typeof p.what === "string") p.what = t(`what.${p.what}`);
  if ("reason" in p && !p.reason) p.reason = t("reason.none");
  return t(`note.${n.key}`, p);
}

export const statusText = (t: T, s: string | undefined) => (s ? t(`status.${verificationStatus(s)}`) : "—");

/** The record is intact and only the dropped file differs: same red verdict, but the card says what happened. */
export function isFileOnly(r: { verdict: Verdict; notes: Note[] }): boolean {
  return r.verdict === "forged" && r.notes.some((n) => n.key === "pdf_no_match");
}
/** Unknown code: nothing was registered under it (forged only because there is no record). */
export const isUnknown = (r: { verdict: Verdict; notes: Note[] }) => r.verdict === "forged" && r.notes.some((n) => n.key === "not_registered");
/** i18n key suffix for the headline: its own text for "file differs", "file belongs to another certificate" and "no such code". */
export function verdictKey(r: { verdict: Verdict; notes: Note[] }, fileOther = false): string {
  if (isUnknown(r)) return "not_found";
  if (isFileOnly(r)) return fileOther ? "forged_other" : "forged_file";
  return r.verdict;
}

/** A red verdict (revoked, expired, forged, not accredited on the day): nothing under it may look green or positive. */
export const isRed = (r: { verdict: Verdict }): boolean => TONE[r.verdict] === "red";

/** The record itself passed the check (a file-only mismatch counts: the record is intact). Same test FourFacts uses. */
export const isTrusted = (r: { verdict: Verdict; notes: Note[] }): boolean => r.verdict !== "forged" || isFileOnly(r);
