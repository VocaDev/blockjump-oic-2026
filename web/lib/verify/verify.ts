// T2 (Tringa): verifyCertificate = fetch the (untrusted) record, re-hash every version, compare with the chain, decide.
// Nothing the server says is trusted: bytes are re-hashed here, checksums and block times come from the chain.
import { parseTarId } from "@/lib/chain/client";
import { safeMessage } from "@/lib/chain/safe-message";
import type { PublicRecord, VersionBytes } from "@/lib/api/types";
import { decideVerdict } from "./decide";
import { sha256Hex } from "./hash";
import { custodyOf, keyFingerprint, orgKeyOf, verifyTarSig } from "@/lib/tar/sig";
import type { ChainReader, Facts, RecordSource, TarFacts, VerifyResponse, VersionFacts } from "./types";

export class ChainUnreachable extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChainUnreachable";
  }
}

const strip0x = (h: string) => h.replace(/^0x/i, "").toLowerCase();

function parse(raw: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

async function tarFacts(chain: ChainReader, tarId: string, versions: VersionBytes[]): Promise<TarFacts> {
  const { contract } = parseTarId(tarId);
  const [total, owner] = await Promise.all([chain.totalVersions(contract), chain.owner(contract)]);
  const sorted = [...versions].sort((a, b) => a.n - b.n);
  const out: VersionFacts[] = [];
  for (const v of sorted) {
    const sha256 = await sha256Hex(v.raw);
    const inChain = Number.isInteger(v.n) && v.n >= 1 && v.n <= total;
    const chainChecksum = inChain ? strip0x(await chain.getChecksum(contract, v.n - 1)) : null;
    const event = inChain && Number.isInteger(v.blockNumber) && v.blockNumber >= 0 ? await chain.updatedAt(contract, v.n - 1, v.blockNumber, owner) : null;
    out.push({
      n: v.n,
      raw: v.raw,
      blockNumber: v.blockNumber,
      sha256,
      chainChecksum,
      chainOk: chainChecksum === sha256 && event !== null,
      blockTime: event?.blockTime ?? null,
      data: parse(v.raw),
    });
  }
  return { tarId, contract, owner, total, versions: out };
}

/**
 * The school's signature on every CERT version, checked against the key published in the ISSUER version
 * in force at that version's block (the same lookup as "accredited when recorded"). Key rotation therefore
 * never breaks older versions: they are checked with the key that was valid when they were recorded.
 */
export async function checkSignatures(cert: TarFacts, issuer: TarFacts): Promise<void> {
  let earlierSigned = false;
  for (const v of [...cert.versions].sort((a, b) => a.n - b.n)) {
    if (!v.data) continue;
    const upTo = issuer.versions.filter((x) => x.blockNumber <= v.blockNumber);
    const key = orgKeyOf(upTo.at(-1)?.data);
    const signed = v.data.issuerSig !== undefined;
    // "legacy" only if this certificate was never signed before AND the school had never published a key by then:
    // otherwise an unsigned version (e.g. after a placeholder ISSUER version) is a downgrade, not an old record
    const keyEver = upTo.some((x) => orgKeyOf(x.data) !== null);
    const mustSign = keyEver || earlierSigned;
    earlierSigned ||= signed;
    if (!key) {
      v.sig = { state: signed ? "invalid" : mustSign ? "missing" : "unsigned" };
      continue;
    }
    const base = {
      keyVersion: key.keyVersion,
      custody: custodyOf(key),
      fingerprint: await keyFingerprint(key.public_key).catch(() => undefined),
      publishedIn: issuer.versions.find((x) => orgKeyOf(x.data)?.public_key === key.public_key)?.n,
    };
    if (!signed) v.sig = { state: "missing", ...base };
    else {
      const good = v.data.keyVersion === key.keyVersion && (await verifyTarSig(v.data, key.public_key));
      v.sig = { state: good ? "valid" : "invalid", ...base };
    }
  }
}

/** Reads the chain for every version in the record and builds the Facts. Throws ChainUnreachable if the RPC fails. */
export async function gatherFacts(code: string, record: PublicRecord | null, chain: ChainReader, pdf?: Uint8Array, suppliedHash?: string): Promise<Facts> {
  const pdfSha256 = pdf ? await sha256Hex(pdf) : suppliedHash;
  if (!record) return { code, found: false, chainId: 0, viaProxy: chain.viaProxy, cert: null, issuer: null, pdfSha256 };
  try {
    const [cert, issuer] = await Promise.all([
      tarFacts(chain, record.cert.tarId, record.cert.versions),
      tarFacts(chain, record.issuer.tarId, record.issuer.versions),
    ]);
    await checkSignatures(cert, issuer);
    return {
      code,
      found: true,
      chainId: record.chainId,
      explorerBase: record.chainId === 127823 ? "https://shadownet.explorer.etherlink.com" : undefined,
      viaProxy: chain.viaProxy,
      cert,
      issuer: { ...issuer, name: record.issuer.name },
      pdfSha256,
    };
  } catch (e) {
    if (e instanceof ChainUnreachable) throw e;
    throw new ChainUnreachable(safeMessage(e));
  }
}

function validIds(r: PublicRecord): boolean {
  try {
    parseTarId(r.cert.tarId);
    parseTarId(r.issuer.tarId);
    return Array.isArray(r.cert.versions) && Array.isArray(r.issuer.versions);
  } catch {
    return false;
  }
}

export type VerifyOptions = {
  /** null = no record for this code (404). Throw for any other failure. */
  fetchRecord: (code: string) => Promise<PublicRecord | null>;
  /** the chain reader to use for this record (may depend on record.rpcUrl) */
  chainFor: (record: PublicRecord | null) => Promise<ChainReader>;
  pdf?: Uint8Array;
  /** SHA-256 calculated over the selected PDF by the employer's browser. */
  pdfSha256?: string;
  recordSource?: RecordSource;
};

/** The whole check. Never returns a green verdict when the chain cannot be read: it returns ok:false instead. */
export async function verifyCertificate(code: string, opts: VerifyOptions): Promise<VerifyResponse> {
  let record: PublicRecord | null;
  try {
    record = await opts.fetchRecord(code);
  } catch (e) {
    return { ok: false, error: "record_unavailable", message: safeMessage(e, "The record service did not answer"), code };
  }
  if (record && record.code !== code) record = null; // a record for another code is no record for this one
  if (record && !validIds(record)) record = null; // not even a TAR id: nothing on any chain to check against
  let chain: ChainReader;
  try {
    chain = await opts.chainFor(record);
    if (record) {
      const id = await chain.chainId();
      const certChain = parseTarId(record.cert.tarId).chainId;
      const issuerChain = parseTarId(record.issuer.tarId).chainId;
      if (id !== record.chainId || id !== certChain || id !== issuerChain)
        return {
          ok: false,
          error: "wrong_chain",
          message: `The chain answering (${id}) is not the chain of this record (${certChain})`,
          code,
        };
    }
    const facts = await gatherFacts(code, record, chain, opts.pdf, opts.pdfSha256);
    return { ok: true, result: decideVerdict(facts, { rpc: chain.label, mockChain: chain.mock, recordSource: opts.recordSource ?? "api" }) };
  } catch (e) {
    return { ok: false, error: "chain_unreachable", message: safeMessage(e), code };
  }
}
