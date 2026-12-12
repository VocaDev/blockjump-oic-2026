import { randomUUID } from "node:crypto";
import type { Pool } from "pg";
import type { PdfTemplate, TemplateInfo, TemplateLayout } from "./layout";

type TemplateRow = TemplateInfo & PdfTemplate & { orgId: string; archived: boolean };
const globals = globalThis as typeof globalThis & { __uraDemoTemplates?: Map<string, TemplateRow> };
const demo = () => (globals.__uraDemoTemplates ??= new Map<string, TemplateRow>());
const info = ({ id, name, layout }: TemplateInfo): TemplateInfo => ({ id, name, layout });

export async function listTemplates(pool: Pool | null, orgId: string): Promise<TemplateInfo[]> {
  if (!pool) return [...demo().values()].reverse().filter((t) => t.orgId === orgId && !t.archived).map(info);
  return (await pool.query<TemplateInfo>(
    "SELECT id, name, layout FROM certificate_templates WHERE org_id = $1 AND NOT archived ORDER BY created_at DESC", [orgId],
  )).rows;
}

export async function findTemplate(pool: Pool | null, orgId: string, id: string, includeArchived = false): Promise<PdfTemplate | null> {
  if (!pool) {
    const row = demo().get(id);
    return row && row.orgId === orgId && (!row.archived || includeArchived) ? row : null;
  }
  return (await pool.query<PdfTemplate>(
    "SELECT background, layout FROM certificate_templates WHERE org_id = $1 AND id = $2 AND (NOT archived OR $3)",
    [orgId, id, includeArchived],
  )).rows[0] ?? null;
}

export async function createTemplate(pool: Pool | null, orgId: string, name: string, layout: TemplateLayout, background: Uint8Array): Promise<TemplateInfo> {
  const item = { id: randomUUID(), name, layout };
  if (pool) await pool.query(
    "INSERT INTO certificate_templates (id, org_id, name, layout, background) VALUES ($1,$2,$3,$4,$5)",
    [item.id, orgId, name, layout, Buffer.from(background)],
  );
  else demo().set(item.id, { ...item, orgId, archived: false, background });
  return item;
}

export async function reviseTemplate(pool: Pool | null, orgId: string, id: string, name: string, layout: TemplateLayout): Promise<TemplateInfo | null> {
  if (!pool) {
    const row = demo().get(id);
    if (!row || row.orgId !== orgId || row.archived) return null;
    row.archived = true;
    return createTemplate(pool, orgId, name, layout, row.background);
  }
  const result = await pool.query<TemplateInfo>(
    `WITH previous AS (
       UPDATE certificate_templates SET archived = true WHERE org_id = $1 AND id = $2 AND NOT archived RETURNING background
     ) INSERT INTO certificate_templates (id, org_id, name, layout, background)
       SELECT $3,$1,$4,$5,background FROM previous RETURNING id, name, layout`,
    [orgId, id, randomUUID(), name, layout],
  );
  return result.rows[0] ?? null;
}

export async function archiveTemplate(pool: Pool | null, orgId: string, id: string): Promise<boolean> {
  if (!pool) {
    const row = demo().get(id);
    if (!row || row.orgId !== orgId || row.archived) return false;
    row.archived = true;
    return true;
  }
  const result = await pool.query("UPDATE certificate_templates SET archived = true WHERE org_id = $1 AND id = $2 AND NOT archived", [orgId, id]);
  return result.rowCount === 1;
}
