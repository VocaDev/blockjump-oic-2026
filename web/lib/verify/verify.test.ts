// T2 (Tringa): the verdict engine on the A2 go/no-go fixture + hand-made cases.
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import type { PublicRecord } from "@/lib/api/types";
import { checkSignatures, verifyCertificate } from "./verify";
import { mockChainFromRecord } from "./chain";
import { MOCK_CODES, mockOutcome } from "./mock";
import type { ChainReader, VerifyResponse, VerifySuccess } from "./types";
import { generateKeyPair, importPrivateKey, signTar, toB64 } from "@/lib/tar/sig";

const sha = (s: string | Uint8Array) => createHash("sha256").update(s).digest("hex");
const OWNER = "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266";

// ---- a fake chain: the truth the record is checked against ----
type ChainVersion = { raw: string; blockNumber: number; blockTime: number; checksum?: string };
class FakeChain implements ChainReader {
  label = "fake";
  viaProxy = false;
  mock = false;
  down = false;
  id = 31337;
  contracts = new Map<string, { owner: string; versions: ChainVersion[] }>();
  private guard() {
    if (this.down) throw new TypeError("fetch failed");
  }
  add(contract: string, versions: ChainVersion[], owner = OWNER) {
    this.contracts.set(contract.toLowerCase(), { owner, versions });
  }
  private c(contract: string) {
    const c = this.contracts.get(contract.toLowerCase());
    if (!c) throw new Error("execution reverted: no contract");
    return c;
  }
  async chainId() { this.guard(); return this.id; }
  async totalVersions(contract: string) { this.guard(); return this.c(contract).versions.length; }
  async getChecksum(contract: string, i: number) {
    this.guard();
    const v = this.c(contract).versions[i];
    if (!v) throw new Error("execution reverted");
    return "0x" + (v.checksum ?? sha(v.raw));
  }
  async owner(contract: string) { this.guard(); return this.c(contract).owner; }
  async updatedAt(contract: string, i: number, bn: number) {
    this.guard();
    const v = this.c(contract).versions[i];
    return v && v.blockNumber === bn ? { blockTime: v.blockTime } : null;
  }
}

const addr = (n: number) => "0x" + n.toString(16).padStart(40, "0");
const tarId = (a: string) => `urn:tar:eip155.31337:${a}`;
const CERT = addr(0xc0);
const ISSUER = addr(0xb1);
const PDF_V1 = new TextEncoder().encode("%PDF-1.7 certificate v1");
const PDF_V2 = new TextEncoder().encode("%PDF-1.7 certificate v2, grade corrected");
const t = (block: number) => 1797000000 + block * 12;

const issuerRaw = (status: string, extra = "") =>
  `{"@context":"urn:tar:eip155.31337:0xP1","accreditationRef":"DEMO-ACC-2024-17","effectiveFrom":"2024-09-01","issuerId":"ISS-B","keyVersion":1,"name":"Demo College B","organization_key":{"issued":"2026-12-12T00:00:00Z","public_key":"not-used-in-poc"},${extra}"status":"${status}","type":"UraIssuer"}`;
const certRaw = (o: { code?: string; status?: string; pdf?: Uint8Array; supersedes?: number; reason?: string; issuerTar?: string; expiresOn?: string } = {}) =>
  JSON.stringify({
    "@context": "urn:tar:eip155.31337:0xP2",
    code: o.code ?? "URA-7K2M-9QXD",
    holderHash: "sha256:9f1c",
    issuedOn: "2026-12-12",
    expiresOn: o.expiresOn,
    issuerId: "ISS-B",
    issuerTar: o.issuerTar ?? tarId(ISSUER),
    pdfSha256: sha(o.pdf ?? PDF_V1),
    programme: "Nursing Assistant (Level 4)",
    reason: o.reason ?? "",
    status: o.status ?? "active",
    supersedes: o.supersedes ?? 0,
    type: "UraCertificate",
  });

