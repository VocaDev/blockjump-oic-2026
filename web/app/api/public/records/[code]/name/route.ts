import { NextResponse, type NextRequest } from "next/server";
import { apiError, isMock, readJson } from "@/lib/api/server";
import { addAudit, normCode, normName, store } from "@/lib/api/mock/store";
import { guarded } from "@/lib/certs/deps";
import { allowNameCheck, checkHolderName } from "@/lib/certs/name-check";

/** No login. Body {name}; answer {match: boolean} and nothing else (never the stored name, salt or date of birth). */
export async function POST(req: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const code = normCode((await params).code);
  const body = await readJson<{ name?: unknown }>(req);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  if (!isMock()) return guarded(async (d) => NextResponse.json(await checkHolderName(d, code, name, ip)));
  if (!name || name.length > 200) return apiError(400, "bad_request", "Type the name printed on the document (up to 200 characters).");
  if (!allowNameCheck(code, ip)) return apiError(429, "rate_limited", "Too many name checks for this certificate. Try again in a few minutes.");
  const owner = store().certs.find((c) => c.summary.code === code);
  if (!owner) return apiError(404, "not_found", `No record for ${code}`);
  const match = normName(owner.summary.holderName) === normName(name);
  addAudit(null, "public_verify", `${code}#${match ? "name_match" : "name_mismatch"}`, owner.orgId);
  return NextResponse.json({ match });
}
