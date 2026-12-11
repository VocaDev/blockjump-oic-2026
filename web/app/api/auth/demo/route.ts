import { NextResponse, type NextRequest } from "next/server";
import type { DemoLoginBody, Me } from "@/lib/api/types";
import { apiError, isDemoMode, isMock, notImplemented, readJson, withSession } from "@/lib/api/server";
import { ROLES, store } from "@/lib/api/mock/store";

/** DEMO_MODE=1 (always on in mock mode): "log in as …" buttons. Logs in as the first seeded user with that role. */
export async function POST(req: NextRequest) {
  if (!isDemoMode() && !isMock()) return apiError(404, "not_found", "Demo login is off (DEMO_MODE is not 1)");
  if (!isMock()) return notImplemented(); // A6
  const body = await readJson<DemoLoginBody>(req);
  if (!body || !ROLES.includes(body.role)) return apiError(400, "bad_request", "role must be one of " + ROLES.join(", "));
  const user = store().users.find((u) => u.role === body.role)!;
  return withSession(NextResponse.json<Me>(user), user);
}
