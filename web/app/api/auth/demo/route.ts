import { NextResponse, type NextRequest } from "next/server";
import type { DemoLoginBody, Me } from "@/lib/api/types";
import { apiError, isDemoMode, isMock, readJson, withSession } from "@/lib/api/server";
import { store } from "@/lib/api/mock/store";
import { demoLogin } from "@/lib/auth/service";
import { getPool } from "@/lib/db/pool";

/** DEMO_MODE=1 (always on in mock mode): "log in as …" buttons. Logs in as the first seeded user with that role. */
export async function POST(req: NextRequest) {
  if (!isDemoMode() && !isMock()) return apiError(404, "not_found", "Demo login is off (DEMO_MODE is not 1)");
  const body = await readJson<DemoLoginBody>(req);
  if (!body || (body.role !== "issuer_admin" && body.role !== "verifier" && body.role !== "accreditor"))
    return apiError(400, "bad_request", "Choose the school, employer or accreditor demo.");

  if (isMock()) {
    const user = store().users.find((u) => u.role === body.role)!;
    return withSession(req, NextResponse.json<Me>(user), user);
  }
  const result = await demoLogin(getPool(), body.role);
  if (!result) return apiError(404, "not_found", `No seeded user with role ${body.role}: run the seed`);
  return withSession(req, NextResponse.json<Me>(result.me), result.me, result.token);
}
