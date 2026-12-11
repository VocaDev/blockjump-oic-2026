import { NextResponse, type NextRequest } from "next/server";
import type { PublicRecord } from "@/lib/api/types";
import { apiError, isMock } from "@/lib/api/server";
import { normCode, store } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { publicRecord } from "@/lib/certs/service";
import { isStaticSource, staticPublicRecord } from "@/lib/public/static-source";

/** No login. The public record as a download (evidence bundle). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const code = normCode((await params).code);
  if (isStaticSource()) return fromStaticIndex(req, code); // hosted verify-only site: no database
  if (!isMock())
    return guarded(async (d) =>
      NextResponse.json<PublicRecord>(await publicRecord(d, code, { audit: false }), {
        headers: { "content-disposition": `attachment; filename="${code}-evidence.json"` },
      }),
    );
  const rec = store().records[code];
  if (!rec) return apiError(404, "not_found", `No record for ${code}`);
  return NextResponse.json<PublicRecord>(rec, {
    headers: { "content-disposition": `attachment; filename="${code}-evidence.json"` },
  });
}

async function fromStaticIndex(req: NextRequest, code: string) {
  try {
    const rec = await staticPublicRecord(new URL(req.url).origin, code);
    if (!rec) return apiError(404, "not_found", `No record for ${code}`);
    return NextResponse.json<PublicRecord>(rec, { headers: { "content-disposition": `attachment; filename="${code}-evidence.json"` } });
  } catch (e) {
    return apiError(502, "index_unavailable", (e as Error).message);
  }
}
