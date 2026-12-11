import { NextResponse, type NextRequest } from "next/server";
import type { Me } from "@/lib/api/types";
import { requireRole } from "@/lib/api/server";

export async function GET(req: NextRequest) {
  const user = await requireRole(req, "any");
  return user instanceof NextResponse ? user : NextResponse.json<Me>(user);
}
