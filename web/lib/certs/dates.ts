/** A real calendar day in the same sortable YYYY-MM-DD format used in certificate records. */
export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/**
 * Issue date after today. Today is read in UTC with one day of slack, so an issuer ahead of UTC
 * (e.g. Kosovo, just after midnight) can still issue "today".
 */
export function isFutureDate(issuedOn: string, now = new Date()): boolean {
  return issuedOn > new Date(now.getTime() + 24 * 3600 * 1000).toISOString().slice(0, 10);
}

export function validExpiry(expiresOn: unknown, issuedOn: unknown): boolean {
  return expiresOn === undefined || (isDate(expiresOn) && isDate(issuedOn) && expiresOn >= issuedOn);
}

export function hasExpired(expiresOn: string, now = new Date()): boolean {
  return expiresOn < now.toISOString().slice(0, 10);
}
