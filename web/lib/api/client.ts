// Typed client for every §2.1 endpoint. Owner: Arianit.
// The client is the same in mock and real mode: with NEXT_PUBLIC_API_MOCK=1 the
// route handlers under web/app/api answer from web/lib/api/mock/*.json.
// In the browser, calls go to the same origin and send the `ura_session` cookie.

import type {
  Accreditation,
  ApiErrorBody,
  AuditEntry,
  BulkCheckResult,
  CheckInput,
  CertSummary,
  IssueCertBody,
  IssuerStatusBody,
  IssuerSummary,
  Me,
  PublicRecord,
  Role,
  SavedCheck,
  SavedCheckSummary,
  SignRequest,
  UpdateCertBody,
} from "./types";
import { ApiError } from "./errors";
import { signOnDevice } from "@/lib/keys/device";

export { ApiError };

/** NEXT_PUBLIC_API_MOCK=1: the /api routes answer from web/lib/api/mock/*.json (same calls either way). */
export const MOCK = process.env.NEXT_PUBLIC_API_MOCK === "1";


export type ClientOptions = {
  /** "" in the browser (same origin); e.g. "http://localhost:3000" from Node. */
  baseUrl?: string;
  /** Extra headers, e.g. a Cookie header when calling from Node. */
  headers?: Record<string, string>;
  fetch?: typeof fetch;
  /** Signs a SignRequest when the school holds its own key. Default: the key in this browser (lib/keys/device). */
  signer?: (req: SignRequest) => Promise<string>;
};

function certificateSubmission(body: IssueCertBody | UpdateCertBody, file?: File) {
  if (!file) return body;
  const form = new FormData();
  form.set("metadata", JSON.stringify(body));
  form.set("file", file);
  return form;
}

export function createApiClient(opts: ClientOptions = {}) {
  const base = opts.baseUrl ?? "";
  const doFetch = opts.fetch ?? fetch;

  async function send(method: string, path: string, body?: unknown): Promise<Response> {
    const res = await doFetch(base + path, {
      method,
      credentials: "same-origin",
      headers: {
        ...(body === undefined || body instanceof FormData ? {} : { "content-type": "application/json" }),
        ...opts.headers,
      },
      body: body === undefined || body instanceof FormData ? body : JSON.stringify(body),
    });
    if (!res.ok) {
      let code = "http_" + res.status;
      let message = res.statusText || "Request failed";
      try {
        const err = (await res.json()) as ApiErrorBody;
        if (err?.error) ({ code, message } = err.error);
      } catch {
        /* not a JSON error body */
      }
      throw new ApiError(res.status, code, message);
    }
    return res;
  }

  async function json<T>(method: string, path: string, body?: unknown): Promise<T> {
    return (await send(method, path, body)).json() as Promise<T>;
  }

  const seg = encodeURIComponent;

  /** 201/200 = done. 202 = the school holds its own key: sign the exact payload here, then send only the signature. */
  async function signedWrite(method: string, path: string, body: unknown): Promise<CertSummary> {
    const res = await send(method, path, body);
    if (res.status !== 202) return res.json() as Promise<CertSummary>;
    const req = (await res.json()) as SignRequest;
    const issuerSig = await (opts.signer ?? signOnDevice)(req);
    return json<CertSummary>("POST", "/api/certs/sign", { draftId: req.draftId, issuerSig });
  }

  return {
    // auth
    login: (email: string, password: string) => json<Me>("POST", "/api/auth/login", { email, password }),
    logout: () => json<{ ok: true }>("POST", "/api/auth/logout"),
    me: () => json<Me>("GET", "/api/me"),
    demoLogin: (role: Role, user?: string) => json<Me>("POST", "/api/auth/demo", user ? { role, user } : { role }),

    // certificates (issuer_admin, issuer_staff)
    listCerts: () => json<CertSummary[]>("GET", "/api/certs"),
    issueCert: (body: IssueCertBody, file?: File) => signedWrite("POST", "/api/certs", certificateSubmission(body, file)),
    updateCert: (code: string, body: UpdateCertBody, file?: File) =>
      signedWrite("PUT", `/api/certs/${seg(code)}`, certificateSubmission(body, file)),
    certPdf: async (code: string) =>
      new Uint8Array(await (await send("GET", `/api/certs/${seg(code)}/pdf`)).arrayBuffer()),
    /** For <a href> and <iframe src>: the PDF URL, no fetch. */
    certPdfUrl: (code: string) => `${base}/api/certs/${seg(code)}/pdf`,
    /** URL the browser can open to download the PDF (async so a mock may build a blob URL). */
    pdfHref: async (c: Pick<CertSummary, "code" | "pdfUrl">) => c.pdfUrl || `${base}/api/certs/${seg(c.code)}/pdf`,

    // issuers
    listIssuers: () => json<IssuerSummary[]>("GET", "/api/issuers"),
    issuerProfile: () => json<IssuerSummary>("GET", "/api/issuers/profile"),
    updateIssuerNui: (nui: string) => json<IssuerSummary>("PUT", "/api/issuers/profile", { nui }),
    sendSchoolEmailCode: (website: string, email: string) => json<IssuerSummary>("POST", "/api/issuers/profile/email", { website, email }),
    confirmSchoolEmail: (code: string) => json<IssuerSummary>("POST", "/api/issuers/profile/email/verify", { code }),
    /** Publishes a key held by this school (public part only) as a new key version in its ISSUER TAR. */
    publishSchoolKey: (publicKey: string) => json<IssuerSummary>("POST", "/api/issuers/key", { publicKey }),
    setIssuerStatus: (issuerId: string, body: IssuerStatusBody) =>
      json<IssuerSummary>("PUT", `/api/issuers/${seg(issuerId)}/status`, body),
    setIssuerAccreditation: (issuerId: string, body: Accreditation) =>
      json<IssuerSummary>("PUT", `/api/issuers/${seg(issuerId)}/accreditation`, body),
    removeIssuerAccreditation: (issuerId: string) =>
      json<IssuerSummary>("DELETE", `/api/issuers/${seg(issuerId)}/accreditation`),

    // public (no login)
    publicRecord: (code: string) => json<PublicRecord>("GET", `/api/public/records/${seg(code)}`),
    /** Candidate-name check (no login): only {match}, never the stored name. */
    checkName: (code: string, name: string) => json<{ match: boolean }>("POST", `/api/public/records/${seg(code)}/name`, { name }),
    publicPdfCodes: (hash: string) => json<{ codes: string[] }>("GET", `/api/public/pdf/${seg(hash)}`),
    bundle: (code: string) => json<PublicRecord>("GET", `/api/bundle/${seg(code)}`),
    bundleUrl: (code: string) => `${base}/api/bundle/${seg(code)}`,

    // checks (verifier)
    bulkCheck: (input: string | CheckInput[]) => json<BulkCheckResult>("POST", "/api/checks/bulk", typeof input === "string" ? { csv: input } : { rows: input }),
    listChecks: () => json<SavedCheckSummary[]>("GET", "/api/checks"),
    getCheck: (id: string) => json<SavedCheck>("GET", `/api/checks/${seg(id)}`),

    // audit (issuer_admin, verifier; own org)
    audit: () => json<AuditEntry[]>("GET", "/api/audit"),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

/** Default client for components (same origin). */
export const api = createApiClient();
