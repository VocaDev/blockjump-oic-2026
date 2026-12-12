#!/usr/bin/env node
// A2 GO/NO-GO: does the pinned Registry write 3 versions that read back from the chain?
//
//   docker compose up -d        (chain + registry)
//   node scripts/gonogo.mjs     (from the repo root; needs `npm ci` in web/ for viem)
//
// PASS means: POST + 2 PUT -> totalVersions() = 3, and for n = 1..3
// SHA-256(GET /version/raw/{id}:{n}) = getChecksum(n-1) on the chain.
// Also logged (never fatal): the 3 `Updated` block times, whether the POST checksum is the
// SHA-256 of the bytes we sent, a "ë" test, and a `find` test.
// Writes the evidence to fixtures/gonogo/gonogo.json (tracked, synthetic data) ONLY with `--write`;
// a plain run leaves the working tree clean.
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";

const require = createRequire(new URL("../web/package.json", import.meta.url));
const { createPublicClient, http, parseAbi } = require("viem");

const REGISTRY = process.env.REGISTRY_URL ?? "http://localhost:6060";
const RPC = process.env.RPC_URL ?? "http://localhost:8545";
const OUT = new URL("../fixtures/gonogo/", import.meta.url);

const abi = parseAbi([
  "function totalVersions() view returns (uint256)",
  "function getChecksum(uint256 version_) view returns (bytes32)",
  "event Updated(uint256 indexed version, string checksum)",
]);

