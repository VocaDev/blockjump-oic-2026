// API contract, docs/PLAN-MVP.md §2.1 (frozen Fri 11 Dec 19:30).
// Owner: Arianit. Change it only with a note in the issue, so the other side knows.
// The first block is copied from the plan unchanged; the second block names the
// request bodies and the shapes the plan's endpoint table gives inline.

// ---- §2.1 types (verbatim) ----
export type Role = "accreditor" | "issuer_admin" | "issuer_staff" | "verifier";
export type Verdict = "valid" | "changed" | "revoked" | "expired" | "forged" | "not_accredited_on_day";
/** raw = exact bytes of Registry /version/raw/{id}:{n} */
export type VersionBytes = { n: number; raw: string; blockNumber: number };
export type PublicRecord = {
  code: string;
  chainId: number;
  rpcUrl: string;
  explorerBase?: string;
  cert: { tarId: string; versions: VersionBytes[] };
  issuer: { tarId: string; name: string; versions: VersionBytes[] };
};
export type CertSummary = {
  documentSource?: "issuer_upload";
  code: string;
  tarId: string;
  version: number;
  status: "active" | "revoked";
  holderName: string;
  programme: string;
  issuedOn: string;
  expiresOn?: string;
  verifyUrl: string;
  pdfUrl: string;
  readBack: boolean;
  warning?: string;
};
export type IssuerSummary = {
  issuerId: string;
  tarId: string;
  name: string;
  status: "accredited" | "suspended" | "withdrawn";
  version: number;
};
export type VerifyResult = {
  verdict: Verdict;
  reasons: string[];
  code: string;
  programme?: string;
  issuedOn?: string;
  expiresOn?: string;
  recordedAt?: string;
  issuerName?: string;
  issuerStatusOnDay?: string;
  issuerStatusToday?: string;
  pdf: "match_latest" | "match_older" | "no_match" | "not_given";
  versions: { n: number; status: string; reason?: string; recordedAt: string; chainOk: boolean }[];
  chain: { chainId: number; certContract: string; explorerUrl?: string; viaProxy: boolean };
};
export type BulkRow = {
  row: number;
  code: string;
  holderName: string;
  verdict: Verdict | "error" | "unregistered" | "no_reference";
  nameMatch: boolean | null;
  reasons: string[];
  source?: string;
  pdfSha256?: string;
  pdf?: VerifyResult["pdf"];
  issue?: CheckIssue;
};
export type CheckIssue = "no_reference" | "no_fingerprint" | "unsupported" | "unreadable" | "too_large" | "too_complex" | "lookup_failed" | "no_code_column";
export type CheckInput = { code: string; holderName: string; source?: string; pdfSha256?: string; issue?: CheckIssue };
export type Me = { id: string; email: string; role: Role; orgId: string; orgName: string };

// ---- Request bodies and inline shapes from the §2.1 endpoint table ----
export type LoginBody = { email: string; password: string };
export type DemoLoginBody = { role: Role };
export type IssueCertBody = {
  templateId?: string;
  holderName: string;
  /** YYYY-MM-DD; only its hash (with a salt) goes on chain */
  holderDob: string;
  programme: string;
  /** never on chain, not even hashed; the PDF hash binds it */
  grade: string;
  /** YYYY-MM-DD */
  issuedOn: string;
  /** Last valid day, inclusive in UTC. Omit for certificates without expiry. */
  expiresOn?: string;
};
export type UpdateCertBody = { action: "revoke" | "correct"; reason: string; grade?: string };
export type IssuerStatus = IssuerSummary["status"];
export type IssuerStatusBody = { status: IssuerStatus; effectiveFrom: string; accreditationRef: string };
export type BulkCheckBody = { csv: string } | { rows: CheckInput[] };
/**
 * Receipt of a saved check, written to the Registry as a UraCheckReceipt TAR: which certificate records (TAR id + version)
 * were checked, with which verdict and when, plus a SHA-256 of the input. No names, no codes, no file contents.
 * "pending": the check is saved but the receipt is not on the chain yet (retry).
 */
export type CheckReceipt =
  | { state: "recorded"; tarId: string; version: number; blockNumber: number; blockTime: number; sha256: string; explorerUrl?: string }
  | { state: "pending"; message: string };
export type BulkCheckResult = { checkId: string; rows: BulkRow[]; receipt?: CheckReceipt };
export type SavedCheckSummary = { checkId: string; createdAt: string; rowCount: number };
export type SavedCheck = BulkCheckResult & { createdAt: string; inputCsv: string };
export type AuditAction =
  | "login"
  | "issue"
  | "revoke"
  | "correct"
  | "status"
  | "bulk_check"
  | "public_verify";
export type AuditEntry = { at: string; actor: string; action: AuditAction; target: string };

/** Every error: `{error:{code,message}}` with 400/401/403/404/409/502 (502 = Registry or chain read-back failed). */
export type ApiErrorStatus = 400 | 401 | 403 | 404 | 409 | 502;
export type ApiErrorBody = { error: { code: string; message: string } };

/** Session cookie name. */
export const SESSION_COOKIE = "ura_session";
