import { NextResponse, type NextRequest } from "next/server";
import type { IssuerStatusBody, IssuerSummary } from "@/lib/api/types";
import { apiError, isDate, isMock, isText, readJson, requireRole } from "@/lib/api/server";
import { setIssuerStatus as mockSetStatus, store } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { setIssuerStatus } from "@/lib/certs/service";

const STATUSES = ["accredited", "suspended", "withdrawn"];

/** Accreditor only: each status change = PUT on the ISSUER TAR (version + 1). */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ issuerId: string }> }) {
  const user = await requireRole(req, ["accreditor"]);
  if (user instanceof NextResponse) return user;
  const { issuerId } = await params;
  const b = await readJson<IssuerStatusBody & { reason?: string }>(req);
  if (!b || !STATUSES.includes(b.status) || !isDate(b.effectiveFrom) || !isText(b.accreditationRef, 60) || (b.reason !== undefined && !isText(b.reason, 200)))
    return apiError(400, "bad_request", "status, effectiveFrom (YYYY-MM-DD) and accreditationRef are required");
  if (!isMock()) return guarded(async (d) => NextResponse.json<IssuerSummary>(await setIssuerStatus(d, user, issuerId, b)));
  const issuer = store().issuers.find((i) => i.issuerId === issuerId);
  if (!issuer) return apiError(404, "not_found", `No issuer ${issuerId}`);
  return NextResponse.json<IssuerSummary>(mockSetStatus(user, issuer, b));
}
