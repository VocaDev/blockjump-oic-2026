// School holds its own key, end to end against the REAL stack (chain, Registry, Postgres). The school's browser
// is simulated with Node's WebCrypto: the key is made NON-EXTRACTABLE and only its public key goes to the server.
// Run: npm run test:int
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Pool } from "pg";
import type { Me, SignRequest } from "@/lib/api/types";
import { parseTarId, createChainClient, totalVersions } from "@/lib/chain/client";
import { PgTarIndex } from "@/lib/db/tar-index";
import { createRegistry } from "@/lib/registry/client";
import { getOrCreateKey, orgKeyField, signingKey } from "@/lib/keys";
import { readSchoolPublicKey } from "@/lib/keys/school";
import { buildCertTar, buildIssuerTar } from "./tar";
import { finishSigned, issueCert, issueCertOrSign, publicRecord, publishSchoolKey, updateCertOrSign, type Deps } from "./service";
import { orgKeyOf, signTar, toB64 } from "@/lib/tar/sig";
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

const EC = { name: "ECDSA", namedCurve: "P-256" } as const;
const body = { holderName: "Arben Krasniqë", holderDob: "1999-04-17", programme: "Electrician (Level 4)", grade: "9", issuedOn: "2026-12-12" };

(up ? describe : describe.skip)("a school holds its own signing key (real stack, browser simulated with WebCrypto)", () => {
  const run = randomBytes(4).toString("hex");
  const orgId = `org-sk-${run}`;
  const issuerId = `ISS-SK${run.toUpperCase()}`;
  const admin: Me = { id: `u-sk-admin-${run}`, email: `sk-admin-${run}@test.invalid`, role: "issuer_admin", orgId, orgName: "Key Test School" };
  const staff: Me = { ...admin, id: `u-sk-staff-${run}`, email: `sk-staff-${run}@test.invalid`, role: "issuer_staff" };
  const outsider: Me = { ...admin, id: "u-a-admin", orgId: "org-a" };
  let d: Deps;
  let issuerTar = "";
  let device: CryptoKeyPair;
  let devicePub = "";
  let pilotCode = "";
  let schoolCode = "";

  const check = async (code: string) =>
    verifyCertificate(code, { fetchRecord: async () => publicRecord(d, code, { audit: false }), chainFor: async () => rpcReader(RPC_URL) });
  const counts = async () => (await pool.query(
    "SELECT (SELECT count(*)::int FROM certificates WHERE org_id = $1) AS certs, (SELECT count(*)::int FROM tar_versions) AS tars", [orgId])).rows[0];

  beforeAll(async () => {
    const registry = createRegistry({ registryUrl: REGISTRY_URL, rpcUrl: RPC_URL, index: new PgTarIndex(pool) });
    const issuerProfile = (await registry.post({ "@context": "urn:ura:profile", type: "ura-issuer-profile", note: "school key test" })).tarId;
    const certProfile = (await registry.post({ "@context": "urn:ura:profile", type: "ura-certificate-profile", note: "school key test" })).tarId;
    d = { pool, registry, certProfileTar: certProfile, issuerProfileTar: issuerProfile, verifyBase: "http://localhost:3000", rpcUrl: RPC_URL };
    await pool.query("INSERT INTO orgs (id, kind, name, issuer_id, nui) VALUES ($1, 'issuer', 'Key Test School', $2, '810000099')", [orgId, issuerId]);
    for (const u of [admin, staff])
      await pool.query("INSERT INTO users (id, org_id, email, pass_hash, role) VALUES ($1, $2, $3, 'x', $4)", [u.id, orgId, u.email, u.role]);
    // a pilot school: platform-held key v1 published in ISSUER v1
    const w = await registry.post(buildIssuerTar({
      profileTar: issuerProfile, issuerId, name: "Key Test School", accreditationRef: "", nui: "810000099", status: "verified",
      effectiveFrom: "2024-09-01", issuedAt: "2026-12-12T00:00:00Z", orgKey: orgKeyField(await getOrCreateKey(pool, orgId), "2026-12-12T00:00:00Z"),
    }));
    issuerTar = w.tarId;
    await pool.query("UPDATE orgs SET issuer_tar_id = $2 WHERE id = $1", [orgId, issuerTar]);
  }, 120_000);

  it("while the platform holds the key, certificates are signed on the server and verify 'platform'", async () => {
    pilotCode = (await issueCert(d, staff, body)).code;
    const r = await check(pilotCode);
    expect(r.ok && r.result).toMatchObject({ verdict: "valid", signature: { state: "valid", keyVersion: 1, custody: "platform" } });
  }, 90_000);

  it("'Hold the key on this device': a non-extractable key; only the public key is accepted, stored and published", async () => {
    device = (await crypto.subtle.generateKey(EC, false, ["sign", "verify"])) as CryptoKeyPair;
    expect(device.privateKey.extractable).toBe(false);
    await expect(crypto.subtle.exportKey("pkcs8", device.privateKey)).rejects.toThrow();
    devicePub = toB64(await crypto.subtle.exportKey("spki", device.publicKey));

    const input = await readSchoolPublicKey({ publicKey: devicePub });
    if ("error" in input) throw new Error(input.message);
    const s = await publishSchoolKey(d, admin, input.publicKey);
    expect(s.signingKey).toEqual({ keyVersion: 2, custody: "school", publicKey: devicePub });
    await expect(publishSchoolKey(d, admin, devicePub)).rejects.toMatchObject({ status: 409, code: "key_in_use" });

    const { rows } = await pool.query("SELECT key_version, custody, private_enc FROM issuer_keys WHERE org_id = $1 ORDER BY key_version", [orgId]);
    expect(rows.map((r) => [r.key_version, r.custody, r.private_enc === null])).toEqual([[1, "platform", false], [2, "school", true]]);
    const latest = JSON.parse((await d.registry.index.versions(issuerTar)).filter((v) => v.readBackOk).at(-1)!.raw);
    expect(orgKeyOf(latest)).toMatchObject({ public_key: devicePub, keyVersion: 2, custody: "school" });
    expect(latest).toMatchObject({ status: "verified", keyVersion: 2 });
  }, 90_000);

  it("the database itself refuses a private key on a school-held row", async () => {
    await expect(pool.query("UPDATE issuer_keys SET private_enc = 'v1:AAAA' WHERE org_id = $1 AND key_version = 2", [orgId])).rejects.toMatchObject({ code: "23514" });
    await expect(pool.query("INSERT INTO issuer_keys (org_id, key_version, public_spki, private_enc, custody) VALUES ($1, 9, 'x', 'v1:AAAA', 'school')", [orgId])).rejects.toMatchObject({ code: "23514" });
  });

  it("a forged signature (the platform signing with its own key) is rejected BEFORE anything is written", async () => {
    await expect(issueCert(d, staff, body)).rejects.toMatchObject({ status: 409, code: "school_key_required" });
    const before = await counts();
    const req = (await issueCertOrSign(d, staff, body)) as SignRequest;
    expect(req).toMatchObject({ needsSignature: true, issuerId, keyVersion: 2, publicKey: devicePub });
    expect(req.payload).not.toHaveProperty("issuerSig");
    expect(await counts()).toEqual(before); // a draft writes nothing
    const platformKey = await signingKey(pool, orgId, 1);
    const forged = (await signTar(req.payload, platformKey, 2)).issuerSig;
    await expect(finishSigned(staff, req.draftId, forged)).rejects.toMatchObject({ status: 400, code: "bad_signature" });
    await expect(finishSigned(staff, req.draftId, forged)).rejects.toMatchObject({ status: 404 }); // single use
    expect(await counts()).toEqual(before);
  }, 90_000);

  it("the school's browser signs the exact payload: written, read back, and verifies valid with custody 'school'", async () => {
    const req = (await issueCertOrSign(d, staff, body)) as SignRequest;
    const sig = (await signTar(req.payload, device.privateKey, req.keyVersion)).issuerSig;
    await expect(finishSigned(outsider, req.draftId, sig)).rejects.toMatchObject({ status: 404 }); // another school's user
    const c = await finishSigned(staff, req.draftId, sig);
    schoolCode = c.code;
    expect(c).toMatchObject({ version: 1, status: "active", readBack: true });
    const r = await check(schoolCode);
    expect(r.ok && r.result).toMatchObject({ verdict: "valid", signature: { state: "valid", keyVersion: 2, custody: "school" } });
    // the pilot certificate still verifies against key v1
    const old = await check(pilotCode);
    expect(old.ok && old.result).toMatchObject({ verdict: "valid", signature: { state: "valid", keyVersion: 1, custody: "platform" } });
  }, 90_000);

  it("a correction is signed the same way; a stale draft (the cert changed meanwhile) is refused", async () => {
    const stale = (await updateCertOrSign(d, admin, schoolCode, { action: "correct", reason: "grade corrected", grade: "10" })) as SignRequest;
    const req = (await updateCertOrSign(d, admin, schoolCode, { action: "correct", reason: "grade corrected", grade: "10" })) as SignRequest;
    expect(req.payload).toMatchObject({ supersedes: 1, keyVersion: 2 });
    const c = await finishSigned(admin, req.draftId, (await signTar(req.payload, device.privateKey, 2)).issuerSig);
    expect(c).toMatchObject({ version: 2, status: "active" });
    await expect(finishSigned(admin, stale.draftId, (await signTar(stale.payload, device.privateKey, 2)).issuerSig))
      .rejects.toMatchObject({ status: 409, code: "changed_meanwhile" });
    expect(await totalVersions(createChainClient(RPC_URL), parseTarId(c.tarId).contract)).toBe(2);
    const r = await check(schoolCode);
    expect(r.ok && r.result).toMatchObject({ verdict: "changed", signature: { state: "valid", keyVersion: 2, custody: "school" } });
  }, 120_000);

  it("after the switch, a certificate the platform writes and signs with its old key verifies red", async () => {
    const fake = `URA-SK${run.slice(0, 2).toUpperCase()}-FAKE`;
    const tar = buildCertTar({
      profileTar: d.certProfileTar, code: fake, issuerId, issuerTar, programme: "Electrician (Level 4)", issuedOn: "2026-12-12",
      holderHash: "sha256:" + "0".repeat(64), pdfSha256: "0".repeat(64), status: "active", supersedes: 0, reason: "",
    });
    const w = await d.registry.post(await signTar(tar, await signingKey(pool, orgId, 1), 1));
    const versions = async (t: string) =>
      (await d.registry.index.versions(t)).filter((v) => v.readBackOk).map((v) => ({ n: v.n, raw: v.raw, blockNumber: v.blockNumber as number }));
    const rec = { code: fake, chainId: 31337, rpcUrl: RPC_URL, cert: { tarId: w.tarId, versions: await versions(w.tarId) }, issuer: { tarId: issuerTar, name: "Key Test School", versions: await versions(issuerTar) } };
    const r = await verifyCertificate(fake, { fetchRecord: async () => rec, chainFor: async () => rpcReader(RPC_URL) });
    expect(r.ok && r.result).toMatchObject({ verdict: "forged", signature: { state: "invalid", keyVersion: 2, custody: "school" } });
  }, 90_000);
});
