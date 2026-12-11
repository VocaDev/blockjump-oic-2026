import { Pool } from "pg";

// One pool per server process (survives Next.js hot reloads via globalThis).
const g = globalThis as unknown as { __uraPool?: Pool };

export function getPool(): Pool {
  if (!g.__uraPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set (see .env.example)");
    g.__uraPool = new Pool({ connectionString: url, max: 5 });
  }
  return g.__uraPool;
}
