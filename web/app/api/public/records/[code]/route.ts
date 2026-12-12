import { NextResponse, type NextRequest } from "next/server";
import type { PublicRecord } from "@/lib/api/types";
import { apiError, currentUser, isMock } from "@/lib/api/server";
import { addAudit, normCode, store } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { publicRecord } from "@/lib/certs/service";
import { countsAsCheck } from "@/lib/certs/views";

/** The viewer's organisation when a school or employer is logged in; null for the public. Never fails the request. */
async function viewerOrg(req: NextRequest): Promise<string | null> {
  try { return (await currentUser(req))?.orgId ?? null; } catch { return null; }
}

/** No login. Exact TAR bytes per version; untrusted by design (the browser re-hashes them). Each call is one counted check, except the owning school's own staff. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const code = normCode((await params).code);
  const viewerOrgId = await viewerOrg(req);
  if (!isMock()) return guarded(async (d) => NextResponse.json<PublicRecord>(await publicRecord(d, code, { audit: true, viewerOrgId })));
  const rec = store().records[code];
  if (!rec) return apiError(404, "not_found", `No record for ${code}`);
  const owner = store().certs.find((c) => c.summary.code === code);
  addAudit(null, "public_verify", code, owner?.orgId);
  if (owner && countsAsCheck(viewerOrgId, owner.orgId)) {
    owner.summary.checkedCount = (owner.summary.checkedCount ?? 0) + 1;
    owner.summary.lastCheckedAt = new Date().toISOString();
  }
  return NextResponse.json<PublicRecord>(rec);
}
