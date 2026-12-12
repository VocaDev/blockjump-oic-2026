import { NextRequest, NextResponse } from "next/server";
import { apiError, isMock, isText, readJson, requireRole } from "@/lib/api/server";
import { getPool } from "@/lib/db/pool";
import { validLayout } from "@/lib/templates/layout";
import { archiveTemplate, findTemplate, reviseTemplate } from "@/lib/templates/store";

type Context = { params: Promise<{ id: string }> };
const missing = () => apiError(404, "template_missing", "This design is unavailable.");

export async function GET(req: NextRequest, { params }: Context) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  const item = await findTemplate(isMock() ? null : getPool(), user.orgId, (await params).id);
  return item ? new NextResponse(new Uint8Array(item.background), {
    headers: { "Content-Type": "application/pdf", "Cache-Control": "private, no-store" },
  }) : missing();
}

export async function PUT(req: NextRequest, { params }: Context) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  const body = await readJson<{ name: string; layout: unknown }>(req);
  if (!body || !isText(body.name, 100) || !validLayout(body.layout))
    return apiError(400, "invalid_template", "Provide a design name and field positions.");
  const saved = await reviseTemplate(isMock() ? null : getPool(), user.orgId, (await params).id, body.name.trim(), body.layout);
  return saved ? NextResponse.json(saved) : missing();
}

export async function DELETE(req: NextRequest, { params }: Context) {
  const user = await requireRole(req, ["issuer_admin", "issuer_staff"]);
  if (user instanceof NextResponse) return user;
  const archived = await archiveTemplate(isMock() ? null : getPool(), user.orgId, (await params).id);
  return archived ? new NextResponse(null, { status: 204 }) : missing();
}
