import { isDate } from "@/lib/certs/dates";

export const ISSUER_STATUSES = ["pending", "verified", "accredited", "suspended", "withdrawn"] as const;
export type IssuerStatus = (typeof ISSUER_STATUSES)[number];
export type Accreditation = { body: string; reference: string; validUntil: string };

export function isVerified(status: unknown): boolean {
  return status === "verified" || status === "accredited";
}

/** True when a school may not issue (suspended, withdrawn, pending). Unknown while the profile is still loading. */
export const cannotIssue = (issuer: { status: unknown } | null | undefined): boolean => !!issuer && !isVerified(issuer.status);

export function verificationStatus(status: string): string {
  return isVerified(status) ? "verified" : status;
}

export function isNui(value: unknown): value is string {
  return typeof value === "string" && value.length === 9 && /^[0-9]+$/.test(value);
}

/**
 * Plain single-line text: letters of any alphabet (për, Straße), digits, punctuation, symbols and ordinary spaces.
 * No control characters, line breaks, tabs, or invisible/bidi format characters. The chain bytes escape non-ASCII (tar/canonical.ts).
 */
export function isPlainText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max && /^[\p{L}\p{M}\p{N}\p{P}\p{S} ]+$/u.test(value);
}

export function readAccreditation(value: unknown): Accreditation | undefined {
  if (!value || typeof value !== "object") return;
  const { body, reference, validUntil } = value as Record<string, unknown>;
  if (!isPlainText(body, 120) || !isPlainText(reference, 60) || !isDate(validUntil)) return;
  return { body: body.trim().normalize("NFC"), reference: reference.trim().normalize("NFC"), validUntil };
}
