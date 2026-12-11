// A11 integration test against the REAL stack: export the index from the seeded database and check it
// against the chain with the same verifier the offline script uses. Run: npm run test:int
import { afterAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import { createRegistry } from "@/lib/registry/client";
import { PgTarIndex } from "@/lib/db/tar-index";
import { runSeed } from "@/lib/seed/seed";
import { publicRecord } from "@/lib/certs/service";
import { buildPublicIndex } from "./build-index";
import { parsePublicIndex, recordFromIndex } from "./index-format";
import { verifyRecord } from "./verify";

const REGISTRY_URL = process.env.REGISTRY_URL ?? "http://localhost:6060";
const RPC_URL = process.env.RPC_URL ?? "http://localhost:8545";
const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://ura:ura@localhost:5432/ura";
const pool = new Pool({ connectionString: DATABASE_URL });

async function reachable(url: string, init?: RequestInit) {
  try { await fetch(url, { ...init, signal: AbortSignal.timeout(2000) }); return true; } catch { return false; }
}
const up =
  (await reachable(`${REGISTRY_URL}/swagger/index.html`)) &&
  (await reachable(RPC_URL, { method: "POST", headers: { "content-type": "application/json" }, body: '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}' })) &&
  (await pool.query("SELECT 1 FROM certificates LIMIT 1").then(() => true, () => false));
if (process.env.REQUIRE_STACK === "1" && !up) throw new Error("REQUIRE_STACK=1 but the stack is not up: `docker compose up -d`");
afterAll(() => pool.end());

(up ? describe : describe.skip)("A11 public index and evidence bundle (real stack)", () => {
  it("exports a verifiable index with no names or birth dates", async () => {
    const registry = createRegistry({ registryUrl: REGISTRY_URL, rpcUrl: RPC_URL, index: new PgTarIndex(pool) });
    const seeded = await runSeed({ pool, registry, verifyBase: "http://localhost:3000", rpcUrl: RPC_URL });
    const index = await buildPublicIndex(pool, { rpcUrl: RPC_URL });
    const text = JSON.stringify(index);

    for (const c of seeded.certs) expect(Object.keys(index.records)).toContain(c.code);
    const people = (await pool.query("SELECT holder_name, holder_dob FROM certificates")).rows;
    expect(people.length).toBeGreaterThanOrEqual(6);
    for (const p of people) {
      expect(text.toLowerCase()).not.toContain(String(p.holder_name).toLowerCase());
      expect(text).not.toContain(String(p.holder_dob));
    }
    // round trip through a file-shaped JSON
    const parsed = parsePublicIndex(JSON.parse(text));

    for (const c of seeded.certs) {
      const rec = recordFromIndex(parsed, c.code)!;
      const check = await verifyRecord(rec);
      expect(check.problems).toEqual([]);
      expect(check.ok).toBe(true);
    }
    // the index record is the same bytes the API serves
    const key = seeded.certs[0].code;
    const api = await publicRecord({ pool, registry, certProfileTar: seeded.certProfileTar, issuerProfileTar: seeded.issuerProfileTar, verifyBase: "http://localhost:3000", rpcUrl: RPC_URL }, key, { audit: false });
    expect(recordFromIndex(parsed, key)).toEqual(api);
    // planned verdict facts survive the export
    const by = Object.fromEntries(seeded.certs.map((c) => [c.key, c.code]));
    expect((await verifyRecord(recordFromIndex(parsed, by["a-revoked"])!)).certStatus).toBe("revoked");
    expect((await verifyRecord(recordFromIndex(parsed, by["a-corrected"])!)).certStatus).toBe("active");
    expect((await verifyRecord(recordFromIndex(parsed, by["b-suspended"])!)).issuerStatusOnDay).toBe("suspended");
    expect((await verifyRecord(recordFromIndex(parsed, by["b-valid"])!)).issuerStatusOnDay).toBe("accredited");
  }, 300_000);

  it("a tampered bundle is caught: changed byte, missing version, wrong block, wrong code", async () => {
    const index = await buildPublicIndex(pool, { rpcUrl: RPC_URL });
    const code = Object.keys(index.records).find((c) => index.records[c].cert.versions.length >= 2)!; // the corrected one
    const good = recordFromIndex(index, code)!;
    expect((await verifyRecord(good)).ok).toBe(true);

    const edit = structuredClone(good);
    edit.cert.versions[1].raw += " "; // one trailing space: still valid JSON, different bytes
    expect((await verifyRecord(edit)).problems.join("\n")).toMatch(/does not match the chain checksum/);

    const dropped = structuredClone(good);
    dropped.cert.versions.pop();
    expect((await verifyRecord(dropped)).problems.join("\n")).toMatch(/chain has 2 version\(s\), the record lists 1/);

    const moved = structuredClone(good);
    moved.cert.versions[0].blockNumber += 1;
    expect((await verifyRecord(moved)).problems.join("\n")).toMatch(/block/);

    const other = { ...structuredClone(good), code: "URA-ZZZZ-ZZZZ" };
    expect((await verifyRecord(other)).problems.join("\n")).toMatch(/says code/);

    const dead = await verifyRecord(good, "http://127.0.0.1:9");
    expect(dead.ok).toBe(false);
    expect(dead.problems.join("\n")).toMatch(/could not be read/);
  }, 120_000);
});
