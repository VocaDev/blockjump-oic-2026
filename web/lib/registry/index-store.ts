// Our own index of TAR versions (the Registry's `find` is substring-only). Two stores:
// Postgres (tar_versions, db/init.sql) and an in-memory one for tests and the mock path.
export type TarVersionRow = {
  tarId: string;
  /** Registry numbering, starts at 1 (chain index = n - 1) */
  n: number;
  raw: string;
  sha256: string;
  blockNumber: number | null;
  readBackOk: boolean;
};

export interface TarIndex {
  record(row: TarVersionRow): Promise<void>;
  versions(tarId: string): Promise<TarVersionRow[]>;
}

export class MemoryTarIndex implements TarIndex {
  readonly rows = new Map<string, TarVersionRow>();
  async record(row: TarVersionRow) {
    this.rows.set(`${row.tarId}#${row.n}`, row);
  }
  async versions(tarId: string) {
    return [...this.rows.values()].filter((r) => r.tarId === tarId).sort((a, b) => a.n - b.n);
  }
}