/** chain truth + the honest record the server would send for it */
function world(certVersions: { raw: string; block: number }[], issuerVersions: { raw: string; block: number }[]) {
  const chain = new FakeChain();
  const cv = certVersions.map((v) => ({ raw: v.raw, blockNumber: v.block, blockTime: t(v.block) }));
  const iv = issuerVersions.map((v) => ({ raw: v.raw, blockNumber: v.block, blockTime: t(v.block) }));
  chain.add(CERT, cv);
  chain.add(ISSUER, iv);
  const record: PublicRecord = {
    code: "URA-7K2M-9QXD",
    chainId: 31337,
    rpcUrl: "http://localhost:8545",
    explorerBase: "https://explorer.example",
    cert: { tarId: tarId(CERT), versions: cv.map((v, i) => ({ n: i + 1, raw: v.raw, blockNumber: v.blockNumber })) },
    issuer: { tarId: tarId(ISSUER), name: "Demo College B", versions: iv.map((v, i) => ({ n: i + 1, raw: v.raw, blockNumber: v.blockNumber })) },
  };
  return { chain, record };
}

const run = (record: PublicRecord | null, chain: ChainReader, pdf?: Uint8Array, code = "URA-7K2M-9QXD") =>
  verifyCertificate(code, { fetchRecord: async () => (record ? structuredClone(record) : null), chainFor: async () => chain, pdf });

function ok(r: VerifyResponse): VerifySuccess["result"] {
  if (!r.ok) throw new Error(`expected a verdict, got ${r.error}: ${r.message}`);
  return r.result;
}

const accredited = { raw: issuerRaw("accredited"), block: 10 };
const suspended = { raw: issuerRaw("suspended", '"reason":"accreditation lapsed",'), block: 30 };

