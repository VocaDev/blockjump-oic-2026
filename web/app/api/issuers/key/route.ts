import { NextResponse, type NextRequest } from "next/server";
import type { IssuerSummary } from "@/lib/api/types";
import { apiError, isMock, readJson, requireRole } from "@/lib/api/server";
import { guarded } from "@/lib/certs/deps";
import { publishSchoolKey } from "@/lib/certs/service";
import { readSchoolPublicKey } from "@/lib/keys/school";

/** "Hold the key on this device": the school's browser made the key and sends ONLY its public key. */
export async function POST(req: NextRequest) {
  const user = await requireRole(req, ["issuer_admin"]);
  if (user instanceof NextResponse) return user;
  if (isMock()) return apiError(400, "real_registry_required", "A school-held key requires the real Registry.");
  const key = await readSchoolPublicKey(await readJson<unknown>(req));
  if ("error" in key) return apiError(400, key.error, key.message);
  return guarded(async (d) => NextResponse.json<IssuerSummary>(await publishSchoolKey(d, user, key.publicKey)));
}
