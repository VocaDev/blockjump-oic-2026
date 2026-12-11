#!/usr/bin/env node
// A5 seed: 2 profile TARs, issuers A (accredited) and B (accredited, then suspended),
// 6 demo certificates (1 revoked, 1 corrected, 1 issued while suspended). Rerun = no-op.
//   docker compose up -d && node scripts/seed.mjs
import { spawnSync } from "node:child_process";
const r = spawnSync("npx", ["tsx", "lib/seed/run.ts"], { cwd: new URL("../web/", import.meta.url), stdio: "inherit", shell: true, env: process.env });
process.exit(r.status ?? 1);
