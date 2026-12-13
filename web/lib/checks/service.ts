// A8: bulk check, saved checks and the audit list on Postgres (real mode).
// Every row runs the same verdict engine as the public page (web/lib/verify), on the server.
import { randomBytes } from "node:crypto";
import type { Pool } from "pg";
import type { AuditEntry, BulkCheckResult, BulkRow, CheckInput, Me, PublicRecord, SavedCheck, SavedCheckSummary } from "@/lib/api/types";
import { audit } from "@/lib/auth/service";
import { HttpError, publicRecord, type Deps } from "@/lib/certs/service";
import { normCode } from "@/lib/verify/code";
import { rpcReader } from "@/lib/verify/chain";
import { verifyCertificate } from "@/lib/verify/verify";
import type { ChainReader } from "@/lib/verify/types";
import { sameName } from "@/lib/tar";
import { dataRows } from "./csv";
import { inputCsv, inputProblem, MAX_ROWS, savedRow } from "./input";

const PARALLEL = 4;

/** The RPC the SERVER reads (inside compose that is http://chain:8545, not the browser's localhost). */
export const serverRpcUrl = () => process.env.RPC_URL || process.env.NEXT_PUBLIC_RPC_URL || "http://localhost:8545";

async function mapLimit<T, R>(items: T[], limit: number, fn: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

/** One row: verdict from the engine + name match against our DB (null when the code is unknown). */
export async function checkRow(
  d: Deps,
  chain: ChainReader,
  row: number,
  input: CheckInput,
): Promise<BulkRow> {
  const problem = inputProblem(input, row);
  if (problem) return problem;
  const {holderName, source, pdfSha256} = input;
  const code = normCode(input.code);
  const base = { row, code, holderName, source, pdfSha256 };
  let missing = false;
  const r = await verifyCertificate(code, {
    fetchRecord: async (c): Promise<PublicRecord | null> => {
      try {
        return await publicRecord(d, c, { audit: false });
      } catch (e) {
        if (e instanceof HttpError && e.status === 404) { missing = true; return null; }
        throw e;
      }
    },
    chainFor: async () => chain,
    pdfSha256,
  });
  if (missing) return { ...base, verdict: "unregistered", nameMatch: null, reasons: ["No Diplomark record for this code"], notes: [{ key: "not_registered" }] };
  if (!r.ok) return { ...base, verdict: "error", nameMatch: null, reasons: [`${r.error}: ${r.message}`] };
  let nameMatch: boolean | null = null;
  if (holderName.trim()) {
    const found = await d.pool.query("SELECT holder_name FROM certificates WHERE code = $1", [code]);
    if (found.rows[0]?.holder_name) nameMatch = sameName(found.rows[0].holder_name, holderName);
  }
  // the "checked: ..." line says nothing per row
  const reasons = r.result.reasons.filter((x) => !x.startsWith("checked:"));
  const trustedPdf = r.result.verdict !== "forged" || r.result.notes.some(note => note.key === "pdf_no_match");
  const notes = r.result.notes.filter((n) => n.key !== "checked_record" && n.key !== "checked_pdf");
  return { ...base, verdict: r.result.verdict, pdf: trustedPdf ? r.result.pdf : undefined, nameMatch, reasons, notes };
}

export async function bulkCheck(d: Deps, user: Me, batch: string | CheckInput[], chain: ChainReader = rpcReader(serverRpcUrl())): Promise<BulkCheckResult> {
  const input = typeof batch === "string" ? dataRows(batch) : batch;
  if (input.length === 0) throw new HttpError(400, "bad_request", "The list has no rows (columns: code, holder_name)");
  if (input.length > MAX_ROWS) throw new HttpError(400, "too_many_rows", `At most ${MAX_ROWS} rows`);
  const rows = await mapLimit(input, PARALLEL, (x, i) => checkRow(d, chain, i + 1, x));
  const checkId = "chk-" + randomBytes(6).toString("hex");
  await d.pool.query("INSERT INTO saved_checks (id, user_id, input_csv, rows) VALUES ($1, $2, $3, $4)", [
    checkId,
    user.id,
    typeof batch === "string" ? batch : inputCsv(batch),
    JSON.stringify(rows),
  ]);
  await audit(d.pool, user.id, "bulk_check", checkId);
  return { checkId, rows };
}

/** Saved checks of the user's organisation, newest first. */
export async function listChecks(pool: Pool, user: Me): Promise<SavedCheckSummary[]> {
  const { rows } = await pool.query(
    `SELECT s.id, s.created_at, jsonb_array_length(s.rows) AS n
       FROM saved_checks s JOIN users u ON u.id = s.user_id
      WHERE u.org_id = $1 ORDER BY s.created_at DESC, s.id`,
    [user.orgId],
  );
  return rows.map((r) => ({ checkId: r.id, createdAt: new Date(r.created_at).toISOString(), rowCount: Number(r.n) }));
}

export async function getCheck(pool: Pool, user: Me, id: string): Promise<SavedCheck> {
  const { rows } = await pool.query(
    `SELECT s.id, s.created_at, s.input_csv, s.rows
       FROM saved_checks s JOIN users u ON u.id = s.user_id
      WHERE s.id = $1 AND u.org_id = $2`,
    [id, user.orgId],
  );
  const r = rows[0];
  if (!r) throw new HttpError(404, "not_found", `No saved check ${id}`);
  return { checkId: r.id, createdAt: new Date(r.created_at).toISOString(), inputCsv: r.input_csv, rows: (r.rows as BulkRow[]).map(savedRow) };
}

/**
 * The organisation's audit entries, newest first (max 500): actions by its own users, plus anonymous
 * public checks of its own certificates (an issuer sees who-knows-who checked its codes, without IPs).
 */
export async function listAudit(pool: Pool, user: Me): Promise<AuditEntry[]> {
  const { rows } = await pool.query(
    `SELECT a.at, COALESCE(u.email, '') AS actor, a.action, a.target
       FROM audit_log a
       LEFT JOIN users u ON u.id = a.user_id
       LEFT JOIN certificates c ON a.user_id IS NULL AND a.action = 'public_verify' AND c.code = split_part(a.target, '#', 1)
      WHERE u.org_id = $1 OR c.org_id = $1
      ORDER BY a.at DESC, a.id DESC
      LIMIT 500`,
    [user.orgId],
  );
  return rows.map((r) => ({ at: new Date(r.at).toISOString(), actor: r.actor, action: r.action, target: r.target }));
}
