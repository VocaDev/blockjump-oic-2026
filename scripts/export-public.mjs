#!/usr/bin/env node
// A11: public index for the hosted verify page.  Needs the stack (DB + Registry index) and the seed:
//   DATABASE_URL=postgres://ura:ura@localhost:5432/ura node scripts/export-public.mjs [out.json]
// Default output: web/public/public-index.json. It holds TAR bytes and block numbers only, no names.
import { spawnSync } from "node:child_process";
const r = spawnSync("npx", ["tsx", "lib/export/run.ts", ...process.argv.slice(2)], { cwd: new URL("../web/", import.meta.url), stdio: "inherit", shell: true, env: process.env });
process.exit(r.status ?? 1);
