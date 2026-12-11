import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/api/types";
import { isMock } from "@/lib/api/server";
import { deleteSession } from "@/lib/auth/sessions";
import { getPool } from "@/lib/db/pool";

export async function POST(req: NextRequest) {
  // Real mode: the session row goes too, so a stolen cookie stops working at once.
  if (!isMock()) await deleteSession(getPool(), req.cookies.get(SESSION_COOKIE)?.value);
  const res = NextResponse.json({ ok: true as const });
  res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
