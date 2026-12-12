// School email verification, pure parts: which email may speak for which website, and the code's life cycle.
// The real service (Postgres) and the mock store both run this same code, so the rules cannot drift.
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { HttpError } from "@/lib/api/errors";

// ---- domains --------------------------------------------------------------------------------------------------

/** Second-level labels that sit under a two-letter country code (co.uk, com.al, edu.xk ...). No full public-suffix list: kept small on purpose. */
const SECOND_LEVEL = new Set(["co", "com", "org", "net", "edu", "ac", "gov", "mil", "ltd", "plc", "sch"]);
/** Free mailbox providers (first label of the registrable domain): anyone can open one, so it proves nothing about a school. */
const FREE_MAIL = new Set([
  "gmail", "googlemail", "hotmail", "outlook", "live", "msn", "yahoo", "ymail", "icloud", "me", "mac", "proton", "protonmail", "pm",
  "gmx", "aol", "yandex", "zoho", "tutanota", "tuta", "mail", "inbox", "fastmail", "hey",
]);
const HOST = /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/;
const EMAIL = /^[a-z0-9._%+-]{1,64}@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;

/** `www.college.edu.al` → `college.edu.al`; `portal.uni-pr.edu` → `uni-pr.edu`. */
export function registrableDomain(host: string): string {
  const labels = host.toLowerCase().split(".");
  if (labels.length <= 2) return labels.join(".");
  const tld = labels[labels.length - 1];
  const keep = tld.length === 2 && SECOND_LEVEL.has(labels[labels.length - 2]) ? 3 : 2;
  return labels.slice(-keep).join(".");
}

export function isFreeMailDomain(domain: string): boolean {
  return FREE_MAIL.has(registrableDomain(domain).split(".")[0]);
}

/** True when `emailDomain` is the website's registrable domain or a subdomain of it. `evil.com` and `notcollege.edu` never match `college.edu`. */
export function domainMatches(emailDomain: string, websiteHost: string): boolean {
  const root = registrableDomain(websiteHost);
  const d = emailDomain.toLowerCase();
  return d === root || d.endsWith(`.${root}`);
}

export const emailDomainOf = (email: string): string => email.slice(email.lastIndexOf("@") + 1).toLowerCase();

/** An https website → its origin (`https://college.edu`), or null. No credentials, no port, no IP address, no localhost. */
export function normaliseWebsite(input: unknown): { origin: string; host: string } | null {
  if (typeof input !== "string" || input.length > 300) return null;
  let u: URL;
  try { u = new URL(input.trim()); } catch { return null; }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
  const host = u.hostname.toLowerCase();
  if (!HOST.test(host) || /^[0-9.]+$/.test(host)) return null;
  return { origin: `https://${host}`, host };
}

/** Throws a 400 with a clear message unless the website is https and the email is on its domain (and not a free mailbox). */
export function validateSchoolEmail(website: unknown, email: unknown): { website: string; email: string; domain: string } {
  const site = normaliseWebsite(website);
  if (!site) throw new HttpError(400, "invalid_website", "Enter the school's own website, starting with https:// (for example https://college.edu).");
  const mail = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (!EMAIL.test(mail) || mail.length > 254) throw new HttpError(400, "invalid_email", "Enter a valid email address.");
  const domain = emailDomainOf(mail);
  if (isFreeMailDomain(domain) || isFreeMailDomain(site.host))
    throw new HttpError(400, "free_mail", "Free mailboxes (Gmail, Outlook, Yahoo ...) cannot verify a school. Use an address on the school's own website domain.");
  if (!domainMatches(domain, site.host))
    throw new HttpError(400, "domain_mismatch", `The email must be on the website's domain (${registrableDomain(site.host)}), not @${domain}.`);
  return { website: site.origin, email: mail, domain };
}

// ---- the code -------------------------------------------------------------------------------------------------

export const CODE_TTL_MS = 15 * 60_000;
export const MAX_ATTEMPTS = 5;
export const RESEND_GAP_MS = 60_000;
export const MAX_SENDS_PER_HOUR = 5;

/** What is stored per school. `hash` is empty once the code is used up or spent. */
export type CodeState = { email: string; salt: string; hash: string; expiresAt: number; attempts: number; sent: number[] };

export const hashCode = (code: string, salt: string): string => createHash("sha256").update(`${salt}:${code}`).digest("hex");

/** A new code and the state to store, or a 429 when the school asks too often (1 a minute, 5 an hour; all addresses together). */
export function issueCode(prev: CodeState | null, email: string, now = Date.now()): { code: string; state: CodeState } {
  const sent = (prev?.sent ?? []).filter((t) => now - t < 3_600_000);
  const last = sent.at(-1);
  if (last !== undefined && now - last < RESEND_GAP_MS)
    throw new HttpError(429, "too_many_requests", `Wait ${Math.ceil((RESEND_GAP_MS - (now - last)) / 1000)} seconds before asking for another code.`);
  if (sent.length >= MAX_SENDS_PER_HOUR)
    throw new HttpError(429, "too_many_requests", "Too many codes requested in the last hour. Try again later.");
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const salt = randomBytes(16).toString("hex");
  return { code, state: { email, salt, hash: hashCode(code, salt), expiresAt: now + CODE_TTL_MS, attempts: 0, sent: [...sent, now] } };
}

export type CodeCheck = { ok: true; state: CodeState } | { ok: false; state: CodeState | null; error: HttpError };

/** Checks a typed code. `state` is what to store next (a wrong guess counts); `ok` consumes the code. */
export function checkCode(state: CodeState | null, email: string, typed: unknown, now = Date.now()): CodeCheck {
  const fail = (status: number, code: string, message: string, next: CodeState | null = state): CodeCheck => ({ ok: false, state: next, error: new HttpError(status, code, message) });
  if (!state || !state.hash || state.email !== email) return fail(400, "no_code", "Ask for a code first.");
  if (now > state.expiresAt) return fail(410, "code_expired", "This code has expired. Ask for a new one.");
  const code = typeof typed === "string" ? typed.trim() : "";
  if (!/^[0-9]{6}$/.test(code)) return fail(400, "wrong_code", "Enter the 6-digit code from the email.");
  const good = timingSafeEqual(Buffer.from(hashCode(code, state.salt), "hex"), Buffer.from(state.hash, "hex"));
  if (good) return { ok: true, state: { ...state, hash: "" } };
  const attempts = state.attempts + 1;
  if (attempts >= MAX_ATTEMPTS)
    return fail(429, "too_many_attempts", "Too many wrong codes. Ask for a new code.", { ...state, attempts, hash: "" });
  return fail(400, "wrong_code", `That code is wrong. ${MAX_ATTEMPTS - attempts} ${MAX_ATTEMPTS - attempts === 1 ? "try" : "tries"} left.`, { ...state, attempts });
}

export function codeEmail(code: string, school: string): { subject: string; text: string } {
  return {
    subject: "Ura: your school email verification code",
    text:
      `Your Ura verification code for ${school} is ${code}\n\n` +
      `It expires in 15 minutes. If you did not ask for it, ignore this email.\n\n` +
      `Kodi juaj i verifikimit në Ura për ${school} është ${code}. Skadon pas 15 minutash.\n`,
  };
}
