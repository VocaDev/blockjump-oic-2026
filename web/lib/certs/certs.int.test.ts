// A7 integration test: certificates, issuers and the public record against the REAL stack
// (docker compose up -d: chain, registry, db). Run: npm run test:int
import { createHash } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import { PDFDocument } from "pdf-lib";
import { renderCertificatePdf } from "@/lib/pdf/certificate";
import { prepareBackground } from "@/lib/templates/background";
import { defaultLayout } from "@/lib/templates/layout";
import { createTemplate, reviseTemplate } from "@/lib/templates/store";
import type { Me } from "@/lib/api/types";
import { DEMO_USERS, seedDemoUsers } from "@/lib/auth/demo-users";
import { createChainClient, getChecksum, parseTarId, totalVersions } from "@/lib/chain/client";
import { PgTarIndex } from "@/lib/db/tar-index";
import { createRegistry } from "@/lib/registry/client";
import { RegistryError } from "@/lib/registry/errors";
import { certPdf, HttpError, issueCert, listCerts, listIssuers, publicRecord, setIssuerAccreditation, setIssuerStatus, updateCert, type Deps } from "./service";
import { buildCertTar, buildIssuerTar } from "./tar";
import { currentKey, decryptPrivate, getOrCreateKey, orgKeyField, signingKey } from "@/lib/keys";
import { orgKeyOf, signTar } from "@/lib/tar/sig";
import { personalDataIn } from "@/lib/tar/leaks";
import { rpcReader } from "@/lib/verify/chain";
import { verifyCertificate } from "@/lib/verify/verify";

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

const me = (id: string): Me => {
  const u = DEMO_USERS.find((x) => x.id === id)!;
  return { id: u.id, email: u.email, role: u.role, orgId: u.orgId, orgName: id.includes("-a-") ? "Demo College A" : "Demo College B" };
};
const adminA = me("u-a-admin");
const staffA = me("u-a-staff");
const adminB = me("u-b-admin");
const accreditor = me("u-acc");

const sha = (b: Uint8Array | string) => createHash("sha256").update(b).digest("hex");

