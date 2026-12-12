#!/usr/bin/env node
import { resolve } from "node:path";
import { runTsx } from "./web-tool.mjs";

const [file, ...args] = process.argv.slice(2);
if (!file) {
  console.error("Usage: node scripts/verify-bundle.mjs FILE [CODE] [--rpc URL]");
  process.exit(2);
}
const run = runTsx(["lib/export/verify-bundle.ts", resolve(file), ...args]);
process.exit(run.status ?? 1);
