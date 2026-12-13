// Shared file (owner: Arianit). Two jobs:
// 1. Page guard (UX only): the staff pages need a session cookie, otherwise go to /login.
//    This is NOT the security boundary: every /api route checks the session and the role itself
//    (web/lib/api/server.ts requireRole). The edge runtime cannot reach Postgres, so only the
//    cookie's presence is checked here. /v/*, /login and /api/public/* stay open: the single check never needs a login.
// 2. HOSTED_VERIFY_ONLY=1 (the Vercel deploy, T7): only the public verify pages exist; everything else goes to /v.
import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "ura_session";
const GUARDED = ["/issuer", "/accreditor", "/employer"];
/** Paths the hosted verify-only deploy serves. */
const HOSTED_OPEN = [/^\/v(\/|$)/, /^\/public-index\.json$/, /^\/api\/rpc$/, /^\/favicon\.ico$/, /^\/icon$/, /^\/pwa-icon\//];

const under = (path: string, prefix: string) => path === prefix || path.startsWith(prefix + "/");

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (process.env.HOSTED_VERIFY_ONLY === "1") {
    if (HOSTED_OPEN.some((r) => r.test(path))) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = "/v";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (!GUARDED.some((p) => under(path, p))) return NextResponse.next();
  if (req.cookies.get(SESSION_COOKIE)?.value) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  url.searchParams.set("next", path);
  return NextResponse.redirect(url);
}

// Everything except Next's own static files: the hosted mode has to see every path.
export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
