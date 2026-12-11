// PLACEHOLDER owned by Arianit (A1). Thin client for the §2.1 API.
// NEXT_PUBLIC_API_MOCK=1 (or no server yet) → everything runs in the browser from ./mock (localStorage).
import type { CertSummary, IssueCertBody, IssuerStatusBody, IssuerSummary, Me, Role, UpdateCertBody } from "./types";
import * as mock from "./mock";
import { ApiError } from "./errors";

export const MOCK = process.env.NEXT_PUBLIC_API_MOCK === "1";

export { ApiError };

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    credentials: "include",
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let code = "http_" + res.status, message = res.statusText;
    try { const j = await res.json(); code = j.error?.code ?? code; message = j.error?.message ?? message; } catch {}
    throw new ApiError(res.status, code, message);
  }
  return res.json() as Promise<T>;
}

export const api = {
  login: (email: string, password: string) => (MOCK ? mock.login(email, password) : call<Me>("POST", "/api/auth/login", { email, password })),
  demoLogin: (role: Role) => (MOCK ? mock.demoLogin(role) : call<Me>("POST", "/api/auth/demo", { role })),
  logout: () => (MOCK ? mock.logout() : call<unknown>("POST", "/api/auth/logout")),
  me: () => (MOCK ? mock.me() : call<Me>("GET", "/api/me")),
  listCerts: () => (MOCK ? mock.listCerts() : call<CertSummary[]>("GET", "/api/certs")),
  issueCert: (b: IssueCertBody) => (MOCK ? mock.issueCert(b) : call<CertSummary>("POST", "/api/certs", b)),
  updateCert: (code: string, b: UpdateCertBody) =>
    MOCK ? mock.updateCert(code, b) : call<CertSummary>("PUT", `/api/certs/${encodeURIComponent(code)}`, b),
  listIssuers: () => (MOCK ? mock.listIssuers() : call<IssuerSummary[]>("GET", "/api/issuers")),
  setIssuerStatus: (issuerId: string, b: IssuerStatusBody) =>
    MOCK ? mock.setIssuerStatus(issuerId, b) : call<IssuerSummary>("PUT", `/api/issuers/${encodeURIComponent(issuerId)}/status`, b),
  /** URL the browser can open to download the PDF. */
  pdfHref: (c: CertSummary) => (MOCK ? mock.pdfHref(c.code) : Promise.resolve(c.pdfUrl)),
};
