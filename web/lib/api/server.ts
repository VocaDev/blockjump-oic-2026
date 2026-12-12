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

/** True when the browser reached us over HTTPS (directly, or through a proxy that says so). */
export function isHttpsRequest(req: NextRequest): boolean {
  const fwd = req.headers.get("x-forwarded-proto")?.split(",")[0].trim().toLowerCase();
  return (fwd || req.nextUrl.protocol.replace(":", "")) === "https";
}

/** Host the browser used (behind a proxy: the forwarded host), without port, lower case. */
function requestHost(req: NextRequest): string {
  const raw = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? req.nextUrl.host).split(",")[0].trim().toLowerCase();
  return raw.startsWith("[") ? raw.slice(0, raw.indexOf("]") + 1) : raw.replace(/:\d+$/, "");
}
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * `Secure` when the request is HTTPS, or in production on any host except localhost: a proxy that forgets
 * `x-forwarded-proto` must not make the cookie travel over plain http. Not Secure on the local http demo
 * (Safari drops a Secure cookie on http://localhost and login would silently fail).
 * COOKIE_SECURE=0 / 1 forces it, e.g. for a demo served over plain http on a LAN address.
 */
export function cookieSecure(req: NextRequest): boolean {
  if (process.env.COOKIE_SECURE === "1") return true;
  if (process.env.COOKIE_SECURE === "0") return false;
  if (isHttpsRequest(req)) return true;
  return process.env.NODE_ENV === "production" && !LOCAL_HOSTS.has(requestHost(req));
}

/** Sets the session cookie: `token` is the real session token (real mode); mock mode derives "mock:<id>". */
export function withSession(req: NextRequest, res: NextResponse, user: Me, token?: string) {
  res.cookies.set(SESSION_COOKIE, token ?? "mock:" + user.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: cookieSecure(req),
    maxAge: SESSION_TTL_SECONDS,
  });
  return res;
}

export { isDate } from "@/lib/certs/dates";
export const isText = (s: unknown, max = 200) => typeof s === "string" && s.trim().length > 0 && s.length <= max;
