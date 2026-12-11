import { NextResponse, type NextRequest } from "next/server";
import type { Me } from "@/lib/api/types";
import { isMock, notImplemented, requireRole } from "@/lib/api/server";

export async function GET(req: NextRequest) {
  if (!isMock()) return notImplemented(); // A6
  const user = requireRole(req, "any");
  return user instanceof NextResponse ? user : NextResponse.json<Me>(user);
}