/** Canonical JSON as TARs are written in this project: keys sorted, ASCII only, no floats. */
function canon(v) {
  if (v === null || typeof v === "boolean") return JSON.stringify(v);
  if (typeof v === "number") {
    if (!Number.isInteger(v)) throw new Error("no floats in TARs");
    return String(v);
  }
  if (typeof v === "string")
    return JSON.stringify(v).replace(/[\u007f-￿]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
  return "{" + Object.keys(v).sort().map((k) => canon(k) + ":" + canon(v[k])).join(",") + "}";
}
const sha = (s) => "0x" + createHash("sha256").update(s, "utf8").digest("hex");

let failed = 0;
const rows = [];
function check(ok, label, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? "  " + detail : ""}`);
  rows.push({ ok, label, detail });
  if (!ok) failed++;
}
const info = (label, detail) => console.log(`INFO  ${label}  ${detail}`);

async function reg(method, path, body) {
  const res = await fetch(REGISTRY + path, {
    method,
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body,
  });
  const text = await res.text();
  return { status: res.status, text, json: () => JSON.parse(text) };
}

async function main() {
  const chain = createPublicClient({ transport: http(RPC) });
  const chainId = await chain.getChainId();
  info("chain", `${RPC} chainId=${chainId}`);

  // Three versions of one synthetic certificate; the "ë" is sent as the ASCII escape ë.
  const base = {
    "@type": "ura:Certificate",
    holder: "Arta Këllezi (demo)",
    issuer: "Demo College A",
    programme: "Nursing Assistant (Level 4)",
    run: String(Date.now()),
    status: "valid",
  };
  const bodies = [
    canon({ ...base, v: 1 }),
    canon({ ...base, v: 2, status: "corrected", grade: "9" }),
    canon({ ...base, v: 3, status: "revoked", revokedOn: "2026-12-12" }),
  ];

  const post = await reg("POST", "/api/v1/TAR", bodies[0]);
  check(post.status === 201, "POST /api/v1/TAR -> 201", `status ${post.status}`);
  if (post.status !== 201) return console.log(post.text);
  const created = post.json();
  const id = created.id;
  const contract = id.split(":").pop().replace(/^0x/, "0x");
  info("TAR", `${id} version=${created.version} checksum=${created.checksum}`);
  info("POST checksum = SHA-256 of the bytes we sent?", String(created.checksum.toLowerCase() === sha(bodies[0])));

  for (const [i, b] of [bodies[1], bodies[2]].entries()) {
    const put = await reg("PUT", `/api/v1/TAR/${encodeURIComponent(id)}`, b);
    check(put.status === 201, `PUT version ${i + 2} -> 201`, `status ${put.status}`);
    if (put.status !== 201) console.log(put.text);
  }

  const total = Number(await chain.readContract({ address: contract, abi, functionName: "totalVersions" }));
  check(total === 3, "totalVersions() = 3", `got ${total}`);

  const logs = await chain.getContractEvents({ address: contract, abi, eventName: "Updated", fromBlock: 0n });
  const fixture = { id, contract, chainId, versions: [] };
  for (let n = 1; n <= 3; n++) {
    const rawRes = await reg("GET", `/api/v1/TAR/version/raw/${encodeURIComponent(id + ":" + n)}`);
    const raw = rawRes.status === 200 ? rawRes.text : "";
    // /version/raw may answer a JSON string literal or the object; compare the object's text as served
    const chainSum = await chain.readContract({ address: contract, abi, functionName: "getChecksum", args: [BigInt(n - 1)] });
    const served = sha(raw);
    check(rawRes.status === 200 && served === chainSum.toLowerCase(), `v${n}: SHA-256(/version/raw) = getChecksum(${n - 1})`, `${served.slice(0, 14)}… vs ${chainSum.slice(0, 14)}…`);
    info(`v${n}: raw bytes = bytes we sent?`, String(raw === bodies[n - 1]));
    const log = logs.find((l) => l.args.version === BigInt(n - 1));
    const block = log ? await chain.getBlock({ blockNumber: log.blockNumber }) : null;
    check(Boolean(log && block), `v${n}: Updated event block time`, block ? `block ${log.blockNumber} @ ${new Date(Number(block.timestamp) * 1000).toISOString()}` : "missing");
    // chainChecksum is stored as hex without 0x: the A12 secret scan (0x + 64 hex) must not flag public hashes
    fixture.versions.push({ n, sent: bodies[n - 1], raw, chainChecksum: chainSum.slice(2), blockNumber: log ? Number(log.blockNumber) : null, blockTime: block ? Number(block.timestamp) : null });
  }

  // "ë" test: what do the stored bytes contain?
  const raw1 = fixture.versions[0].raw;
  info('"ë" test', `sent ASCII escape \\u00eb; stored text contains: ${raw1.includes("\\u00eb") ? "the escape \\u00eb" : raw1.includes("ë") ? 'a literal "ë"' : "neither"}`);

  // find test: any value, case-sensitive substring of the stored text (per the 6 Dec research).
  const probe = base.run;
  const find = await reg("POST", "/api/v1/TAR/find", JSON.stringify({ run: probe }));
  info("find test", `status ${find.status}, body ${find.text.slice(0, 160).replace(/\s+/g, " ")}`);
  const find2 = await reg("POST", "/api/v1/TAR/find", JSON.stringify({ "data.run": probe }));
  info("find test (data.run)", `status ${find2.status}, body ${find2.text.slice(0, 160).replace(/\s+/g, " ")}`);

  if (!process.argv.includes("--write")) return console.log("(evidence not written; run with --write to refresh fixtures/gonogo/gonogo.json)");
  mkdirSync(OUT, { recursive: true });
  writeFileSync(new URL("gonogo.json", OUT), JSON.stringify({ at: new Date().toISOString(), registry: REGISTRY, ...fixture, results: rows }, null, 2) + "\n");
}

try {
  await main();
} catch (e) {
  console.log("FAIL  unexpected error:", e?.shortMessage ?? e?.message ?? e);
  failed++;
}
console.log(failed === 0 ? "\nPASS: GO. Registry + 3 versions read back from the chain." : `\nFAIL: ${failed} check(s) failed. NO-GO until fixed.`);
process.exit(failed === 0 ? 0 : 1);