(up ? describe : describe.skip)("A7 certs, issuers and public record (real stack)", () => {
  let d: Deps;
  const chain = createChainClient(RPC_URL);

  let originalIssuers: { id: string; tar: string | null; nui: string | null; nui_needs_verification: boolean }[] = [];
  afterAll(async () => {
    for (const o of originalIssuers)
      await pool.query("UPDATE orgs SET issuer_tar_id = $2, nui = $3, nui_needs_verification = $4 WHERE id = $1", [o.id, o.tar, o.nui, o.nui_needs_verification]);
  });

  beforeAll(async () => {
    await seedDemoUsers(pool);
    originalIssuers = (await pool.query("SELECT id, issuer_tar_id AS tar, nui, nui_needs_verification FROM orgs WHERE id IN ('org-a','org-b')")).rows;
    const registry = createRegistry({ registryUrl: REGISTRY_URL, rpcUrl: RPC_URL, index: new PgTarIndex(pool) });
    const issuerProfile = (await registry.post({ "@context": "urn:ura:profile", type: "ura-issuer-profile", note: "a7 test" })).tarId;
    const certProfile = (await registry.post({ "@context": "urn:ura:profile", type: "ura-certificate-profile", note: "a7 test" })).tarId;
    d = { pool, registry, certProfileTar: certProfile, issuerProfileTar: issuerProfile, verifyBase: "http://localhost:3000", rpcUrl: RPC_URL };
    for (const [orgId, issuerId, name, nui] of [["org-a", "ISS-A", "Demo College A", "810000001"], ["org-b", "ISS-B", "Demo College B", "810000002"]] as const) {
      // A fresh ISSUER TAR per run: version numbers start at 1 and an earlier broken run cannot poison this one.
      // A publishes its signing key in v1 (as the seed does); B has none yet, so its first issue publishes it.
      const orgKey = orgId === "org-a" ? orgKeyField(await getOrCreateKey(pool, orgId), "2026-12-12T00:00:00Z") : undefined;
      const w = await registry.post(buildIssuerTar({
        profileTar: issuerProfile, issuerId, name, accreditationRef: "DEMO-ACC-2024-17", status: "accredited", effectiveFrom: "2024-09-01", issuedAt: "2026-12-12T00:00:00Z", orgKey,
      }));
      await pool.query("UPDATE orgs SET issuer_tar_id = $2, nui = $3, nui_needs_verification = false WHERE id = $1", [orgId, w.tarId, nui]);
    }
  }, 120_000);

  const body = { holderName: "Arben Krasniqë", holderDob: "1999-04-17", programme: "Nursing Assistant (Level 4)", grade: "9.1", issuedOn: "2026-12-12", expiresOn: "2028-02-29" };
  let code = "";
  let tarId = "";

  it("issues a certificate: chain confirms, TAR has no personal data, PDF hash matches", async () => {
    const c = await issueCert(d, adminA, body);
    code = c.code; tarId = c.tarId;
    expect(c).toMatchObject({ version: 1, status: "active", readBack: true, holderName: body.holderName, programme: body.programme });
    expect(c.code).toMatch(/^DPM-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    expect(c.verifyUrl).toBe(`http://localhost:3000/v/${c.code}`);
    expect(c.warning).toBeUndefined();

    const { contract } = parseTarId(tarId);
    expect(await totalVersions(chain, contract)).toBe(1);
    const rec = await publicRecord(d, code, { audit: false });
    const v1 = rec.cert.versions[0];
    expect(await getChecksum(chain, contract, 0)).toBe(`0x${sha(v1.raw)}`);
    expect(personalDataIn(v1.raw, ["Krasniq", "Arben", body.holderDob, "1999", "9.1"])).toEqual([]);
    expect(v1.raw).toContain('"holderHash":"sha256:');
    const tar = JSON.parse(v1.raw);
    expect(tar.expiresOn).toBe(body.expiresOn);
    const pdf = await certPdf(d, adminA, code);
    expect(sha(pdf)).toBe(tar.pdfSha256);
    expect(pdf.subarray(0, 4).toString()).toBe("%PDF");
  }, 90_000);

  it("lists only the caller's organisation; another org cannot touch it", async () => {
    expect((await listCerts(d, staffA)).find((x) => x.code === code)?.expiresOn).toBe(body.expiresOn);
    expect((await listCerts(d, adminB)).map((x) => x.code)).not.toContain(code);
    await expect(updateCert(d, adminB, code, { action: "revoke", reason: "x" })).rejects.toMatchObject({ status: 404 });
    await expect(certPdf(d, adminB, code)).rejects.toMatchObject({ status: 404 });
  });

  it("binds each student's exact PDF and keeps the original school design for a later correction", async () => {
    const doc = await PDFDocument.create();
    doc.addPage([720, 480]).drawText("Graduation");
    const background = await prepareBackground(await doc.save());
    const design = await createTemplate(pool, adminA.orgId, "Graduation", defaultLayout, background);
    const batchBody = { ...body, templateId: design.id };
    await expect(issueCert(d, adminB, batchBody)).rejects.toMatchObject({ status: 404 });
    const first = await issueCert(d, staffA, batchBody);
    const second = await issueCert(d, staffA, { ...batchBody, holderName: "Second student" });
    expect(first.code).not.toBe(second.code);
    for (const cert of [first, second]) {
      const bytes = await certPdf(d, staffA, cert.code);
      const [version] = (await publicRecord(d, cert.code, { audit: false })).cert.versions;
      expect(JSON.parse(version.raw).pdfSha256).toBe(sha(bytes));
      expect(version.raw).not.toContain(design.id);
      expect((await PDFDocument.load(bytes)).getPage(0).getSize()).toEqual({ width: 720, height: 480 });
    }
    await reviseTemplate(pool, adminA.orgId, design.id, "Graduation revised", { ...defaultLayout, qr: { x: 25, y: 20, size: 78 } });
    await expect(issueCert(d, staffA, batchBody)).rejects.toMatchObject({ status: 404 });
    await updateCert(d, staffA, first.code, { action: "correct", reason: "Corrected grade", grade: "10" });
    const expected = await renderCertificatePdf({
      ...body, code: first.code, verifyUrl: first.verifyUrl, grade: "10", issuerName: adminA.orgName,
    }, { background, layout: defaultLayout });
    expect(sha(await certPdf(d, staffA, first.code))).toBe(sha(expected));
  }, 120_000);

  it("correct: new PDF hash in v2, status stays active, v1 stays readable", async () => {
    const v1raw = (await publicRecord(d, code, { audit: false })).cert.versions[0].raw;
    const before = JSON.parse(v1raw);
    const c = await updateCert(d, staffA, code, { action: "correct", reason: "grade corrected", grade: "9.4" });
    expect(c).toMatchObject({ version: 2, status: "active" });
    const rec = await publicRecord(d, code, { audit: false });
    expect(rec.cert.versions.map((v) => v.n)).toEqual([1, 2]);
    const v2 = JSON.parse(rec.cert.versions[1].raw);
    expect(v2.expiresOn).toBe(body.expiresOn);
    expect(v2).toMatchObject({ status: "active", supersedes: 1, reason: "grade corrected" });
    expect(v2.pdfSha256).not.toBe(before.pdfSha256);
    expect(sha(await certPdf(d, adminA, code))).toBe(v2.pdfSha256);
    expect(rec.cert.versions[0].raw).toBe(v1raw); // v1 bytes never change
    const { contract } = parseTarId(tarId);
    expect(await totalVersions(chain, contract)).toBe(2);
    expect(await getChecksum(chain, contract, 1)).toBe(`0x${sha(rec.cert.versions[1].raw)}`);
  }, 90_000);

  it("revoke: v3 on chain, again = 409", async () => {
    const c = await updateCert(d, adminA, code, { action: "revoke", reason: "issued in error" });
    expect(c).toMatchObject({ version: 3, status: "revoked" });
    const rec = await publicRecord(d, code, { audit: false });
    expect(JSON.parse(rec.cert.versions[2].raw)).toMatchObject({ status: "revoked", supersedes: 2, reason: "issued in error" });
    await expect(updateCert(d, adminA, code, { action: "revoke", reason: "again" })).rejects.toMatchObject({ status: 409, code: "already_revoked" });
  }, 90_000);

  it("parallel PUTs on the same certificate do not corrupt versions", async () => {
    const c = await issueCert(d, adminA, { ...body, holderName: "Parallel Test" });
    const results = await Promise.allSettled([
      updateCert(d, adminA, c.code, { action: "correct", reason: "one", grade: "8.0" }),
      updateCert(d, adminA, c.code, { action: "correct", reason: "two", grade: "8.5" }),
    ]);
    expect(results.every((r) => r.status === "fulfilled")).toBe(true);
    const rec = await publicRecord(d, c.code, { audit: false });
    expect(rec.cert.versions.map((v) => v.n)).toEqual([1, 2, 3]);
    expect(JSON.parse(rec.cert.versions[2].raw).supersedes).toBe(2);
  }, 120_000);

  it("Verifier actions write new ISSUER versions and block issue and correction during suspension", async () => {
    const c = await issueCert(d, adminB, body);
    const before = (await listIssuers(d)).find((i) => i.issuerId === "ISS-B")!;
    const effectiveFrom = "2026-12-12";
    const s = await setIssuerStatus(d, accreditor, "ISS-B", { status: "suspended", effectiveFrom, reason: "Registration suspended" });
    expect(s).toMatchObject({ issuerId: "ISS-B", status: "suspended", version: before.version + 1 });
    expect((await listIssuers(d)).find((i) => i.issuerId === "ISS-B")).toMatchObject({ status: "suspended", version: before.version + 1 });
    const blocked = { status: 403, code: "school_not_verified" };
    await expect(issueCert(d, adminB, body)).rejects.toMatchObject(blocked);
    await expect(updateCert(d, adminB, c.code, { action: "correct", reason: "Correction" })).rejects.toMatchObject(blocked);
    expect(await updateCert(d, adminB, c.code, { action: "revoke", reason: "Issued in error" })).toMatchObject({ status: "revoked" });
    const verified = await setIssuerStatus(d, accreditor, "ISS-B", { status: "verified", effectiveFrom });
    expect(verified).toMatchObject({ status: "verified", version: s.version + 1 });
    const badge = { body: "AKK", reference: "DEMO-ACC-2024-17", validUntil: "2029-12-31" };
    expect(await setIssuerAccreditation(d, accreditor, "ISS-B", badge)).toMatchObject({ accreditation: badge, version: s.version + 2 });
    expect(await setIssuerAccreditation(d, accreditor, "ISS-B", null)).toMatchObject({ status: "verified", version: s.version + 3 });
    const { contract } = parseTarId(s.tarId);
    expect(await totalVersions(chain, contract)).toBe(s.version + 3);
    const keyed = JSON.parse((await d.registry.index.versions(s.tarId)).at(-1)!.raw);
    expect(keyed.status).toBe("verified");
    expect(keyed.nui).toBe(verified.nui);
    expect(keyed).not.toHaveProperty("accreditation");
    expect(orgKeyOf(keyed)?.public_key).toBe((await currentKey(pool, "org-b"))!.publicSpki);
    await expect(setIssuerStatus(d, accreditor, "ISS-NOPE", { status: "suspended", effectiveFrom, reason: "Review" })).rejects.toMatchObject({ status: 404 });
  }, 120_000);

  it("public record: exact bytes, issuer included, audit row only when asked, unknown code = 404", async () => {
    const n = async () => (await pool.query("SELECT count(*)::int AS n FROM audit_log WHERE action = 'public_verify' AND target = $1", [code])).rows[0].n;
    const before = await n();
    const rec = await publicRecord(d, code, { audit: true });
    expect(await n()).toBe(before + 1);
    await publicRecord(d, code, { audit: false });
    expect(await n()).toBe(before + 1);
    expect(rec).toMatchObject({ code, chainId: 31337, rpcUrl: RPC_URL });
    expect(rec.issuer.name).toBe("Demo College A");
    expect(rec.issuer.versions.length).toBeGreaterThanOrEqual(1);
    for (const [tar, versions] of [[rec.cert.tarId, rec.cert.versions], [rec.issuer.tarId, rec.issuer.versions]] as const)
      for (const v of versions) {
        expect(v.blockNumber).toBeGreaterThan(0);
        expect(await getChecksum(chain, parseTarId(tar).contract, v.n - 1)).toBe(`0x${sha(v.raw)}`);
      }
    await expect(publicRecord(d, "URA-ZZZZ-ZZZZ", { audit: true })).rejects.toBeInstanceOf(HttpError);
  }, 60_000);

  it("school signatures: issued cert verifies 'signed'; a cert signed with ANOTHER school's key verifies red", async () => {
    const reader = rpcReader(RPC_URL);
    const check = (c: string, rec: Awaited<ReturnType<typeof publicRecord>>) =>
      verifyCertificate(c, { fetchRecord: async () => rec, chainFor: async () => reader });
    const good = await check(code, await publicRecord(d, code, { audit: false }));
    expect(good.ok && good.result.signature?.state).toBe("valid");
    expect(good.ok && good.result.verdict).not.toBe("forged");

    // the platform wallet writes a cert in Demo College A's name, signed with Demo College B's key
    const keyB = (await currentKey(pool, "org-b"))!;
    const tarA = (await pool.query("SELECT issuer_tar_id FROM orgs WHERE id = 'org-a'")).rows[0].issuer_tar_id as string;
    const fake = "URA-FAKE-SIGN";
    const tar = buildCertTar({
      profileTar: d.certProfileTar, code: fake, issuerId: "ISS-A", issuerTar: tarA, programme: "Nursing Assistant (Level 4)", issuedOn: "2026-12-12",
      holderHash: "sha256:" + "0".repeat(64), pdfSha256: "0".repeat(64), status: "active", supersedes: 0, reason: "",
    });
    const w = await d.registry.post(await signTar(tar, await signingKey(pool, "org-b", keyB.keyVersion), 1));
    const versions = async (t: string) =>
      (await d.registry.index.versions(t)).filter((v) => v.readBackOk).map((v) => ({ n: v.n, raw: v.raw, blockNumber: v.blockNumber as number }));
    const rec = {
      code: fake, chainId: 31337, rpcUrl: RPC_URL,
      cert: { tarId: w.tarId, versions: await versions(w.tarId) },
      issuer: { tarId: tarA, name: "Demo College A", versions: await versions(tarA) },
    };
    const bad = await check(fake, rec);
    expect(bad.ok && bad.result.verdict).toBe("forged");
    expect(bad.ok && bad.result.signature?.state).toBe("invalid");
    expect(bad.ok && bad.result.reasons[0]).toMatch(/signature does not match the school's key/);
  }, 90_000);

  it("an Albanian programme issues, revokes and verifies as signed (non-ASCII is escaped, not refused)", async () => {
    const c = await issueCert(d, adminA, { ...body, programme: "Ndihmës Infermier (Niveli 4)" });
    await updateCert(d, adminA, c.code, { action: "revoke", reason: "lëshuar gabimisht" });
    const r = await verifyCertificate(c.code, { fetchRecord: async () => publicRecord(d, c.code, { audit: false }), chainFor: async () => rpcReader(RPC_URL) });
    expect(r.ok && r.result).toMatchObject({ verdict: "revoked", programme: "Ndihmës Infermier (Niveli 4)", signature: { state: "valid" } });
  }, 90_000);

  it("the private keys appear in no TAR version and no public record", async () => {
    const { rows } = await pool.query("SELECT org_id, private_enc FROM issuer_keys WHERE private_enc IS NOT NULL"); // school-held keys have none
    expect(rows.length).toBeGreaterThan(0);
    const rec = JSON.stringify(await publicRecord(d, code, { audit: false }));
    for (const r of rows) {
      const pkcs8 = decryptPrivate(r.private_enc);
      const hits = await pool.query("SELECT count(*)::int AS n FROM tar_versions WHERE strpos(raw, $1) > 0 OR strpos(raw, $2) > 0", [pkcs8, r.private_enc]);
      expect(hits.rows[0].n).toBe(0);
      expect(rec).not.toContain(pkcs8);
      expect(rec).not.toContain(r.private_enc);
    }
  });

  it("a Registry write whose chain read-back fails is a 502 and no certificate row is left", async () => {
    const dead: Deps = { ...d, registry: createRegistry({ registryUrl: REGISTRY_URL, rpcUrl: "http://127.0.0.1:9", index: new PgTarIndex(pool) }) };
    const count = async () => (await pool.query("SELECT count(*)::int AS n FROM certificates")).rows[0].n;
    const before = await count();
    await expect(issueCert(dead, adminA, { ...body, holderName: "Should Not Exist" })).rejects.toBeInstanceOf(RegistryError);
    expect(await count()).toBe(before);
  }, 90_000);
});
