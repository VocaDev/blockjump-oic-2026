// Check a downloaded bundle or exported index without running Diplomark, Postgres or the Registry.
import { readFile } from "node:fs/promises";
import { rpcReader } from "@/lib/verify/chain";
import { isRecord } from "@/lib/verify/source";
import { normCode } from "@/lib/verify/code";
import { verifyCertificate } from "@/lib/verify/verify";

async function main() {
  const [file, ...args] = process.argv.slice(2);
  const rpcAt = args.indexOf("--rpc");
  const rpc = rpcAt < 0 ? process.env.RPC_URL : args.splice(rpcAt, 2)[1];
  if (!rpc || args.length > 1) throw new Error("Supply a trusted chain endpoint using --rpc URL or RPC_URL.");
  const chain = rpcReader(rpc);
  const input = JSON.parse(await readFile(file, "utf8"));
  const records: Record<string, unknown> = isRecord(input) ? { [input.code]: input } : input?.records;
  if (!records || typeof records !== "object" || Array.isArray(records) || !Object.keys(records).length)
    throw new Error("Expected a certificate bundle or a nonempty public index.");

  for (const code of args.length ? [normCode(args[0])] : Object.keys(records)) {
    const rec = records[code];
    if (!isRecord(rec) || rec.code !== code) throw new Error(`Invalid or missing record for ${code}`);
    const result = await verifyCertificate(code, { fetchRecord: async () => rec, chainFor: async () => chain, recordSource: "bundle" });
    if (!result.ok) throw new Error(`${code}: ${result.error} (${result.message})`);
    const sig = result.result.signature;
    console.log(`${code}: ${result.result.verdict} (${result.result.reasons.join(", ")})${sig ? `; signed by the school: ${sig.state}${sig.keyVersion ? ` (key v${sig.keyVersion})` : ""}` : ""}`);
    if (result.result.verdict === "forged") process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
