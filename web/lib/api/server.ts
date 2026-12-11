// Helpers for route handlers under web/app/api (server only). Owner: Arianit.
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, type ApiErrorBody, type Me, type Role } from "./types";
import { userById } from "./mock/store";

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

/** Mock session lookup. A6 replaces this with the sessions table. */
export function currentUser(req: NextRequest): Me | null {
  const v = req.cookies.get(SESSION_COOKIE)?.value;
  return v?.startsWith("mock:") ? (userById(v.slice(5)) ?? null) : null;
}

/** Returns the user, or an error response: 401 when logged out, 403 for the wrong role. */
export function requireRole(req: NextRequest, roles: Role[] | "any"): Me | NextResponse {
  const user = currentUser(req);
  if (!user) return apiError(401, "unauthenticated", "Log in first");
  if (roles !== "any" && !roles.includes(user.role))
    return apiError(403, "forbidden", `Role ${user.role} cannot do this`);
  return user;
}

export function withSession(res: NextResponse, user: Me) {
  res.cookies.set(SESSION_COOKIE, "mock:" + user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export const isDate = (s: unknown) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const isText = (s: unknown, max = 200) => typeof s === "string" && s.trim().length > 0 && s.length <= max;
