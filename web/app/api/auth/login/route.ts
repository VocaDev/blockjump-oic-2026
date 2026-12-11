import { NextResponse, type NextRequest } from "next/server";
import type { LoginBody, Me } from "@/lib/api/types";
import { apiError, isMock, notImplemented, readJson, withSession } from "@/lib/api/server";
import { MOCK_PASSWORD, addAudit, store } from "@/lib/api/mock/store";

export async function POST(req: NextRequest) {
  if (!isMock()) return notImplemented(); // A6
  const body = await readJson<LoginBody>(req);
  if (typeof body?.email !== "string" || typeof body?.password !== "string" || !body.password)
    return apiError(400, "bad_request", "email and password are required");
  const user = store().users.find((u) => u.email === body.email.trim().toLowerCase());
  if (!user || body.password !== MOCK_PASSWORD) return apiError(401, "bad_credentials", "Wrong email or password");
  addAudit(user, "login", "");
  return withSession(NextResponse.json<Me>(user), user);
}
