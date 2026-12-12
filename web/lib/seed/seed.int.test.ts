// A5 integration test: the seed against the REAL stack (docker compose up -d).
// Run: npm run test:int. Seeds if needed (idempotent), then checks the result independently of the seed code.
import { createHash } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import { createChainClient, getChecksum, parseTarId, totalVersions } from "@/lib/chain/client";
import { PgTarIndex } from "@/lib/db/tar-index";
import { createRegistry } from "@/lib/registry/client";
import { isVerified } from "@/lib/issuers/details";
import { personalDataIn } from "@/lib/tar/leaks";
import { publicRecord } from "@/lib/certs/service";
import { rpcReader } from "@/lib/verify/chain";
import { verifyCertificate } from "@/lib/verify/verify";
import { runSeed } from "./seed";
import { getSetting, PROFILE_CERT_KEY, PROFILE_ISSUER_KEY } from "./settings";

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

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const cfg = () => ({ pool, registry: createRegistry({ registryUrl: REGISTRY_URL, rpcUrl: RPC_URL, index: new PgTarIndex(pool) }), verifyBase: "http://localhost:3000", rpcUrl: RPC_URL });

(up ? describe : describe.skip)("A5 seed (real stack)", () => {
  let result: Awaited<ReturnType<typeof runSeed>>;
  const chain = createChainClient(RPC_URL);

  it("seeds, and a rerun does nothing", async () => {
    result = await runSeed(cfg());
    const again = await runSeed(cfg());
    expect(again.ran).toBe(0);
    expect(again.certs.map((c) => c.code)).toEqual(result.certs.map((c) => c.code));
    expect(again.certProfileTar).toBe(result.certProfileTar);
    expect(await getSetting(pool, PROFILE_CERT_KEY)).toBe(result.certProfileTar);
    expect(await getSetting(pool, PROFILE_ISSUER_KEY)).toBe(result.issuerProfileTar);
  }, 300_000);

  it("has two profiles, three issuers and seven certificates with the planned mix", async () => {
    expect(result.certs).toHaveLength(7);
    const { rows } = await pool.query(`SELECT code, status, latest_version FROM certificates WHERE code = ANY($1)`, [result.certs.map((c) => c.code)]);
    expect(rows).toHaveLength(7);
    expect(rows.filter((r) => r.status === "revoked")).toHaveLength(1);
    expect(rows.filter((r) => r.status === "active" && r.latest_version === 2)).toHaveLength(1); // corrected
    expect(new Set(result.certs.map((c) => c.expected))).toEqual(new Set(["valid", "revoked", "changed", "not_accredited_on_day"]));
  });

  it("every seeded TAR version matches the chain, and nothing personal is on chain", async () => {
    const orgs = (await pool.query("SELECT id, issuer_tar_id FROM orgs WHERE id IN ('org-a','org-b','org-c')")).rows;
    expect(orgs).toHaveLength(3);
    const certTars = (await pool.query("SELECT tar_id FROM certificates WHERE code = ANY($1)", [result.certs.map((c) => c.code)])).rows.map((r) => r.tar_id);
    const tars = [result.issuerProfileTar, result.certProfileTar, ...orgs.map((o) => o.issuer_tar_id), ...certTars];
    for (const tar of tars) {
      const rows = (await pool.query("SELECT n, raw, sha256, read_back_ok FROM tar_versions WHERE tar_id = $1 ORDER BY n", [tar])).rows;
      const { contract } = parseTarId(tar);
      expect(await totalVersions(chain, contract)).toBe(rows.length);
      for (const r of rows) {
        expect(r.read_back_ok).toBe(true);
        expect(r.sha256).toBe(sha(r.raw));
        expect(await getChecksum(chain, contract, r.n - 1)).toBe(`0x${r.sha256}`);
        expect(personalDataIn(r.raw, ["Krasniq", "Hoxha", "Gashi", "Shala", "Berisha", "Rexhepi", "Mustafa", "1999-04-17"])).toEqual([]);
      }
    }
  }, 120_000);

  it("College B was verified before the suspension and suspended after", async () => {
    const issuerB = (await pool.query("SELECT issuer_tar_id FROM orgs WHERE id = 'org-b'")).rows[0].issuer_tar_id;
    const iv = (await pool.query("SELECT n, raw, block_number FROM tar_versions WHERE tar_id = $1 ORDER BY n", [issuerB])).rows;
    expect(isVerified(JSON.parse(iv[0].raw).status)).toBe(true);
    expect(JSON.parse(iv[1].raw).status).toBe("suspended");
    const suspendedAt = Number(iv[1].block_number);
    const block = async (key: string) => {
      const code = result.certs.find((c) => c.key === key)!.code;
      const tar = (await pool.query("SELECT tar_id FROM certificates WHERE code = $1", [code])).rows[0].tar_id;
      return Number((await pool.query("SELECT block_number FROM tar_versions WHERE tar_id = $1 AND n = 1", [tar])).rows[0].block_number);
    };
    expect(await block("b-valid")).toBeLessThan(suspendedAt);
    expect(await block("b-suspended")).toBeGreaterThan(suspendedAt);
  });

  it("College C's certificate verifies with a registered NUI and no accreditation", async () => {
    const code = result.certs.find((c) => c.key === "c-valid")!.code;
    const d = { ...cfg(), issuerProfileTar: result.issuerProfileTar, certProfileTar: result.certProfileTar };
    const record = await publicRecord(d, code, { audit: false });
    const verified = await verifyCertificate(code, { fetchRecord: async () => record, chainFor: async () => rpcReader(RPC_URL) });
    expect(verified).toMatchObject({ ok: true, result: { verdict: "valid", issuerNui: "810000003", issuerStatusOnDay: "verified" } });
    if (verified.ok) expect(verified.result.issuerAccreditation).toBeUndefined();
  });
});
