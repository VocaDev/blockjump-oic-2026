// CLI around the verdict engine, for scripts/smoke.mjs and scripts/story.test.mjs:
//   npx tsx lib/story/verify-cli.ts <code> [pdfPath]     (env: BASE_URL, RPC_URL)
// Fetches the public record over HTTP (like the browser), reads the chain itself, prints one JSON line.
import { readFileSync } from "node:fs";
import type { PublicRecord } from "@/lib/api/types";
import { rpcReader } from "@/lib/verify/chain";
import { verifyCertificate } from "@/lib/verify/verify";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const RPC = process.env.RPC_URL ?? "http://localhost:8545";

async function main() {
  const [code, pdfPath] = process.argv.slice(2);
  if (!code) throw new Error("usage: verify-cli.ts <code> [pdfPath]");
  const r = await verifyCertificate(code, {
    fetchRecord: async (c) => {
      const res = await fetch(`${BASE}/api/public/records/${encodeURIComponent(c)}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as PublicRecord;
    },
    chainFor: async () => rpcReader(RPC),
    pdf: pdfPath ? new Uint8Array(readFileSync(pdfPath)) : undefined,
  });
  const out = r.ok
    ? { ok: true, verdict: r.result.verdict, pdf: r.result.pdf, reasons: r.result.reasons, issuerStatusToday: r.result.issuerStatusToday, issuerNui: r.result.issuerNui, issuerAccreditation: r.result.issuerAccreditation, signature: r.result.signature?.state, chainOk: r.result.versions.every((v) => v.chainOk), versions: r.result.versions.length }
    : { ok: false, error: r.error, message: r.message };
  console.log(JSON.stringify(out));
}

main().catch((e) => {
  console.log(JSON.stringify({ ok: false, error: "cli", message: String(e) }));
  process.exit(1);
});
