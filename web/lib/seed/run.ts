// Entry point of `node scripts/seed.mjs` (run with tsx so the "@/" imports resolve).
import { Pool } from "pg";
import { PgTarIndex } from "@/lib/db/tar-index";
import { registryFromEnv, registryUrlFromEnv } from "@/lib/registry/client";
import { runSeed } from "./seed";

const REGISTRY_URL = registryUrlFromEnv();
const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://ura:ura@localhost:5432/ura";

async function waitFor(what: string, probe: () => Promise<boolean>, seconds = 120) {
  const until = Date.now() + seconds * 1000;
  while (Date.now() < until) {
    if (await probe().catch(() => false)) return;
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`${what} not reachable after ${seconds}s: is \`docker compose up -d\` running?`);
}

async function main() {
  const verifyBase = process.env.NEXT_PUBLIC_VERIFY_BASE || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000";
  if (process.env.REQUIRE_PUBLIC_VERIFY_BASE === "1") {
    const url = new URL(verifyBase);
    if (url.protocol !== "https:" || /^(localhost$|127\.|\[::1\]$)/.test(url.hostname))
      throw new Error("Set NEXT_PUBLIC_VERIFY_BASE to the permanent public HTTPS verifier before seeding Shadownet");
  }
  const pool = new Pool({ connectionString: DATABASE_URL });
  try {
    console.log("Seeding (waits for the Registry and the database)...");
    await waitFor("Registry", async () => (await fetch(`${REGISTRY_URL}/swagger/index.html`, { signal: AbortSignal.timeout(3000) })).ok);
    await waitFor("Database schema", async () => (await pool.query("SELECT 1 FROM orgs LIMIT 1"), true));
    const r = await runSeed({
      pool,
      registry: registryFromEnv(new PgTarIndex(pool)),
      verifyBase,
      rpcUrl: process.env.NEXT_PUBLIC_RPC_URL ?? "http://localhost:8545",
      explorerBase: process.env.NEXT_PUBLIC_EXPLORER_BASE || undefined,
      log: console.log,
    });
    console.log(r.ran === 0 ? `\nNothing to do: already seeded (${r.skipped} steps done).` : `\nSeeded: ${r.ran} step(s) run, ${r.skipped} already done.`);
    console.log(`\nProfile TARs (also stored in the database):\n  ISSUER_PROFILE_TAR=${r.issuerProfileTar}\n  CERT_PROFILE_TAR=${r.certProfileTar}`);
    console.log("\nDemo certificates and the verdict each must show:");
    for (const c of r.certs) console.log(`  ${c.code}  ${c.expected.padEnd(22)} ${c.holder.padEnd(18)} ${c.note}`);
    const collegeC = r.certs.find((c) => c.key === "c-valid")!;
    console.log(`\nCollege C (verified, not accredited): ${collegeC.code} ${collegeC.expected}`);
    console.log("\nEmployer demo CSV:\ncode,holder_name");
    for (const c of r.certs.slice(0, 4)) console.log(`${c.code},${c.holder}`);
    console.log("URA-ZZZZ-2222,Unknown");
  } finally {
    await pool.end();
  }
}

main().catch((e) => {
  console.error("\nSeed failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
