import { NextResponse, type NextRequest } from "next/server";
import type { IssuerStatusBody, IssuerSummary } from "@/lib/api/types";
import { apiError, isDate, isMock, isText, notImplemented, readJson, requireRole } from "@/lib/api/server";
import { setIssuerStatus, store } from "@/lib/api/mock/store";

const STATUSES = ["accredited", "suspended", "withdrawn"];

/** Accreditor only: each status change = PUT on the ISSUER TAR (version + 1). */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ issuerId: string }> }) {
  const user = await requireRole(req, ["accreditor"]);
  if (user instanceof NextResponse) return user;
  if (!isMock()) return notImplemented(); // A7
  const { issuerId } = await params;
  const issuer = store().issuers.find((i) => i.issuerId === issuerId);
  if (!issuer) return apiError(404, "not_found", `No issuer ${issuerId}`);
  const b = await readJson<IssuerStatusBody>(req);
  if (!b || !STATUSES.includes(b.status) || !isDate(b.effectiveFrom) || !isText(b.accreditationRef, 60))
    return apiError(400, "bad_request", "status, effectiveFrom (YYYY-MM-DD) and accreditationRef are required");
  return NextResponse.json<IssuerSummary>(setIssuerStatus(user, issuer, b));
}
