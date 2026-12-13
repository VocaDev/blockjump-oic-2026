import { HttpError } from "@/lib/api/errors";
import type { IssuerStatusBody } from "@/lib/api/types";
import { isDate } from "@/lib/certs/dates";
import { isPlainText, isNui, isVerified, readAccreditation, type Accreditation } from "./details";

export type IssuerChange = { status: IssuerStatusBody } | { accreditation: Accreditation | null };

export function applyIssuerChange(previous: Record<string, unknown>, nui: unknown, change: IssuerChange, emailVerified: boolean): Record<string, unknown> {
  const next = { ...previous };
  if ("status" in change) {
    const { status, effectiveFrom, reason } = change.status;
    if ((!isVerified(status) && status !== "suspended" && status !== "withdrawn") || !isDate(effectiveFrom))
      throw new HttpError(400, "bad_request", "Choose a verification status and a valid effective date.");
    if ((status === "suspended" || reason !== undefined) && !isPlainText(reason, 200))
      throw new HttpError(400, "invalid_reason", "Enter a suspension reason in plain text (letters, digits and punctuation, up to 200 characters).");
    if (isVerified(status)) {
      if (!isNui(nui)) throw new HttpError(400, "invalid_nui", "The school needs a 9-digit NUI before it can be verified.");
      if (!emailVerified) throw new HttpError(409, "email_not_verified", "The school has not verified an email on its own website domain yet.");
      next.nui = nui;
    }
    next.status = isVerified(status) ? "verified" : status;
    next.effectiveFrom = effectiveFrom;
    delete next.reason;
    if (reason) next.reason = reason.trim().normalize("NFC");
    return next;
  }

  if (change.accreditation === null) {
    delete next.accreditation;
    next.accreditationRef = "";
    return next;
  }
  const accreditation = readAccreditation(change.accreditation);
  if (!accreditation)
    throw new HttpError(400, "invalid_accreditation", "Enter the accrediting body and reference in plain text, and a valid date in YYYY-MM-DD format.");
  next.accreditation = accreditation;
  next.accreditationRef = accreditation.reference;
  return next;
}

export function requireVerifiedSchool(status: unknown) {
  if (!isVerified(status))
    throw new HttpError(403, "school_not_verified", "Your school must be verified to issue or correct certificates.");
}
