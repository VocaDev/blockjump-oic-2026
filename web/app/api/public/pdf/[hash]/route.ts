import { NextResponse } from "next/server";
import { apiError, isMock } from "@/lib/api/server";
import { store } from "@/lib/api/mock/store";
import { getPool } from "@/lib/db/pool";

/** The digest identifies candidate records; the verifier independently checks their chain proofs. */
export async function GET(_req: Request, { params }: { params: Promise<{ hash: string }> }) {
  const { hash } = await params;
  if (!/^[0-9a-f]{64}$/.test(hash)) return apiError(400, "invalid_hash", "Expected a SHA-256 hex digest");
  let codes: string[];
  if (isMock()) {
    codes = Object.values(store().records).filter(r => r.cert.versions.some(v => JSON.parse(v.raw).pdfSha256 === hash)).map(r => r.code);
  } else {
    const { rows } = await getPool().query<{ code: string }>(
      `SELECT DISTINCT c.code FROM certificates c JOIN tar_versions v ON v.tar_id = c.tar_id
       WHERE v.read_back_ok AND v.raw::jsonb->>'pdfSha256' = $1 ORDER BY c.code`, [hash],
    );
    codes = rows.map(r => r.code);
  }
  return NextResponse.json({ codes }, { headers: { "cache-control": "no-store" } });
}
