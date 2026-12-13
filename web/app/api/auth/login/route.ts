import { NextResponse, type NextRequest } from "next/server";
import type { LoginBody, Me } from "@/lib/api/types";
import { apiError, isMock, readJson, withSession } from "@/lib/api/server";
import { MOCK_PASSWORD, addAudit, store } from "@/lib/api/mock/store";
import { login } from "@/lib/auth/service";
import { getPool } from "@/lib/db/pool";
import { clientIp } from "@/lib/api/rate-limit";
import { allowLogin, loginSucceeded } from "@/lib/auth/login-limit";

export async function POST(req: NextRequest) {
  const body = await readJson<LoginBody>(req);
  if (typeof body?.email !== "string" || typeof body?.password !== "string" || !body.password)
    return apiError(400, "bad_request", "email and password are required");

  const ip = clientIp(req.headers);
  if (!allowLogin(body.email, ip)) return apiError(429, "login_rate_limited", "Too many sign-in attempts. Wait 15 minutes and try again.");

  if (isMock()) {
    const user = store().users.find((u) => u.email === body.email.trim().toLowerCase());
    if (!user || body.password !== MOCK_PASSWORD) return apiError(401, "bad_credentials", "Wrong email or password");
    loginSucceeded(body.email, ip);
    addAudit(user, "login", "");
    return withSession(req, NextResponse.json<Me>(user), user);
  }

  const result = await login(getPool(), body.email, body.password);
  if (!result) return apiError(401, "bad_credentials", "Wrong email or password");
  loginSucceeded(body.email, ip);
  return withSession(req, NextResponse.json<Me>(result.me), result.me, result.token);
}
