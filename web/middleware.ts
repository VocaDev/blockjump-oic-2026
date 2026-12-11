// Page guard (UX only): the staff pages need a session cookie, otherwise go to /login.
// This is NOT the security boundary: every /api route checks the session and the role itself
// (web/lib/api/server.ts requireRole). The edge runtime cannot reach Postgres, so only the
// cookie's presence is checked here. /v/*, /login and /api/public/* stay open: the single check never needs a login.
import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "ura_session";

export function middleware(req: NextRequest) {
  if (req.cookies.get(SESSION_COOKIE)?.value) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  url.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/issuer/:path*", "/accreditor/:path*", "/employer/:path*"] };
