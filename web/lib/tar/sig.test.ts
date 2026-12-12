import { describe, expect, it } from "vitest";
import { buildCertTar, buildIssuerTar, canonical } from "./index";
import { generateKeyPair, importPrivateKey, keyFingerprint, orgKeyOf, signedText, signTar, verifyTarSig, type OrgKey } from "./sig";

const cert = buildCertTar({
  profileTar: "urn:tar:eip155.31337:0xC1", code: "URA-ABCD-EFGH", issuerId: "ISS-A", issuerTar: "urn:tar:eip155.31337:0xA1",
  programme: "Nursing Assistant (Level 4)", issuedOn: "2026-12-12", holderHash: "sha256:" + "a".repeat(64), pdfSha256: "b".repeat(64),
  status: "active", supersedes: 0, reason: "",
});

describe("school signatures (ES256 over the canonical CERT payload)", () => {
  it("round trip: a signed payload verifies with the school's public key", async () => {
    const kp = await generateKeyPair();
    const signed = await signTar(cert, await importPrivateKey(kp.privatePkcs8), 1);
    expect(signed.keyVersion).toBe(1);
    expect(typeof signed.issuerSig).toBe("string");
    expect(await verifyTarSig(signed, kp.publicSpki)).toBe(true);
    // the signature survives the trip through the exact bytes the Registry stores
    expect(await verifyTarSig(JSON.parse(canonical(signed)), kp.publicSpki)).toBe(true);
    expect(signedText(signed)).not.toContain("issuerSig");
  });

  it("a tampered payload is invalid", async () => {
    const kp = await generateKeyPair();
    const signed = await signTar(cert, await importPrivateKey(kp.privatePkcs8), 1);
    expect(await verifyTarSig({ ...signed, programme: "Brain Surgeon (Level 8)" }, kp.publicSpki)).toBe(false);
    expect(await verifyTarSig({ ...signed, keyVersion: 2 }, kp.publicSpki)).toBe(false);
    expect(await verifyTarSig({ ...signed, issuerSig: "not base64 !" }, kp.publicSpki)).toBe(false);
    expect(await verifyTarSig(cert, kp.publicSpki)).toBe(false); // unsigned
  });

  it("another school's key is invalid", async () => {
    const a = await generateKeyPair();
    const b = await generateKeyPair();
    const signedByB = await signTar(cert, await importPrivateKey(b.privatePkcs8), 1);
    expect(await verifyTarSig(signedByB, a.publicSpki)).toBe(false);
    expect(await verifyTarSig(signedByB, "garbage")).toBe(false);
  });

  it("re-signing a new version replaces the old signature", async () => {
    const kp = await generateKeyPair();
    const key = await importPrivateKey(kp.privatePkcs8);
    const v1 = await signTar(cert, key, 1);
    const v2 = await signTar({ ...v1, status: "revoked", supersedes: 1, reason: "issued in error" }, key, 1);
    expect(v2.issuerSig).not.toBe(v1.issuerSig);
    expect(await verifyTarSig(v2, kp.publicSpki)).toBe(true);
  });

  it("the ISSUER TAR publishes only the public key; the legacy placeholder is no key", async () => {
    const kp = await generateKeyPair();
    const orgKey: OrgKey = { alg: "ES256", public_key: kp.publicSpki, keyVersion: 2, keyCreatedAt: "2026-12-12T10:00:00Z", issued: "2026-12-12T00:00:00Z" };
    const base = { profileTar: "urn:tar:x", issuerId: "ISS-A", name: "Demo College A", accreditationRef: "R", status: "accredited" as const, effectiveFrom: "2024-09-01", issuedAt: "2026-12-12T00:00:00Z" };
    const issuer = buildIssuerTar({ ...base, orgKey });
    expect(issuer.keyVersion).toBe(2);
    expect(orgKeyOf(issuer)).toEqual(orgKey);
    const text = canonical(issuer);
    expect(text).toContain(kp.publicSpki);
    expect(text).not.toContain(kp.privatePkcs8);
    expect(orgKeyOf(buildIssuerTar(base))).toBeNull();
    expect(await keyFingerprint(kp.publicSpki)).toMatch(/^[0-9a-f]{4}( [0-9a-f]{4}){3}$/);
  });
});

describe("non-ASCII programmes and reasons (Albanian, German)", () => {
  it("sign and verify round trip with ë ç ü ß, also through the exact Registry bytes", async () => {
    const { canonicalJson } = await import("./canonical");
    const kp = await generateKeyPair();
    const key = await importPrivateKey(kp.privatePkcs8);
    const tar = { ...cert, programme: "Ndihmës Infermier për Fëmijë (Niveli 4)", reason: "Prüfung bestanden, Straße geändert, çka" };
    const signed = await signTar(tar, key, 1);
    expect(await verifyTarSig(signed, kp.publicSpki)).toBe(true);
    const stored = canonicalJson(signed); // what the Registry hashes and the verify page reads back
    expect(stored).toMatch(/^[\x20-\x7e]*$/);
    expect(stored).toContain("Ndihm\\u00ebs");
    expect(await verifyTarSig(JSON.parse(stored), kp.publicSpki)).toBe(true);
    expect(await verifyTarSig({ ...JSON.parse(stored), programme: "Ndihmes Infermier per Femije (Niveli 4)" }, kp.publicSpki)).toBe(false);
  });
});