describe("decideVerdict via verifyCertificate", () => {
  it("uses the full last UTC day and only trusts an authenticated expiry", async () => {
    const { chain, record } = world([{ raw: certRaw({ expiresOn: "2028-02-29" }), block: 20 }], [accredited]);
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(new Date("2028-02-29T23:59:59.999Z"));
      expect(ok(await run(record, chain))).toMatchObject({ verdict: "valid", expiresOn: "2028-02-29" });
      vi.setSystemTime(new Date("2028-03-01T00:00:00Z"));
      expect(ok(await run(record, chain, PDF_V1))).toMatchObject({ verdict: "expired", pdf: "match_latest" });
      const fileOnly = ok(await run(record, chain, PDF_V2));
      expect(fileOnly.verdict).toBe("forged");
      expect(fileOnly.expiresOn).toBe("2028-02-29"); // record intact: expiry still shown
      record.cert.versions[0].raw = certRaw({ expiresOn: "2030-03-01" });
      const altered = ok(await run(record, chain));
      expect(altered.verdict).toBe("forged");
      expect(altered.expiresOn).toBeUndefined();
      const revoked = world([{ raw: certRaw({ expiresOn: "2028-02-29", status: "revoked" }), block: 20 }], [accredited]);
      expect(ok(await run(revoked.record, revoked.chain)).verdict).toBe("revoked");
    } finally {
      vi.useRealTimers();
    }
  });
  it("valid: a legacy accredited issuer has no NUI or accreditation badge", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("valid");
    expect(r.pdf).toBe("not_given");
    expect(r.issuerStatusOnDay).toBe("accredited");
    expect(r.issuerNui).toBeUndefined();
    expect(r.issuerAccreditation).toBeUndefined();
    expect(r.recordedAt).toBe(new Date(t(20) * 1000).toISOString());
    expect(r.versions).toEqual([{ n: 1, status: "active", recordedAt: new Date(t(20) * 1000).toISOString(), chainOk: true }]);
    expect(r.chain).toEqual({ chainId: 31337, certContract: CERT, explorerUrl: undefined, viaProxy: false });
    expect(r.reasons).toEqual(["checked: the record (QR or code)"]);
  });

  it("accepts a verified school without accreditation and reads its NUI from TAR bytes", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [
      { raw: issuerRaw("verified", '"nui":"810000003",'), block: 10 },
    ]);
    const r = ok(await run(record, chain));
    expect(r).toMatchObject({ verdict: "valid", issuerStatusOnDay: "verified", issuerNui: "810000003" });
    expect(r.issuerAccreditation).toBeUndefined();
    expect(r.notes.map((note) => note.key)).toEqual(["checked_record"]);
    record.issuer.versions[0].raw = issuerRaw("verified", '"nui":"810000099",');
    expect(ok(await run(record, chain))).toMatchObject({ verdict: "forged" });
    expect(ok(await run(record, chain)).issuerNui).toBeUndefined();
  });

  it.each(["pending", "withdrawn"])("shows red for a %s school at recording", async (status) => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [{ raw: issuerRaw(status), block: 10 }]);
    expect(ok(await run(record, chain)).verdict).toBe("not_accredited_on_day");
  });

  it("valid on the day, issuer suspended since: B1 stays green with the 'issuer today' line", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited, suspended]);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("valid");
    expect(r.issuerStatusOnDay).toBe("accredited");
    expect(r.issuerStatusToday).toBe("suspended");
    expect(r.issuerTodaySince).toBe(t(30));
    expect(r.notes.map((n) => n.key)).toEqual(["issuer_today", "checked_record"]);
  });

  it("not_accredited_on_day: B2 recorded after the suspension is red although its hash matches", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 35 }], [accredited, suspended]);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("not_accredited_on_day");
    expect(r.versions[0].chainOk).toBe(true);
    expect(r.reasons[0]).toMatch(/School was suspended when this was recorded/);
  });

  it("not_accredited_on_day when suspension and certificate share a block (order unknown: be strict)", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 30 }], [accredited, suspended]);
    expect(ok(await run(record, chain)).verdict).toBe("not_accredited_on_day");
  });

  it("not_accredited_on_day when the issuer had no record yet", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 5 }], [accredited]);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("not_accredited_on_day");
    expect(r.notes[0].key).toBe("no_issuer_on_day");
  });

  it("revoked: latest version says revoked; reason and time shown; v1 still readable", async () => {
    const { chain, record } = world(
      [{ raw: certRaw(), block: 20 }, { raw: certRaw({ status: "revoked", supersedes: 1, reason: "issued in error" }), block: 25 }],
      [accredited],
    );
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("revoked");
    expect(r.reasons[0]).toBe(`revoked on ${new Date(t(25) * 1000).toISOString()}: issued in error`);
    expect(r.versions.map((v) => v.status)).toEqual(["active", "revoked"]);
  });

  it("revoked wins over not_accredited_on_day", async () => {
    const { chain, record } = world(
      [{ raw: certRaw(), block: 35 }, { raw: certRaw({ status: "revoked", supersedes: 1, reason: "x" }), block: 36 }],
      [accredited, suspended],
    );
    expect(ok(await run(record, chain)).verdict).toBe("revoked");
  });

  it("changed: a correction (v2); the new PDF matches the latest, the old PDF matches an older version", async () => {
    const { chain, record } = world(
      [{ raw: certRaw(), block: 20 }, { raw: certRaw({ pdf: PDF_V2, supersedes: 1, reason: "grade corrected" }), block: 26 }],
      [accredited],
    );
    const plain = ok(await run(record, chain));
    expect(plain.verdict).toBe("changed");
    expect(plain.reasons[0]).toMatch(/^changed on .*: grade corrected; earlier version readable$/);
    const newPdf = ok(await run(record, chain, PDF_V2));
    expect(newPdf.pdf).toBe("match_latest");
    expect(newPdf.verdict).toBe("changed");
    const oldPdf = ok(await run(record, chain, PDF_V1));
    expect(oldPdf.pdf).toBe("match_older");
    expect(oldPdf.notes.map((n) => n.key)).toContain("pdf_older");
  });

  it("changed: a v1-only record whose PDF matches only... (no older version) stays valid with match_latest", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    const r = ok(await run(record, chain, PDF_V1));
    expect(r.verdict).toBe("valid");
    expect(r.pdf).toBe("match_latest");
    expect(r.notes.at(-1)?.key).toBe("checked_pdf");
  });

  it("forged: an edited PDF matches no version", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    const r = ok(await run(record, chain, new TextEncoder().encode("%PDF-1.7 certificate v1, grade 10")));
    expect(r.verdict).toBe("forged");
    expect(r.pdf).toBe("no_match");
    expect(r.reasons[0]).toBe("file does not match the record");
  });

  it("forged: unknown code", async () => {
    const r = ok(await run(null, new FakeChain()));
    expect(r.verdict).toBe("forged");
    expect(r.reasons[0]).toMatch(/not registered/);
  });
});

