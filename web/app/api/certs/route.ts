import { readSubmission } from "@/lib/certs/submission";
import { NextResponse, type NextRequest } from "next/server";
import type { CertSummary, IssueCertBody, SignRequest } from "@/lib/api/types";
import { apiError, isDate, isMock, isText, requireRole } from "@/lib/api/server";
import { issueCert as mockIssue, issuerOf, store } from "@/lib/api/mock/store";
import { guarded, handleServiceErrors } from "@/lib/certs/deps";
import { requireVerifiedSchool } from "@/lib/issuers/change";
import { issueCertOrSign, listCerts } from "@/lib/certs/service";
import { isFutureDate, validExpiry } from "@/lib/certs/dates";
import { findTemplate } from "@/lib/templates/store";

const ISSUERS = ["issuer_admin", "issuer_staff"] as const;

export async function GET(req: NextRequest) {
  const user = await requireRole(req, [...ISSUERS]);
  if (user instanceof NextResponse) return user;
  if (!isMock()) return guarded(async (d) => NextResponse.json<CertSummary[]>(await listCerts(d, user)));
  const list = store().certs.filter((c) => c.orgId === user.orgId).map((c) => c.summary);
  return NextResponse.json<CertSummary[]>(list);
}

export async function POST(req: NextRequest) {
  const user = await requireRole(req, [...ISSUERS]);
  if (user instanceof NextResponse) return user;
  const submission = await readSubmission<IssueCertBody>(req);
  if (submission instanceof NextResponse) return submission;
  const { body: b, pdf } = submission;
  if (pdf && isMock()) return apiError(400, "real_registry_required", "Original PDF registration requires the real Registry.");
  if (!b || !isText(b.holderName) || !isText(b.programme) || !isText(b.grade, 20) || !isDate(b.holderDob) || !isDate(b.issuedOn))
    return apiError(400, "bad_request", "holderName, holderDob (YYYY-MM-DD), programme, grade and issuedOn (YYYY-MM-DD) are required");
  if (isFutureDate(b.issuedOn))
    return apiError(400, "bad_request", "issuedOn cannot be in the future");
  if (!validExpiry(b.expiresOn, b.issuedOn))
    return apiError(400, "bad_request", "expiresOn must be a calendar date (YYYY-MM-DD) on or after issuedOn");
  if (b.templateId !== undefined && !isText(b.templateId, 80))
    return apiError(400, "invalid_template", "Invalid design ID.");
  // 202 + SignRequest: the school holds its own key; its browser signs and POSTs /api/certs/sign
  if (!isMock()) return guarded(async (d) => {
    const r = await issueCertOrSign(d, user, b, pdf);
    return "needsSignature" in r ? NextResponse.json<SignRequest>(r, { status: 202 }) : NextResponse.json<CertSummary>(r, { status: 201 });
  });
  return handleServiceErrors(async () => {
    requireVerifiedSchool(issuerOf(user.orgId)?.status);
    // A holder name containing "fail" simulates an unconfirmed Registry write.
    if (b.holderName.toLowerCase().includes("fail"))
      return apiError(502, "read_back_failed", "The Registry answered, but the chain did not confirm the write");
    const template = b.templateId ? await findTemplate(null, user.orgId, b.templateId) : null;
    if (b.templateId && !template) return apiError(404, "template_missing", "This design is unavailable.");
    return NextResponse.json<CertSummary>(await mockIssue(user, b, template), { status: 201 });
  });
}
