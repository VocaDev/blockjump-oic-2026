#!/usr/bin/env node
// A12: no private key in the repo except the publicly known Anvil test key (account 0 of DCAP.Web's own compose file),
// and no .env file tracked. Run: node scripts/secret-scan.mjs   (also in CI)
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const PUBLIC_ANVIL_KEY = "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";
const root = new URL("..", import.meta.url);
const files = execSync("git ls-files", { encoding: "utf8", cwd: root }).split("\n").filter(Boolean);
let bad = 0;
for (const f of files) {
  if (/(^|\/)\.env(\.|$)/.test(f) && !f.endsWith(".env.example")) { console.log(`FAIL  tracked env file: ${f}`); bad++; continue; }
  if (/\.(png|jpe?g|pdf|ico|woff2?)$/i.test(f) || f.endsWith("package-lock.json")) continue;
  let text;
  try { text = readFileSync(new URL(f, root), "utf8"); } catch { continue; }
  for (const m of text.matchAll(/0x[0-9a-fA-F]{64}(?![0-9a-fA-F])/g))
    if (m[0].toLowerCase() !== PUBLIC_ANVIL_KEY) { console.log(`FAIL  ${f}: ${m[0].slice(0, 10)}…`); bad++; }
}
console.log(bad ? `\nsecret scan: ${bad} problem(s)` : `secret scan: ${files.length} files, only the public Anvil key`);
process.exit(bad ? 1 : 0);
