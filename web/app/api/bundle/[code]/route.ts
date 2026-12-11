import { NextResponse, type NextRequest } from "next/server";
import type { PublicRecord } from "@/lib/api/types";
import { apiError, isMock } from "@/lib/api/server";
import { normCode, store } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { publicRecord } from "@/lib/certs/service";

/** No login. The public record as a download (evidence bundle). */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const code = normCode((await params).code);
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
