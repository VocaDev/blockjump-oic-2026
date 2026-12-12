#!/usr/bin/env node
// A5 seed: 2 profile TARs, issuers A (accredited) and B (accredited, then suspended),
// 6 demo certificates (1 revoked, 1 corrected, 1 issued while suspended). Rerun = no-op.
//   docker compose up -d && node scripts/seed.mjs
import { runTsx } from "./web-tool.mjs";
const r = runTsx(["lib/seed/run.ts"]);
process.exit(r.status ?? 1);
