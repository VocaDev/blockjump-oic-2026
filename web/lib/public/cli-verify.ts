// `node scripts/verify-bundle.mjs <bundle.json | public-index.json> [CODE] [--rpc URL]`
// Offline check of an evidence bundle or the whole index against the chain. Exit 1 on any mismatch.
import { readFile } from "node:fs/promises";
import type { PublicRecord } from "@/lib/api/types";
import { parsePublicIndex, recordFromIndex } from "./index-format";
import { verifyRecord } from "./verify";

const args = process.argv.slice(2);
const rpcAt = args.indexOf("--rpc");
const rpc = rpcAt >= 0 ? args.splice(rpcAt, 2)[1] : undefined;
const [file, only] = args;
if (!file) {
  console.error("usage: node scripts/verify-bundle.mjs <bundle.json | public-index.json> [CODE] [--rpc URL]");
  process.exit(2);
}

const json = JSON.parse(await readFile(file, "utf8"));
let records: PublicRecord[];
if (json && typeof json === "object" && "records" in json) {
  const index = parsePublicIndex(json);
  const codes = only ? [only.toUpperCase()] : Object.keys(index.records);
  records = codes.map((c) => {
    const r = recordFromIndex(index, c);
    if (!r) throw new Error(`No record ${c} in ${file}`);
    return r;
  });
} else {
  records = [json as PublicRecord];
}

let bad = 0;
for (const rec of records) {
  const r = await verifyRecord(rec, rpc);
  console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.code}  cert ${r.certStatus ?? "?"}, issuer on the day: ${r.issuerStatusOnDay ?? "?"}`);
  for (const p of r.problems) console.log(`        - ${p}`);
  if (!r.ok) bad++;
}
console.log(bad === 0 ? `\nPASS: ${records.length} record(s) match the chain.` : `\nFAIL: ${bad} of ${records.length} record(s) do not match the chain.`);
process.exit(bad === 0 ? 0 : 1);
