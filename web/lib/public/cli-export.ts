// `node scripts/export-public.mjs`: writes the public index (default web/public/public-index.json).
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { Pool } from "pg";
import { buildPublicIndex } from "./build-index";

const out = process.env.URA_OUT;
if (!out) throw new Error("run through scripts/export-public.mjs");

const pool = new Pool({ connectionString: process.env.DATABASE_URL ?? "postgres://ura:ura@localhost:5432/ura" });
try {
  const index = await buildPublicIndex(pool, {
    rpcUrl: process.env.NEXT_PUBLIC_RPC_URL ?? "http://localhost:8545",
    explorerBase: process.env.NEXT_PUBLIC_EXPLORER_BASE || undefined,
  });
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, JSON.stringify(index, null, 2) + "\n", "utf8");
  const n = Object.keys(index.records).length;
  console.log(`Wrote ${out}\n  ${n} record(s), chain ${index.chainId}, rpc ${index.rpcUrl}\n  no names, no birth dates (checked).`);
  console.log(`Check it against the chain:  node scripts/verify-bundle.mjs ${out}`);
} catch (e) {
  console.error("Export failed:", e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await pool.end();
}
