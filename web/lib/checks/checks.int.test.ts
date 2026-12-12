// A8 integration test against the REAL stack (docker compose up -d): bulk check, saved checks, audit.
// Also the whole "valid on the day" story through the engine on a real chain (review focus 4). Run: npm run test:int
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import type { Me } from "@/lib/api/types";
import { DEMO_USERS, seedDemoUsers } from "@/lib/auth/demo-users";
import { PgTarIndex } from "@/lib/db/tar-index";
import { createRegistry } from "@/lib/registry/client";
import { issueCert, publicRecord, setIssuerStatus, updateCert, type Deps } from "@/lib/certs/service";
import { buildIssuerTar } from "@/lib/tar";
import { rpcReader } from "@/lib/verify/chain";
import { sha256Hex } from "@/lib/verify/hash";
import { verifyCertificate } from "@/lib/verify/verify";
import { bulkCheck, getCheck, listAudit, listChecks, receiptDeps, retryReceipt } from "./service";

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
  (await pool.query("SELECT 1 FROM saved_checks LIMIT 1").then(() => true, () => false));
if (process.env.REQUIRE_STACK === "1" && !up) throw new Error("REQUIRE_STACK=1 but the stack is not up: `docker compose up -d`");
afterAll(() => pool.end());

const me = (id: string): Me => {
  const u = DEMO_USERS.find((x) => x.id === id)!;
  return { id: u.id, email: u.email, role: u.role, orgId: u.orgId, orgName: "" };
};
const adminA = me("u-a-admin");
const staffB = me("u-b-staff");
const acc = me("u-acc");
const verifier = DEMO_USERS.find((u) => u.role === "verifier")!;
const hr = me(verifier.id);