describe("a lying server never gets a green", () => {
  it("edited bytes (grade changed in the record) → record does not match the chain", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    record.cert.versions[0].raw = record.cert.versions[0].raw.replace("Level 4", "Level 6");
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("forged");
    expect(r.versions[0].chainOk).toBe(false);
    expect(r.reasons[0]).toMatch(/record does not match the chain/);
  });

  it("a hidden revocation (server drops v2) → forged, not valid", async () => {
    const { chain, record } = world(
      [{ raw: certRaw(), block: 20 }, { raw: certRaw({ status: "revoked", supersedes: 1, reason: "x" }), block: 25 }],
      [accredited],
    );
    record.cert.versions.pop();
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("forged");
    expect(r.notes[0]).toEqual({ key: "record_incomplete", params: { chain: 2, record: 1 } });
  });

  it("a hidden suspension (server drops issuer v2) → forged", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 35 }], [accredited, suspended]);
    record.issuer.versions.pop();
    expect(ok(await run(record, chain)).verdict).toBe("forged");
  });

  it("a false block number (to move the record before a suspension) → forged", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 35 }], [accredited, suspended]);
    record.cert.versions[0].blockNumber = 20;
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("forged");
    expect(r.versions[0].chainOk).toBe(false);
  });

  it("an edited issuer version → forged", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 35 }], [accredited, suspended]);
    record.issuer.versions[1].raw = issuerRaw("accredited");
    expect(ok(await run(record, chain)).verdict).toBe("forged");
  });

  it("another certificate's genuine record served under this code → forged", async () => {
    const { chain, record } = world([{ raw: certRaw({ code: "URA-AAAA-BBBB" }), block: 20 }], [accredited]);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("forged");
    expect(r.notes[0]).toEqual({ key: "wrong_code", params: { other: "URA-AAAA-BBBB" } });
  });

  it("a certificate pointing at another issuer TAR than the record's → forged", async () => {
    const { chain, record } = world([{ raw: certRaw({ issuerTar: tarId(addr(0xdead)) }), block: 20 }], [accredited]);
    expect(ok(await run(record, chain)).notes[0].key).toBe("wrong_issuer");
  });

  it("a certificate written by another wallet than the issuer's → forged", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    chain.add(CERT, chain.contracts.get(CERT)!.versions, "0x000000000000000000000000000000000000beef");
    expect(ok(await run(record, chain)).notes[0].key).toBe("wrong_owner");
  });

  it("requires the deployment's signer even when both TARs have the same owner", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    for (const address of [CERT, ISSUER]) chain.contracts.get(address)!.owner = addr(123);
    expect(ok(await run(record, chain)).notes[0].key).toBe("wrong_owner");
  });

  it("versions out of order or duplicated → forged", async () => {
    const { chain, record } = world(
      [{ raw: certRaw(), block: 20 }, { raw: certRaw({ pdf: PDF_V2, supersedes: 1, reason: "c" }), block: 26 }],
      [accredited],
    );
    record.cert.versions[1] = { ...record.cert.versions[0] };
    expect(ok(await run(record, chain)).verdict).toBe("forged");
  });

  it("a record with a broken TAR id is treated as not registered", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    record.cert.tarId = "nonsense";
    expect(ok(await run(record, chain)).notes[0].key).toBe("not_registered");
  });
});

describe("errors are never green (review focus 5)", () => {
  it("RPC down → chain_unreachable, no verdict", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    chain.down = true;
    const r = await run(record, chain);
    expect(r.ok).toBe(false);
    expect(r.ok === false && r.error).toBe("chain_unreachable");
  });

  it("RPC dies halfway → chain_unreachable", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    const orig = chain.getChecksum.bind(chain);
    chain.getChecksum = async (c, i) => {
      chain.down = true;
      return orig(c, i);
    };
    const r = await run(record, chain);
    expect(r.ok === false && r.error).toBe("chain_unreachable");
  });

  it("no reader at all (no RPC configured) → chain_unreachable", async () => {
    const { record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    const r = await verifyCertificate("URA-7K2M-9QXD", {
      fetchRecord: async () => record,
      chainFor: async () => { throw new Error("No chain RPC configured"); },
    });
    expect(r.ok === false && r.error).toBe("chain_unreachable");
  });

  it("RPC on another chain → wrong_chain", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    chain.id = 127823;
    const r = await run(record, chain);
    expect(r.ok === false && r.error).toBe("wrong_chain");
  });

  it("the record API fails (500, not 404) → record_unavailable", async () => {
    const r = await verifyCertificate("URA-7K2M-9QXD", {
      fetchRecord: async () => { throw new Error("HTTP 500"); },
      chainFor: async () => new FakeChain(),
    });
    expect(r.ok === false && r.error).toBe("record_unavailable");
  });
});

