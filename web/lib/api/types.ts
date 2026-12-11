// PLACEHOLDER owned by Arianit (A1): copied from docs/PLAN-MVP.md §2.1 (frozen contract).
export type Role = "accreditor" | "issuer_admin" | "issuer_staff" | "verifier";
export type Verdict = "valid" | "changed" | "revoked" | "forged" | "not_accredited_on_day";
export type VersionBytes = { n: number; raw: string; blockNumber: number };
export type PublicRecord = {
  code: string; chainId: number; rpcUrl: string; explorerBase?: string;
  cert: { tarId: string; versions: VersionBytes[] };
  issuer: { tarId: string; name: string; versions: VersionBytes[] };
};
export type CertSummary = {
  code: string; tarId: string; version: number; status: "active" | "revoked"; holderName: string;
  programme: string; issuedOn: string; verifyUrl: string; pdfUrl: string; readBack: boolean; warning?: string;
};
export type IssuerStatus = "accredited" | "suspended" | "withdrawn";
export type IssuerSummary = { issuerId: string; tarId: string; name: string; status: IssuerStatus; version: number };
export type Me = { id: string; email: string; role: Role; orgId: string; orgName: string };

export type IssueCertBody = { holderName: string; holderDob: string; programme: string; grade: string; issuedOn: string };
export type UpdateCertBody = { action: "revoke" | "correct"; reason: string; grade?: string };
export type IssuerStatusBody = { status: IssuerStatus; effectiveFrom: string; accreditationRef: string };
export type ApiErrorBody = { error: { code: string; message: string } };
