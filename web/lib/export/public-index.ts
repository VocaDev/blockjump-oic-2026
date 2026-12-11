// A11: the public index for the hosted verify page (RECORD_SOURCE=static).
// code → PublicRecord (exact TAR bytes + block numbers). Untrusted by design: the page re-hashes every byte against the chain.
// Holds nothing personal: TARs carry only salted hashes; we also refuse to write the file if any holder name or birth date appears in it.
import type { Pool } from "pg";
import type { PublicRecord } from "@/lib/api/types";
import { publicRecord, type Deps } from "@/lib/certs/service";

export type PublicIndex = { generatedAt: string; chainId: number | null; records: Record<string, PublicRecord> };

export async function buildPublicIndex(d: Deps): Promise<PublicIndex> {
  const { rows } = await d.pool.query("SELECT code FROM certificates ORDER BY code");
  const records: Record<string, PublicRecord> = {};
  for (const r of rows) {
    try {
      records[r.code] = await publicRecord(d, r.code, { audit: false });
    } catch {
      /* not confirmed on chain yet: leave it out */
    }
  }
  const first = Object.values(records)[0];
  const index = { generatedAt: new Date().toISOString(), chainId: first?.chainId ?? null, records };
  await assertNothingPersonal(d.pool, JSON.stringify(index));
  return index;
}

/** Throws if any holder name (or a 4+ letter part of it) or birth date from our DB is in the text. */
export async function assertNothingPersonal(pool: Pool, text: string): Promise<void> {
  const { rows } = await pool.query("SELECT holder_name, holder_dob FROM certificates");
  const lower = text.toLowerCase();
  for (const r of rows) {
    const parts = String(r.holder_name).toLowerCase().split(/\s+/).filter((p) => p.length >= 4);
    for (const p of [String(r.holder_name).toLowerCase(), ...parts, String(r.holder_dob)])
      if (p && lower.includes(p) && !/^(demo|college)$/.test(p)) throw new Error(`public index would contain personal data ("${p}")`);
  }
}
