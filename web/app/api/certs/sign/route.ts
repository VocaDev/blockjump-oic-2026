import { NextResponse, type NextRequest } from "next/server";
import type { CertSummary } from "@/lib/api/types";
import { apiError, isMock, readJson, requireRole } from "@/lib/api/server";
import { handleServiceErrors } from "@/lib/certs/deps";
import { finishSigned } from "@/lib/certs/service";

/** Second step of an issue or correction with a school-held key: the browser's signature over the draft payload. */
export async function POST(req: NextRequest) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  if (isMock()) return apiError(400, "real_registry_required", "A school-held key requires the real Registry.");
  const b = await readJson<{ draftId?: unknown; issuerSig?: unknown }>(req);
  return handleServiceErrors(async () => NextResponse.json<CertSummary>(await finishSigned(user, b?.draftId, b?.issuerSig), { status: 201 }));
}
