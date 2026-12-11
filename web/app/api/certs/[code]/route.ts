import { NextResponse, type NextRequest } from "next/server";
import type { CertSummary, UpdateCertBody } from "@/lib/api/types";
import { apiError, isMock, isText, readJson, requireRole } from "@/lib/api/server";
import { normCode, store, updateCert as mockUpdate } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { updateCert } from "@/lib/certs/service";

/** Revoke or correct = Registry PUT with a reason; v1 stays readable. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  const code = normCode((await params).code);
  if (!isMock()) {
    const b = await readJson<UpdateCertBody>(req);
    if (!b || (b.action !== "revoke" && b.action !== "correct") || !isText(b.reason) || (b.grade !== undefined && !isText(b.grade, 20)))
      return apiError(400, "bad_request", 'action ("revoke" | "correct") and reason are required; grade (optional) must be text');
    return guarded(async (d) => NextResponse.json<CertSummary>(await updateCert(d, user, code, b)));
  }
  const cert = store().certs.find((c) => c.summary.code === code && c.orgId === user.orgId);
  if (!cert) return apiError(404, "not_found", `No certificate ${code} in your organisation`);
  const b = await readJson<UpdateCertBody>(req);
  if (!b || (b.action !== "revoke" && b.action !== "correct") || !isText(b.reason))
    return apiError(400, "bad_request", 'action ("revoke" | "correct") and reason are required');
  if (cert.summary.status === "revoked") return apiError(409, "already_revoked", `${code} is already revoked`);
  return NextResponse.json<CertSummary>(mockUpdate(user, cert, b.action, b.reason));
}
