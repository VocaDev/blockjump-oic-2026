// Runs once before the tests. The integration tests skip themselves when the stack is down; a silent skip looks
// like a green run, so say it loudly here. REQUIRE_STACK=1 (npm run test:int, CI) turns the skip into a failure elsewhere.
import { Pool } from "pg";

async function reachable(url: string, init?: RequestInit) {
  try { await fetch(url, { ...init, signal: AbortSignal.timeout(2000) }); return true; } catch { return false; }
}

export default async function setup() {
  if (process.env.REQUIRE_STACK === "1") return;
  const registry = process.env.REGISTRY_URL ?? "http://localhost:6060";
  const rpc = process.env.RPC_URL ?? "http://localhost:8545";
  const dbUrl = process.env.DATABASE_URL ?? "postgres://ura:ura@localhost:5432/ura";
  const pool = new Pool({ connectionString: dbUrl, connectionTimeoutMillis: 2000 });
  const down: string[] = [];
  if (!(await pool.query("SELECT 1").then(() => true, () => false))) down.push(`Postgres (${dbUrl.replace(/:\/\/[^@]*@/, "://")})`);
  await pool.end().catch(() => undefined);
  if (!(await reachable(`${registry}/swagger/index.html`))) down.push(`Registry (${registry})`);
  if (!(await reachable(rpc, { method: "POST", headers: { "content-type": "application/json" }, body: '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}' }))) down.push(`chain RPC (${rpc})`);
  if (down.length) {
    console.warn(
      `\n!!! INTEGRATION TESTS SKIPPED: not reachable: ${down.join(", ")}.\n` +
        "!!! A green run here does NOT cover the database, Registry or chain. Start the stack (`docker compose up -d`)\n" +
        "!!! and rerun; if you moved the Postgres port (URA_DB_PORT), set DATABASE_URL to the same port. Use REQUIRE_STACK=1 to fail instead of skip.\n",
    );
  }
}
