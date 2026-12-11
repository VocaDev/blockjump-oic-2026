#!/usr/bin/env node
// A11: check an evidence bundle (GET /api/bundle/:code) or the whole public index against the chain,
// without any of our servers: SHA-256 of every version's bytes must equal getChecksum(n-1) from the RPC.
//   node scripts/verify-bundle.mjs <file.json> [CODE] [--rpc URL]
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
const args = process.argv.slice(2).map((a, i) => (i === 0 && !a.startsWith("--") ? resolve(a) : a));
const r = spawnSync("npx", ["tsx", "lib/public/cli-verify.ts", ...args.map((a) => JSON.stringify(a))], { cwd: new URL("../web/", import.meta.url), stdio: "inherit", shell: true, env: process.env });
process.exit(r.status ?? 1);
