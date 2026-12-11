import { NextResponse, type NextRequest } from "next/server";
import type { PublicRecord } from "@/lib/api/types";
import { apiError, isMock } from "@/lib/api/server";
import { addAudit, normCode, store } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { publicRecord } from "@/lib/certs/service";
import { isStaticSource, staticPublicRecord } from "@/lib/public/static-source";

/** No login. Exact TAR bytes per version; untrusted by design (the browser re-hashes them). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const code = normCode((await params).code);
  if (isStaticSource()) return fromStaticIndex(req, code); // hosted verify-only site: no database
  if (!isMock()) return guarded(async (d) => NextResponse.json<PublicRecord>(await publicRecord(d, code, { audit: true })));
  const rec = store().records[code];
  if (!rec) return apiError(404, "not_found", `No record for ${code}`);
  const owner = store().certs.find((c) => c.summary.code === code);
  addAudit(null, "public_verify", code, owner?.orgId);
  return NextResponse.json<PublicRecord>(rec);
}

async function fromStaticIndex(req: NextRequest, code: string) {
  try {
    const rec = await staticPublicRecord(new URL(req.url).origin, code);
    return rec ? NextResponse.json<PublicRecord>(rec) : apiError(404, "not_found", `No record for ${code}`);
  } catch (e) {
    return apiError(502, "index_unavailable", (e as Error).message);
  }
}
