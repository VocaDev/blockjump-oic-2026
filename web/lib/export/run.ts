// Entry point of `node scripts/export-public.mjs` (tsx, so "@/" imports resolve).
//   writes web/public/public-index.json (or the path given as the first argument)
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { getDeps } from "@/lib/certs/deps";
import { buildPublicIndex } from "./public-index";

async function main() {
  const out = resolve(process.argv[2] ?? "public/public-index.json");
  const d = await getDeps();
  try {
    const index = await buildPublicIndex(d);
    writeFileSync(out, JSON.stringify(index, null, 1) + "\n");
    console.log(`Wrote ${Object.keys(index.records).length} records (chain ${index.chainId}) to ${out}`);
    console.log("No names or birth dates inside (checked). Deploy it with NEXT_PUBLIC_RECORD_SOURCE=static.");
  } finally {
    await d.pool.end();
  }
}

main().catch((e) => {
  console.error("Export failed:", e instanceof Error ? e.message : e);
  process.exit(1);
});
