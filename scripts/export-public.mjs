#!/usr/bin/env node
// A11: public index for the hosted verify page.  Needs the stack (DB + Registry index) and the seed:
//   DATABASE_URL=postgres://ura:ura@localhost:5432/ura node scripts/export-public.mjs [out.json]
// Default output: web/public/public-index.json. It holds TAR bytes and block numbers only, no names.
import { resolve } from "node:path";
import { runTsx } from "./web-tool.mjs";
const output = process.argv[2];
const r = runTsx(["lib/export/run.ts", ...(output ? [resolve(output)] : [])]);
process.exit(r.status ?? 1);
