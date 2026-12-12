// T2 (Tringa): types for the verdict engine. VerifyResult itself is the frozen §2.1 type.
import type { Accreditation, PublicRecord, Verdict, VerifyResult } from "@/lib/api/types";
import type { KeyCustody } from "@/lib/tar/sig";

export type { PublicRecord, Verdict, VerifyResult };

/** A line the UI translates (lib/i18n): key + values. `reasons` in VerifyResult is the English text of the same notes. */
export type Note = { key: NoteKey; params?: Record<string, string | number> };
export type NoteKey =
  | "not_registered"
  | "chain_empty"
  | "record_mismatch"
  | "record_incomplete"
  | "record_unreadable"
  | "wrong_code"
  | "wrong_issuer"
  | "wrong_owner"
  | "pdf_no_match"
  | "revoked"
  | "expired"
  | "not_accredited_on_day"
  | "no_issuer_on_day"
  | "changed"
  | "pdf_older"
  | "issuer_today"
  | "checked_record"
  | "checked_pdf"
  | "sig_invalid"
  | "sig_missing";

/** Read-only view of the chain. Every call may throw (RPC down): the engine then reports an error, never a verdict. */
export interface ChainReader {
  /** what the Advanced panel shows: the RPC URL, "via proxy", or "demo chain" */
  readonly label: string;
  readonly viaProxy: boolean;
  /** true only for the in-memory demo chain (mock mode); the UI shows a warning */
  readonly mock: boolean;
  chainId(): Promise<number>;
  totalVersions(contract: string): Promise<number>;
  /** bytes32 checksum of chain version `index` (0-based), as 0x-hex */
  getChecksum(contract: string, index: number): Promise<string>;
  owner(contract: string): Promise<string>;
  /** Looks for the `Updated(version=index)` event in exactly `blockNumber`. null = not there. */
  updatedAt(contract: string, index: number, blockNumber: number, owner: string): Promise<{ blockTime: number } | null>;
}

/** One TAR version after the chain checks. */
export type VersionFacts = {
  n: number;
  raw: string;
  blockNumber: number;
  /** SHA-256 hex of raw (no 0x) */
  sha256: string;
  /** what the chain holds for this version (no 0x, lowercase); null if the chain has no such version */
  chainChecksum: string | null;
  /** sha256 = chain checksum AND the Updated event is in the stated block */
  chainOk: boolean;
  /** unix seconds of the block, from the chain; null if the event was not found */
  blockTime: number | null;
  /** parsed raw; null if it is not a JSON object */
  data: Record<string, unknown> | null;
  /** CERT versions only: the school's signature, checked against the ISSUER version in force at this block */
  sig?: SigCheck;
};

/**
 * valid: signed with the key the school had published at this block · invalid: the signature (or its key version)
 * does not match that key · missing: no signature although the school had a published key · unsigned: no signature
 * and no key published yet (records from before school keys).
 */
export type SigCheck = {
  state: "valid" | "invalid" | "missing" | "unsigned";
  keyVersion?: number;
  /** who held that key, as the ISSUER version says: the school (own device) or the platform (pilot) */
  custody?: KeyCustody;
  /** short SHA-256 of the public key */
  fingerprint?: string;
  /** the ISSUER TAR version that first published this key */
  publishedIn?: number;
};

/** The fifth fact "Signed by the school" (the latest version, or the first bad one). */
export type SignatureFact = {
  state: "valid" | "invalid" | "unsigned"; keyVersion?: number; fingerprint?: string; issuerVersion?: number; custody?: KeyCustody;
  /** the certificate's versions were checked against more than one school key (a key change happened in between) */
  keyChanged?: boolean;
};

export type TarFacts = { tarId: string; contract: string; owner: string; total: number; versions: VersionFacts[] };

/** Everything decideVerdict needs. Built by gatherFacts() from a PublicRecord + a ChainReader (+ an optional PDF). */
export type Facts = {
  code: string;
  /** false: no record for this code */
  found: boolean;
  chainId: number;
  explorerBase?: string;
  viaProxy: boolean;
  cert: TarFacts | null;
  issuer: (TarFacts & { name: string }) | null;
  /** SHA-256 hex of a dropped PDF; undefined = no PDF given */
  pdfSha256?: string;
};

/** VerifyResult (§2.1) plus what the UI needs to translate and to fill the Advanced panel. */
export type VerifyOutcome = VerifyResult & {
  notes: Note[];
  issuerNui?: string;
  issuerAccreditation?: Accreditation;
  /** time the issuer's status changed to today's status (unix s), when it differs from the day */
  issuerTodaySince?: number;
  /** undefined when there is no certificate to check */
  signature?: SignatureFact;
  advanced: {
    certTarId?: string;
    issuerTarId?: string;
    ownerAddress?: string;
    rpc: string;
    mockChain: boolean;
    recordSource: RecordSource;
    certVersions: AdvancedVersion[];
    issuerVersions: AdvancedVersion[];
  };
};
export type AdvancedVersion = {
  n: number;
  blockNumber: number;
  blockTime: number | null;
  sha256: string;
  chainChecksum: string | null;
  chainOk: boolean;
  status?: string;
  reason?: string;
};

export type RecordSource = "api" | "static" | "bundle" | "mock";

export type VerifyError = {
  ok: false;
  /** chain_unreachable: RPC down/blocked · wrong_chain: RPC is another chain than the record · record_unavailable: the API failed (not a 404) */
  error: "chain_unreachable" | "wrong_chain" | "record_unavailable";
  message: string;
  code: string;
};
export type VerifySuccess = { ok: true; result: VerifyOutcome };
export type VerifyResponse = VerifySuccess | VerifyError;
