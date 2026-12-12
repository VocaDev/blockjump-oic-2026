import { NextResponse, type NextRequest } from "next/server";
import type { IssuerStatusBody, IssuerSummary } from "@/lib/api/types";
import { apiError, isMock, readJson, requireRole } from "@/lib/api/server";
import { changeIssuer } from "@/lib/api/mock/store";
import { guarded, handleServiceErrors } from "@/lib/certs/deps";
import { setIssuerStatus } from "@/lib/certs/service";

/** Verifier only: each status change writes a new ISSUER TAR version. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ issuerId: string }> }) {
  const user = await requireRole(req, ["accreditor"]);
  if (user instanceof NextResponse) return user;
  const { issuerId } = await params;
  const b = await readJson<IssuerStatusBody>(req);
  if (!b) return apiError(400, "bad_request", "Provide a status and effective date.");
  if (!isMock()) return guarded(async (d) => NextResponse.json<IssuerSummary>(await setIssuerStatus(d, user, issuerId, b)));
  return handleServiceErrors(() => NextResponse.json<IssuerSummary>(changeIssuer(user, issuerId, { status: b })));
}
