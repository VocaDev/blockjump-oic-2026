#!/usr/bin/env node
// A11: write the public index (code -> TAR bytes + block numbers; no names, nothing personal).
//   node scripts/export-public.mjs [--out web/public/public-index.json]
// Reads the database (DATABASE_URL), uses NEXT_PUBLIC_RPC_URL / NEXT_PUBLIC_EXPLORER_BASE for the chain fields.
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const i = process.argv.indexOf("--out");
const out = resolve(i >= 0 ? process.argv[i + 1] : fileURLToPath(new URL("../web/public/public-index.json", import.meta.url)));
const r = spawnSync("npx", ["tsx", "lib/public/cli-export.ts"], { cwd: new URL("../web/", import.meta.url), stdio: "inherit", shell: true, env: { ...process.env, URA_OUT: out } });
process.exit(r.status ?? 1);
