// Helpers for route handlers under web/app/api (server only). Owner: Arianit.
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, type ApiErrorBody, type Me, type Role } from "./types";
import { userById } from "./mock/store";
import { getPool } from "@/lib/db/pool";
import { userForToken, SESSION_TTL_SECONDS } from "@/lib/auth/sessions";

export const isMock = () => process.env.NEXT_PUBLIC_API_MOCK === "1";
export const isDemoMode = () => process.env.DEMO_MODE === "1";

export function apiError(status: number, code: string, message: string) {
  return NextResponse.json<ApiErrorBody>({ error: { code, message } }, { status });
}

/** Until the real handler lands (A6/A7/A8/A11), non-mock mode answers 501. */
export const notImplemented = () =>
  apiError(501, "not_implemented", "Not built yet: run with NEXT_PUBLIC_API_MOCK=1");

export async function readJson<T>(req: NextRequest): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

/** Mock mode: cookie "mock:<userId>". Real mode: random token, looked up in the sessions table (A6). */
export async function currentUser(req: NextRequest): Promise<Me | null> {
  const v = req.cookies.get(SESSION_COOKIE)?.value;
  if (isMock()) return v?.startsWith("mock:") ? (userById(v.slice(5)) ?? null) : null;
  return userForToken(getPool(), v);
}

/** Returns the user, or an error response: 401 when logged out, 403 for the wrong role. */
export async function requireRole(req: NextRequest, roles: Role[] | "any"): Promise<Me | NextResponse> {
  const user = await currentUser(req);
  if (!user) return apiError(401, "unauthenticated", "Log in first");
  if (roles !== "any" && !roles.includes(user.role))
    return apiError(403, "forbidden", `Role ${user.role} cannot do this`);
  return user;
}

/** Sets the session cookie: `token` is the real session token (real mode); mock mode derives "mock:<id>". */
export function withSession(res: NextResponse, user: Me, token?: string) {
  res.cookies.set(SESSION_COOKIE, token ?? "mock:" + user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}

export function isDate(s: unknown) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s) || s.startsWith("0000")) return false;
  const date = new Date(`${s}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === s;
}
export const isText = (s: unknown, max = 200) => typeof s === "string" && s.trim().length > 0 && s.length <= max;
