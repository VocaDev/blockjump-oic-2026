import { NextResponse, type NextRequest } from "next/server";
import type { PublicRecord } from "@/lib/api/types";
import { apiError, isMock, notImplemented } from "@/lib/api/server";
import { normCode, store } from "@/lib/api/mock/store";

/** No login. The public record as a download (evidence bundle). */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  if (!isMock()) return notImplemented(); // A11
  const code = normCode((await params).code);
  const rec = store().records[code];
  if (!rec) return apiError(404, "not_found", `No record for ${code}`);
  return NextResponse.json<PublicRecord>(rec, {
    headers: { "content-disposition": `attachment; filename="${code}-evidence.json"` },
  });
}
