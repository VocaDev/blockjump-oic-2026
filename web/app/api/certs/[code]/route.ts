import { NextResponse, type NextRequest } from "next/server";
import type { CertSummary, UpdateCertBody } from "@/lib/api/types";
import { apiError, isMock, isText, notImplemented, readJson, requireRole } from "@/lib/api/server";
import { normCode, store, updateCert } from "@/lib/api/mock/store";

/** Revoke or correct = Registry PUT with a reason; v1 stays readable. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  if (!isMock()) return notImplemented(); // A7
  const code = normCode((await params).code);
  const cert = store().certs.find((c) => c.summary.code === code && c.orgId === user.orgId);
  if (!cert) return apiError(404, "not_found", `No certificate ${code} in your organisation`);
  const b = await readJson<UpdateCertBody>(req);
  if (!b || (b.action !== "revoke" && b.action !== "correct") || !isText(b.reason))
    return apiError(400, "bad_request", 'action ("revoke" | "correct") and reason are required');
  if (cert.summary.status === "revoked") return apiError(409, "already_revoked", `${code} is already revoked`);
  return NextResponse.json<CertSummary>(updateCert(user, cert, b.action, b.reason));
}
