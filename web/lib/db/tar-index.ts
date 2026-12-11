import type { Pool } from "pg";
import type { TarIndex, TarVersionRow } from "@/lib/registry/index-store";

/** `tar_versions` in Postgres. Re-recording the same (tar_id, n) updates it, so retries are safe. */
export class PgTarIndex implements TarIndex {
  constructor(private readonly pool: Pool) {}

  async record(r: TarVersionRow) {
    await this.pool.query(
      `INSERT INTO tar_versions (tar_id, n, raw, sha256, block_number, read_back_ok)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (tar_id, n) DO UPDATE
         SET raw = EXCLUDED.raw, sha256 = EXCLUDED.sha256,
             block_number = EXCLUDED.block_number, read_back_ok = EXCLUDED.read_back_ok`,
      [r.tarId, r.n, r.raw, r.sha256, r.blockNumber, r.readBackOk],
    );
  }

  async versions(tarId: string): Promise<TarVersionRow[]> {
    const { rows } = await this.pool.query(
      `SELECT tar_id, n, raw, sha256, block_number, read_back_ok FROM tar_versions WHERE tar_id = $1 ORDER BY n`,
      [tarId],
    );
    return rows.map((x) => ({
      tarId: x.tar_id,
      n: x.n,
      raw: x.raw,
      sha256: x.sha256,
      blockNumber: x.block_number === null ? null : Number(x.block_number),
      readBackOk: x.read_back_ok,
    }));
  }
}
