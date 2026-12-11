import { NextResponse, type NextRequest } from "next/server";
import type { PublicRecord } from "@/lib/api/types";
import { apiError, isMock, notImplemented } from "@/lib/api/server";
import { addAudit, normCode, store } from "@/lib/api/mock/store";

/** No login. Exact TAR bytes per version; untrusted by design (the browser re-hashes them). */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  if (!isMock()) return notImplemented(); // A7
  const code = normCode((await params).code);
  const rec = store().records[code];
  if (!rec) return apiError(404, "not_found", `No record for ${code}`);
  const owner = store().certs.find((c) => c.summary.code === code);
  addAudit(null, "public_verify", code, owner?.orgId);
  return NextResponse.json<PublicRecord>(rec);
}
