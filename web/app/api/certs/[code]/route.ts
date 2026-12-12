import { readSubmission } from "@/lib/certs/submission";
import { NextResponse, type NextRequest } from "next/server";
import type { CertSummary, SignRequest, UpdateCertBody } from "@/lib/api/types";
import { apiError, isMock, isText, requireRole } from "@/lib/api/server";
import { normCode, store, updateCert as mockUpdate } from "@/lib/api/mock/store";
import { guarded, handleServiceErrors } from "@/lib/certs/deps";
import { updateCertOrSign } from "@/lib/certs/service";

/** Revoke or correct = Registry PUT with a reason; v1 stays readable. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  const code = normCode((await params).code);
  const submission = await readSubmission<UpdateCertBody>(req);
  if (submission instanceof NextResponse) return submission;
  const { body: b, pdf } = submission;
  if (pdf && isMock()) return apiError(400, "real_registry_required", "Original PDF registration requires the real Registry.");
  if (!isMock()) {
    if (!b || (b.action !== "revoke" && b.action !== "correct") || !isText(b.reason) || (b.grade !== undefined && !isText(b.grade, 20)))
      return apiError(400, "bad_request", 'action ("revoke" | "correct") and reason are required; grade (optional) must be text');
    return guarded(async (d) => {
      const r = await updateCertOrSign(d, user, code, b, pdf);
      return "needsSignature" in r ? NextResponse.json<SignRequest>(r, { status: 202 }) : NextResponse.json<CertSummary>(r);
    });
  }
  const cert = store().certs.find((c) => c.summary.code === code && c.orgId === user.orgId);
  if (!cert) return apiError(404, "not_found", `No certificate ${code} in your organisation`);
  if (!b || (b.action !== "revoke" && b.action !== "correct") || !isText(b.reason))
    return apiError(400, "bad_request", 'action ("revoke" | "correct") and reason are required');
  return handleServiceErrors(async () => NextResponse.json<CertSummary>(await mockUpdate(user, cert, b.action, b.reason, b.grade)));
}
