import { isDate } from "@/lib/certs/dates";

export const ISSUER_STATUSES = ["pending", "verified", "accredited", "suspended", "withdrawn"] as const;
export type IssuerStatus = (typeof ISSUER_STATUSES)[number];
export type Accreditation = { body: string; reference: string; validUntil: string };

export function isVerified(status: unknown): boolean {
  return status === "verified" || status === "accredited";
}

export function verificationStatus(status: string): string {
  return isVerified(status) ? "verified" : status;
}

export function isNui(value: unknown): value is string {
  return typeof value === "string" && value.length === 9 && /^[0-9]+$/.test(value);
}

export function isAsciiText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max && !/[^\x20-\x7e]/.test(value);
}

export function readAccreditation(value: unknown): Accreditation | undefined {
  if (!value || typeof value !== "object") return;
  const { body, reference, validUntil } = value as Record<string, unknown>;
  if (!isAsciiText(body, 120) || !isAsciiText(reference, 60) || !isDate(validUntil)) return;
  return { body: body.trim(), reference: reference.trim(), validUntil };
}
