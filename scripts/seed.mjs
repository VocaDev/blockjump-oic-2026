#!/usr/bin/env node
// Seed two profile TARs, three issuers and seven demo certificates. Rerun = no-op.
//   docker compose up -d && node scripts/seed.mjs
import { runTsx } from "./web-tool.mjs";
const r = runTsx(["lib/seed/run.ts"]);
process.exit(r.status ?? 1);
