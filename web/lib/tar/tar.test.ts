import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { buildCertTar, buildIssuerTar, canonical, holderHash, norm, tarText } from "./index";
import * as arianit from "@/lib/certs/tar";
import { canonicalJson } from "@/lib/registry/canonical";

const SALT = "00112233445566778899aabbccddeeff";

describe("canonical", () => {
  it("gives the same string whatever the key order (recursively)", () => {
    const a = { b: 1, a: { y: [1, { d: "x", c: true }], x: null }, c: "s" };
    const b = { c: "s", a: { x: null, y: [1, { c: true, d: "x" }] }, b: 1 };
    expect(canonical(a)).toBe(canonical(b));
    expect(canonical(a)).toBe('{"a":{"x":null,"y":[1,{"c":true,"d":"x"}]},"b":1,"c":"s"}');
  });
  it("has no whitespace and drops undefined keys", () => {
    expect(canonical({ a: "x y", b: undefined })).toBe('{"a":"x y"}');
  });
  it("throws on a non-ASCII value, and says where", () => {
    expect(() => canonical({ name: "Arta Këllezi" })).toThrow(/\$\.name: non-ASCII character U\+00EB/);
    expect(() => canonical({ a: [{ b: "ok" }, "ç"] })).toThrow(/\$\.a\[1\]/);
    expect(() => canonical({ "kë": 1 })).toThrow(/non-ASCII/);
    expect(() => canonical({ a: "tab\there" })).toThrow(/non-ASCII|U\+0009/);
  });
  it("throws on floats, NaN and non-JSON values", () => {
    expect(() => canonical({ grade: 9.5 })).toThrow(/integers only/);
    expect(() => canonical({ n: NaN })).toThrow(/integers only/);
    expect(() => canonical({ f: () => 1 })).toThrow(/cannot put/);
  });
  it("agrees byte for byte with the Registry client's canonicalJson on ASCII input", () => {
    const tar = buildCertTar({
      profileTar: "urn:tar:eip155.31337:0xP2", code: "URA-7K2M-9QXD", issuerId: "ISS-A", issuerTar: "urn:tar:eip155.31337:0xI1",
      programme: "Nursing Assistant (Level 4)", issuedOn: "2026-12-12", holderHash: "sha256:9f1c", pdfSha256: "3b7a",
      status: "active", supersedes: 0, reason: "",
    });
    expect(canonical(tar)).toBe(canonicalJson(tar));
  });
});

describe("norm", () => {
  it("strips accents, lowercases and collapses spaces", () => {
    expect(norm("  Arta   KËLLEZI ")).toBe("arta kellezi");
    expect(norm("Çlirim Gërguri")).toBe("clirim gerguri");
    expect(norm("Arta\tK.")).toBe("arta k.");
  });
});

describe("holderHash", () => {
  it("is SHA-256(salt|norm(name)|dob) with a sha256: prefix", () => {
    const want = "sha256:" + createHash("sha256").update(`${SALT}|arta kellezi|2000-01-02`).digest("hex");
    expect(holderHash(SALT, "Arta Këllezi", "2000-01-02")).toBe(want);
    expect(holderHash(SALT, " arta  KELLEZI", "2000-01-02")).toBe(want);
  });
  it("matches the builder A7 uses today (lib/certs/tar.ts)", () => {
    expect(holderHash(SALT, "Dren Gashi", "1998-01-25")).toBe(arianit.holderHash(SALT, "Dren Gashi", "1998-01-25"));
  });
  it("rejects a bad salt or date", () => {
    expect(() => holderHash("abc", "x", "2000-01-02")).toThrow(/salt/);
    expect(() => holderHash(SALT, "x", "2.1.2000")).toThrow(/dob/);
  });
});

describe("§3 examples", () => {
  it("ISSUER v1 and v2", () => {
    const base = {
      profileTar: "urn:tar:eip155.31337:0xP1", issuerId: "ISS-B", name: "Demo College B", accreditationRef: "DEMO-ACC-2024-17",
      issuedAt: "2026-12-12T00:00:00Z",
    };
    const v1 = buildIssuerTar({ ...base, status: "accredited", effectiveFrom: "2024-09-01" });
    expect(v1).toEqual({
      "@context": "urn:tar:eip155.31337:0xP1", type: "UraIssuer", issuerId: "ISS-B", name: "Demo College B",
      accreditationRef: "DEMO-ACC-2024-17", status: "accredited", effectiveFrom: "2024-09-01",
      organization_key: { public_key: "not-used-in-poc", issued: "2026-12-12T00:00:00Z" }, keyVersion: 1,
    });
    expect(tarText(v1)).toBe(
      '{"@context":"urn:tar:eip155.31337:0xP1","accreditationRef":"DEMO-ACC-2024-17","effectiveFrom":"2024-09-01","issuerId":"ISS-B","keyVersion":1,"name":"Demo College B","organization_key":{"issued":"2026-12-12T00:00:00Z","public_key":"not-used-in-poc"},"status":"accredited","type":"UraIssuer"}',
    );
    const v2 = buildIssuerTar({ ...base, status: "suspended", effectiveFrom: "2026-12-12", reason: "accreditation lapsed" });
    expect(v2).toEqual({ ...v1, status: "suspended", effectiveFrom: "2026-12-12", reason: "accreditation lapsed" });
    // same as A7's builder today
    expect(tarText(v2)).toBe(canonicalJson(arianit.buildIssuerTar({ ...base, status: "suspended", effectiveFrom: "2026-12-12", reason: "accreditation lapsed" })));
  });

  it("CERT v1 and v2 (revoked)", () => {
    const base = {
      profileTar: "urn:tar:eip155.31337:0xP2", code: "URA-7K2M-9QXD", issuerId: "ISS-A", issuerTar: "urn:tar:eip155.31337:0xI1",
      programme: "Nursing Assistant (Level 4)", issuedOn: "2026-12-12", holderHash: "sha256:9f1c", pdfSha256: "3b7a",
    };
    const v1 = buildCertTar({ ...base, status: "active", supersedes: 0, reason: "" });
    expect(v1).toEqual({
      "@context": "urn:tar:eip155.31337:0xP2", type: "UraCertificate", code: "URA-7K2M-9QXD", issuerId: "ISS-A",
      issuerTar: "urn:tar:eip155.31337:0xI1", programme: "Nursing Assistant (Level 4)", issuedOn: "2026-12-12",
      holderHash: "sha256:9f1c", pdfSha256: "3b7a", status: "active", supersedes: 0, reason: "",
    });
    const v2 = buildCertTar({ ...base, status: "revoked", supersedes: 1, reason: "issued in error" });
    expect(v2).toEqual({ ...v1, status: "revoked", supersedes: 1, reason: "issued in error" });
    expect(tarText(v2)).toBe(canonicalJson(arianit.buildCertTar({ ...base, status: "revoked", supersedes: 1, reason: "issued in error" })));
  });

  it("refuses a non-ASCII programme when turned into TAR text", () => {
    const t = buildCertTar({
      profileTar: "p", code: "URA-AAAA-BBBB", issuerId: "ISS-A", issuerTar: "i", programme: "Infermieri ndihmës",
      issuedOn: "2026-12-12", holderHash: "h", pdfSha256: "x", status: "active", supersedes: 0, reason: "",
    });
    expect(() => tarText(t)).toThrow(/\$\.programme: non-ASCII/);
  });
});