describe("A2 go/no-go fixture (real chain checksums from 11 Dec)", () => {
  const fx = JSON.parse(readFileSync(new URL("../../../fixtures/gonogo/gonogo.json", import.meta.url), "utf8")) as {
    id: string; contract: string; chainId: number;
    versions: { n: number; raw: string; chainChecksum: string; blockNumber: number; blockTime: number }[];
  };

  it("every fixture raw hashes to the checksum the chain returned", async () => {
    for (const v of fx.versions) expect(sha(v.raw)).toBe(v.chainChecksum);
  });

  it("the go/no-go payloads match the chain but lack Diplomark certificate identity", async () => {
    const chain = new FakeChain();
    chain.add(fx.contract, fx.versions.map((v) => ({ raw: v.raw, blockNumber: v.blockNumber, blockTime: v.blockTime, checksum: v.chainChecksum })));
    const iss = addr(0xb2);
    chain.add(iss, [{ raw: issuerRaw("accredited"), blockNumber: 1, blockTime: fx.versions[0].blockTime - 60 }]);
    const record: PublicRecord = {
      code: "URA-7K2M-9QXD",
      chainId: fx.chainId,
      rpcUrl: "http://localhost:8545",
      cert: { tarId: fx.id, versions: fx.versions.map((v) => ({ n: v.n, raw: v.raw, blockNumber: v.blockNumber })) },
      issuer: { tarId: tarId(iss), name: "Demo College B", versions: [{ n: 1, raw: issuerRaw("accredited"), blockNumber: 1 }] },
    };
    const r = ok(await run(record, chain));
    expect(r.versions.map((v) => v.chainOk)).toEqual([true, true, true]);
    expect(r.verdict).toBe("forged");
    expect(r.versions.map((v) => v.recordedAt)).toEqual(fx.versions.map((v) => new Date(v.blockTime * 1000).toISOString()));
  });
});

describe("mock mode", () => {
  it("MOCK-* samples give all 5 verdicts", () => {
    expect(MOCK_CODES.map((c) => mockOutcome(c)!.verdict)).toEqual(["valid", "changed", "revoked", "forged", "not_accredited_on_day"]);
    expect(mockOutcome("URA-7K2M-9QXD")).toBeNull();
    expect(mockOutcome("MOCK-VALID")!.reasons).toContain(`issuer today: suspended since 2026-12-01T09:10:00.000Z`);
  });

  it("the demo chain agrees with the record, and is labelled as mock", async () => {
    const { record } = world([{ raw: certRaw(), block: 20 }], [accredited]);
    const chain = mockChainFromRecord(record);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("valid");
    expect(r.advanced.mockChain).toBe(true);
  });

  it("the API mock records (lib/api/mock/public-records.json) all get a verdict on the demo chain", async () => {
    const recs = JSON.parse(readFileSync(new URL("../api/mock/public-records.json", import.meta.url), "utf8")) as Record<string, PublicRecord>;
    const got: Record<string, string> = {};
    for (const [code, rec] of Object.entries(recs)) got[code] = ok(await run(rec, mockChainFromRecord(rec), undefined, code)).verdict;
    expect(Object.values(got)).not.toContain(undefined);
    expect(new Set(Object.values(got)).size).toBeGreaterThanOrEqual(3);
  });
});

// ---- school signatures: the fifth fact ----