(up ? describe : describe.skip)("A8 bulk check + engine on the real chain", () => {
  let d: Deps;
  const chain = rpcReader(RPC_URL);
  const codes: Record<string, string> = {};
  let originalIssuerTars: { id: string; tar: string | null }[] = [];
  const verify = (code: string) =>
    verifyCertificate(code, { fetchRecord: (c) => publicRecord(d, c, { audit: false }).catch(() => null), chainFor: async () => chain });

  afterAll(async () => {
    for (const o of originalIssuerTars) await pool.query("UPDATE orgs SET issuer_tar_id = $2 WHERE id = $1", [o.id, o.tar]);
  });

  beforeAll(async () => {
    await seedDemoUsers(pool);
    originalIssuerTars = (await pool.query("SELECT id, issuer_tar_id AS tar FROM orgs WHERE id IN ('org-a','org-b')")).rows;
    const registry = createRegistry({ registryUrl: REGISTRY_URL, rpcUrl: RPC_URL, index: new PgTarIndex(pool) });
    const issuerProfile = (await registry.post({ "@context": "urn:ura:profile", type: "ura-issuer-profile", note: "a8 test" })).tarId;
    const certProfile = (await registry.post({ "@context": "urn:ura:profile", type: "ura-certificate-profile", note: "a8 test" })).tarId;
    d = { pool, registry, certProfileTar: certProfile, issuerProfileTar: issuerProfile, verifyBase: "http://localhost:3000", rpcUrl: RPC_URL };
    for (const [orgId, issuerId, name] of [["org-a", "ISS-A", "Demo College A"], ["org-b", "ISS-B", "Demo College B"]] as const) {
      const w = await registry.post(buildIssuerTar({
        profileTar: issuerProfile, issuerId, name, accreditationRef: "DEMO-ACC-2024-17", status: "accredited", effectiveFrom: "2024-09-01", issuedAt: "2026-12-12T00:00:00Z",
      }));
      await pool.query("UPDATE orgs SET issuer_tar_id = $2 WHERE id = $1", [orgId, w.tarId]);
    }
    const base = { holderDob: "2000-01-01", programme: "Nursing Assistant (Level 4)", grade: "9", issuedOn: "2026-12-12" };
    codes.valid = (await issueCert(d, adminA, { ...base, holderName: "Arta Këllezi" })).code;
    codes.revoked = (await issueCert(d, adminA, { ...base, holderName: "Besnik Dema" })).code;
    await updateCert(d, adminA, codes.revoked, { action: "revoke", reason: "issued in error" });
    codes.changed = (await issueCert(d, adminA, { ...base, holderName: "Drita Morina" })).code;
    await updateCert(d, adminA, codes.changed, { action: "correct", reason: "grade corrected", grade: "10" });
    codes.b1 = (await issueCert(d, staffB, { ...base, holderName: "Elira Shala" })).code;
    await setIssuerStatus(d, acc, "ISS-B", { status: "suspended", effectiveFrom: "2026-12-13", accreditationRef: "DEMO-ACC-2024-17", reason: "accreditation lapsed" });
    codes.b2 = (await issueCert(d, staffB, { ...base, holderName: "Fatmir Berisha" })).code;
  }, 300_000);

  it("the engine gives every expected verdict on the real chain, with real block times", async () => {
    const want: Record<string, string> = { valid: "valid", revoked: "revoked", changed: "changed", b1: "valid", b2: "not_accredited_on_day" };
    for (const [k, v] of Object.entries(want)) {
      const r = await verify(codes[k]);
      expect(r.ok, `${k}: ${!r.ok && r.message}`).toBe(true);
      if (!r.ok) continue;
      expect(r.result.verdict, k).toBe(v);
      expect(r.result.versions.every((x) => x.chainOk), k).toBe(true);
      expect(Date.parse(r.result.recordedAt!)).toBeGreaterThan(0);
    }
    const b1 = await verify(codes.b1);
    expect(b1.ok && b1.result.issuerStatusToday).toBe("suspended");
  }, 120_000);

  it("a dead RPC never gives a verdict", async () => {
    const r = await verifyCertificate(codes.valid, {
      fetchRecord: (c) => publicRecord(d, c, { audit: false }),
      chainFor: async () => rpcReader("http://127.0.0.1:9"),
    });
    expect(r.ok).toBe(false);
  }, 60_000);

  it("5-row CSV → 5 BulkRows with nameMatch, saved, audited", async () => {
    const csv = [
      "code,holder_name",
      `${codes.valid.toLowerCase().replace(/-/g, " ")},arta kellezi`,
      `${codes.revoked},Besnik Dema`,
      `${codes.changed},Someone Else`,
      `${codes.b2},Fatmir Berisha`,
      "URA-ZZZZ-2222,Nobody",
    ].join("\n");
    const res = await bulkCheck(d, hr, csv, chain);
    expect(res.rows.map((r) => [r.row, r.verdict, r.nameMatch])).toEqual([
      [1, "valid", true],
      [2, "revoked", true],
      [3, "changed", false],
      [4, "not_accredited_on_day", true],
      [5, "unregistered", null],
    ]);
    expect(res.rows[0].code).toBe(codes.valid);
    expect(res.rows[1].reasons[0]).toMatch(/issued in error/);
    expect((await listChecks(pool, hr)).map((c) => c.checkId)).toContain(res.checkId);
    const saved = await getCheck(pool, hr, res.checkId);
    expect(saved.rows).toEqual(res.rows);
    expect(saved.inputCsv).toBe(csv);
    await expect(getCheck(pool, adminA, res.checkId)).rejects.toMatchObject({ status: 404 });
    const auditHr = await listAudit(pool, hr);
    expect(auditHr.some((a) => a.action === "bulk_check" && a.target === res.checkId)).toBe(true);
    const auditA = await listAudit(pool, adminA);
    expect(auditA.some((a) => a.action === "issue" && a.target === codes.valid)).toBe(true);
    expect(auditA.some((a) => a.action === "revoke" && a.target === codes.revoked)).toBe(true);
    expect(auditA.some((a) => a.action === "bulk_check")).toBe(false); // other org's check is not visible
  }, 180_000);

  it("records a check receipt on the chain: TAR id and block time, no names or codes, retry is a no-op", async () => {
    const res = await bulkCheck(d, hr, `code,holder_name\n${codes.valid},Arta Kellezi\nURA-ZZZZ-2222,Nobody`, chain);
    expect(res.receipt?.state).toBe("recorded");
    if (res.receipt?.state !== "recorded") return;
    expect(res.receipt.tarId).toMatch(/^urn:tar:eip155\.\d+:0x[0-9a-f]{40}$/i);
    expect(res.receipt.blockTime).toBeGreaterThan(0);
    const raw = await d.registry.getRaw(res.receipt.tarId, 1);
    const tar = JSON.parse(raw);
    expect(tar).toMatchObject({ type: "UraCheckReceipt", checkId: res.checkId, verifierOrg: hr.orgId, rows: 2, unresolved: 1 });
    expect(tar.results).toHaveLength(1);
    expect(tar.results[0]).toMatchObject({ version: 1, verdict: "valid" });
    for (const needle of ["Arta", "Kellezi", "Nobody", codes.valid, "URA-ZZZZ"]) expect(raw).not.toContain(needle);
    // saved check shows the same receipt; a retry does not write a second one
    expect((await getCheck(pool, hr, res.checkId, receiptDeps(d))).receipt).toEqual(res.receipt);
    expect(await retryReceipt(d, hr, res.checkId)).toEqual(res.receipt);
    await expect(retryReceipt(d, adminA, res.checkId)).rejects.toMatchObject({ status: 404 });
  }, 180_000);

  it("rejects an empty CSV", async () => {
    await expect(bulkCheck(d, hr, "code,holder_name\n", chain)).rejects.toMatchObject({ status: 400 });
  });

  it("saves reference-only checks, older PDFs and altered PDF results without guessing a holder name", async () => {
    const record = await publicRecord(d, codes.changed, {audit: false});
    const originalHash = JSON.parse(record.cert.versions[0].raw).pdfSha256;
    const res = await bulkCheck(d, hr, [
      {code: codes.valid, holderName: "", source: "CV.docx"},
      {code: codes.changed, holderName: "", source: "Original.pdf", pdfSha256: originalHash},
      {code: codes.changed, holderName: "", source: "Edited.pdf", pdfSha256: await sha256Hex("edited bytes")},
    ], chain);
    expect(res.rows.map(r => [r.verdict, r.pdf, r.nameMatch])).toEqual([
      ["valid", "not_given", null], ["changed", "match_older", null], ["forged", "no_match", null],
    ]);
    expect((await getCheck(pool, hr, res.checkId)).rows).toEqual(res.rows);
  }, 120_000);
});