describe("signed by the school (ES256 key published in the ISSUER TAR)", async () => {
  const schoolB = await generateKeyPair();
  const schoolA = await generateKeyPair();
  const keyedIssuer = (spki: string, keyVersion: number, status = "accredited", custody?: "school") =>
    JSON.stringify({
      "@context": "urn:tar:eip155.31337:0xP1", accreditationRef: "DEMO-ACC-2024-17", effectiveFrom: "2024-09-01", issuerId: "ISS-B", keyVersion,
      name: "Demo College B", organization_key: { alg: "ES256", issued: "2026-12-12T00:00:00Z", keyCreatedAt: "2026-12-12T09:00:00Z", keyVersion, public_key: spki, ...(custody ? { custody } : {}) },
      status, type: "UraIssuer",
    });
  const sign = async (raw: string, pkcs8: string, keyVersion = 1) =>
    JSON.stringify(await signTar(JSON.parse(raw), await importPrivateKey(pkcs8), keyVersion));
  const issuerV1 = { raw: keyedIssuer(schoolB.publicSpki, 1), block: 10 };

  it("a freshly signed certificate: valid, with key version, fingerprint and the ISSUER version that published it", async () => {
    const { chain, record } = world([{ raw: await sign(certRaw(), schoolB.privatePkcs8), block: 20 }], [accredited, issuerV1]);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("valid");
    expect(r.signature).toMatchObject({ state: "valid", keyVersion: 1, issuerVersion: 2 });
    expect(r.signature?.fingerprint).toMatch(/^[0-9a-f]{4}( [0-9a-f]{4}){3}$/);
  });

  it("signed with ANOTHER school's key → forged: signature does not match the school's key", async () => {
    const { chain, record } = world([{ raw: await sign(certRaw(), schoolA.privatePkcs8), block: 20 }], [issuerV1]);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("forged");
    expect(r.signature?.state).toBe("invalid");
    expect(r.reasons[0]).toMatch(/signature does not match the school's key/);
  });

  it("a payload changed after signing (and written to the chain like that) → forged", async () => {
    const signed = JSON.parse(await sign(certRaw(), schoolB.privatePkcs8));
    const { chain, record } = world([{ raw: JSON.stringify({ ...signed, programme: "Brain Surgeon (Level 8)" }), block: 20 }], [issuerV1]);
    expect(ok(await run(record, chain))).toMatchObject({ verdict: "forged", signature: { state: "invalid" } });
  });

  it("no signature although the school had a key in force → forged (sig_missing)", async () => {
    const { chain, record } = world([{ raw: certRaw(), block: 20 }], [issuerV1]);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("forged");
    expect(r.reasons[0]).toMatch(/not signed by the school/);
  });

  it("key rotation: v1 signed with key 1 stays valid after the ISSUER publishes key 2; v2 signed with key 2", async () => {
    const keyB2 = await generateKeyPair();
    const issuerV2 = { raw: keyedIssuer(keyB2.publicSpki, 2), block: 30 };
    const v1 = await sign(certRaw(), schoolB.privatePkcs8, 1);
    let { chain, record } = world([{ raw: v1, block: 20 }], [issuerV1, issuerV2]);
    expect(ok(await run(record, chain))).toMatchObject({ verdict: "valid", signature: { state: "valid", keyVersion: 1, issuerVersion: 1 } });
    const v2 = await sign(certRaw({ status: "revoked", supersedes: 1, reason: "issued in error" }), keyB2.privatePkcs8, 2);
    ({ chain, record } = world([{ raw: v1, block: 20 }, { raw: v2, block: 40 }], [issuerV1, issuerV2]));
    expect(ok(await run(record, chain))).toMatchObject({ verdict: "revoked", signature: { state: "valid", keyVersion: 2, issuerVersion: 2, keyChanged: true } });
    // an old key used after the rotation does not count
    const late = await sign(certRaw(), schoolB.privatePkcs8, 1);
    ({ chain, record } = world([{ raw: late, block: 40 }], [issuerV1, issuerV2]));
    expect(ok(await run(record, chain))).toMatchObject({ verdict: "forged", signature: { state: "invalid" } });
  });

  it("legacy record (no key published, no signature) → 'not signed', verdict unchanged", async () => {
    // recorded at block 5, before the school published its key at block 10
    const legacy = world([{ raw: certRaw(), block: 5 }], [{ raw: issuerRaw("accredited"), block: 4 }, { raw: keyedIssuer(schoolB.publicSpki, 1), block: 10 }]);
    expect(ok(await run(legacy.record, legacy.chain))).toMatchObject({ verdict: "valid", signature: { state: "unsigned" } });
    const plain = world([{ raw: certRaw(), block: 20 }], [accredited]);
    expect(ok(await run(plain.record, plain.chain))).toMatchObject({ verdict: "valid", signature: { state: "unsigned" } });
  });

  it("a signature where the school had no key yet → forged", async () => {
    const { chain, record } = world([{ raw: await sign(certRaw(), schoolB.privatePkcs8), block: 20 }], [accredited]);
    expect(ok(await run(record, chain)).verdict).toBe("forged");
  });

  it("downgrade: placeholder ISSUER version, then an unsigned v3 that un-revokes a signed revoked cert → forged", async () => {
    const v1 = await sign(certRaw(), schoolB.privatePkcs8);
    const v2 = await sign(certRaw({ status: "revoked", supersedes: 1, reason: "issued in error" }), schoolB.privatePkcs8);
    const v3 = certRaw({ status: "active", supersedes: 2, reason: "reinstated" });
    const placeholder = { raw: issuerRaw("accredited"), block: 40 };
    const { chain, record } = world([{ raw: v1, block: 20 }, { raw: v2, block: 30 }, { raw: v3, block: 50 }], [issuerV1, placeholder]);
    const r = ok(await run(record, chain));
    expect(r.verdict).toBe("forged");
    expect(r.notes[0]).toMatchObject({ key: "sig_missing", params: { n: 3 } });
    expect(r.signature?.state).toBe("invalid");
  });

  it("a fresh cert recorded after a placeholder ISSUER version is still 'missing' once the school ever had a key", async () => {
    const placeholder = { raw: issuerRaw("accredited"), block: 40 };
    const { chain, record } = world([{ raw: certRaw(), block: 50 }], [issuerV1, placeholder]);
    expect(ok(await run(record, chain))).toMatchObject({ verdict: "forged", signature: { state: "invalid" } });
  });

  it("switch to a school-held key: older platform-signed certs stay valid; the platform key cannot sign after the switch", async () => {
    // ISSUER v1 (block 10): platform-held key 1 · ISSUER v2 (block 30): school-held key 2, made in the school's browser
    const device = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"])) as CryptoKeyPair;
    const deviceSpki = toB64(await crypto.subtle.exportKey("spki", device.publicKey));
    const issuerV2 = { raw: keyedIssuer(deviceSpki, 2, "accredited", "school"), block: 30 };
    const issuers = [issuerV1, issuerV2];
    const at = async (raw: string, block: number) => { const w = world([{ raw, block }], issuers); return ok(await run(w.record, w.chain)); };

    const before = await at(await sign(certRaw(), schoolB.privatePkcs8, 1), 20);
    expect(before).toMatchObject({ verdict: "valid", signature: { state: "valid", keyVersion: 1, custody: "platform" } });

    const bySchool = JSON.stringify(await signTar(JSON.parse(certRaw()), device.privateKey, 2));
    expect(await at(bySchool, 40)).toMatchObject({ verdict: "valid", signature: { state: "valid", keyVersion: 2, custody: "school" } });

    // after the switch, the platform's old key is refused whether the cert claims key 1 (older) or key 2
    expect(await at(await sign(certRaw(), schoolB.privatePkcs8, 1), 40)).toMatchObject({ verdict: "forged", signature: { state: "invalid", keyVersion: 2, custody: "school" } });
    expect(await at(await sign(certRaw(), schoolB.privatePkcs8, 2), 40)).toMatchObject({ verdict: "forged", signature: { state: "invalid" } });
    // and an unsigned one is a downgrade, not a legacy record
    expect((await at(certRaw(), 40)).notes[0]).toMatchObject({ key: "sig_missing" });
    // a school-signed cert backdated before the switch is checked against the key in force then: refused
    expect(await at(bySchool, 20)).toMatchObject({ verdict: "forged", signature: { state: "invalid" } });
  });

  it("an earlier signed version makes a later unsigned one 'missing', even with no key in force", async () => {
    const facts = (raw: string, n: number, blockNumber: number) => ({ n, raw, blockNumber, sha256: "", chainChecksum: null, chainOk: true, blockTime: 0, data: JSON.parse(raw) });
    const cert = { tarId: "c", contract: "c", owner: "o", total: 2, versions: [facts(await sign(certRaw(), schoolB.privatePkcs8), 1, 20), facts(certRaw({ supersedes: 1 }), 2, 30)] };
    const issuer = { tarId: "i", contract: "i", owner: "o", total: 1, versions: [facts(issuerRaw("accredited"), 1, 10)] };
    await checkSignatures(cert, issuer);
    expect(cert.versions.map((v) => (v as { sig?: { state: string } }).sig?.state)).toEqual(["invalid", "missing"]);
  });
});
