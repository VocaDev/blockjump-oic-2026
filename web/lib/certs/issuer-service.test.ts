import { describe, expect, it, vi } from "vitest";
import type { Me } from "@/lib/api/types";
import { confirmSchoolEmail, issueCert, sendSchoolEmailCode, setIssuerAccreditation, setIssuerStatus, updateCert, updateIssuerNui, type Deps } from "./service";

const sent = vi.hoisted(() => [] as { to: string; text: string }[]);
const sendFails = vi.hoisted(() => ({ error: null as Error | null }));
vi.mock("@/lib/mail/send", () => ({ sendMail: async (m: { to: string; text: string }) => { if (sendFails.error) throw sendFails.error; sent.push(m); } }));

const school: Me = { id: "admin", role: "issuer_admin", orgId: "org", email: "admin@school.test", orgName: "School" };
const verifier: Me = { ...school, id: "verifier", role: "accreditor" };
const issue = { holderName: "Student", holderDob: "2000-01-01", programme: "Electrician", grade: "9", issuedOn: "2026-12-12" };
const orgKey = { issued: "2024-01-01T00:00:00Z", public_key: "published-key" };
const badge = { body: "AKK", reference: "X-1", validUntil: "2029-12-31" };

function setup(status = "verified", nui: string | null = "810000001", emailVerified = true) {
  const tarId = "issuer-tar";
  const versions = [{ n: 1, readBackOk: true, raw: JSON.stringify({ status, ...(nui ? { nui } : {}), organization_key: orgKey, keyVersion: 4 }) }];
  const org = {
    id: school.orgId, issuer_id: "ISS-X", issuer_tar_id: tarId, name: school.orgName, nui, nui_needs_verification: false,
    website: emailVerified ? "https://school.test" : null, contact_email: emailVerified ? "registrar@school.test" : null,
    email_verified_at: emailVerified ? new Date() : null,
  };
  let codeState: unknown = null;
  const others: string[] = [];
  const query = vi.fn(async (sql: string, values?: unknown[]) => {
    if (sql.startsWith("SELECT id, name,")) return { rows: [{ ...org }] };
    if (sql.startsWith("SELECT contact_email FROM orgs WHERE id <>")) return { rows: others.map((contact_email) => ({ contact_email })) };
    if (sql.startsWith("SELECT state FROM school_email_codes")) return { rows: codeState ? [{ state: codeState }] : [] };
    if (sql.startsWith("INSERT INTO school_email_codes")) codeState = JSON.parse(values![1] as string);
    if (sql.startsWith("UPDATE orgs SET website")) Object.assign(org, { website: values![1], contact_email: values![2], email_verified_at: null });
    if (sql.startsWith("UPDATE orgs SET email_verified_at = now()")) org.email_verified_at = new Date();
    if (sql.startsWith("UPDATE orgs SET nui =")) {
      org.nui = values![1] as string;
      org.nui_needs_verification = Boolean(values![2]);
    }
    if (sql.includes("SET nui_needs_verification = false")) org.nui_needs_verification = false;
    if (sql.includes("FROM certificates WHERE code =")) return { rows: [{ tar_id: "cert-tar", status: "active" }] };
    return { rows: [] };
  });
  const put = vi.fn(async (_id: string, data: Record<string, unknown>) => {
    const version = versions.length + 1;
    versions.push({ n: version, raw: JSON.stringify(data), readBackOk: true });
    return { tarId, version };
  });
  const post = vi.fn();
  const d = { pool: { query }, registry: { index: { versions: async () => versions }, put, post } } as unknown as Deps;
  return { d, put, post, query, others };
}

describe("school verification", () => {
  it.each(["pending", "suspended", "withdrawn"])("blocks issuance and correction for a %s school", async (status) => {
    const { d, put, post } = setup(status);
    const error = { status: 403, code: "school_not_verified" };
    await expect(issueCert(d, school, issue)).rejects.toMatchObject(error);
    await expect(updateCert(d, school, "URA-AAAA-BBBB", { action: "correct", reason: "Correction" })).rejects.toMatchObject(error);
    expect(post).not.toHaveBeenCalled();
    expect(put).not.toHaveBeenCalled();
  });

  it("keeps a changed NUI private until the Verifier confirms it", async () => {
    const { d, put } = setup();
    expect(await updateIssuerNui(d, school, "810000002")).toMatchObject({ nui: "810000002", status: "pending", version: 1 });
    expect(put).not.toHaveBeenCalled();
    await expect(issueCert(d, school, issue)).rejects.toMatchObject({ status: 403 });
    expect(await updateIssuerNui(d, school, "810000001")).toMatchObject({ status: "pending" });
    await updateIssuerNui(d, school, "810000002");
    expect(await setIssuerStatus(d, verifier, "ISS-X", { status: "verified", effectiveFrom: "2026-12-12" }))
      .toMatchObject({ nui: "810000002", status: "verified", version: 2 });
    expect(put).toHaveBeenCalledWith("issuer-tar", expect.objectContaining({ nui: "810000002", organization_key: orgKey, keyVersion: 4 }));
  });

  it("requires a valid NUI before verifying", async () => {
    const { d, put } = setup("pending", null);
    await expect(setIssuerStatus(d, verifier, "ISS-X", { status: "verified", effectiveFrom: "2026-12-12" })).rejects.toMatchObject({ status: 400, code: "invalid_nui" });
    expect(put).not.toHaveBeenCalled();
  });

  it("refuses to verify a school whose email is not verified", async () => {
    const { d, put } = setup("pending", "810000001", false);
    await expect(setIssuerStatus(d, verifier, "ISS-X", { status: "verified", effectiveFrom: "2026-12-12" })).rejects.toMatchObject({ status: 409, code: "email_not_verified" });
    expect(put).not.toHaveBeenCalled();
    expect(await setIssuerStatus(d, verifier, "ISS-X", { status: "suspended", effectiveFrom: "2026-12-12", reason: "Review" })).toMatchObject({ status: "suspended" });
  });

  it("sends a code to an address on the website's domain, then verifies the school's email", async () => {
    const { d } = setup("pending", "810000001", false);
    sent.length = 0;
    await expect(sendSchoolEmailCode(d, school, { website: "https://school.test", email: "someone@gmail.com" })).rejects.toMatchObject({ code: "free_mail" });
    expect(sent).toHaveLength(0);
    const profile = await sendSchoolEmailCode(d, school, { website: "https://www.school.test/en", email: "Registrar@Mail.School.test" });
    expect(profile).toMatchObject({ website: "https://www.school.test", contactEmail: "registrar@mail.school.test", emailVerified: false, emailDomain: null });
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe("registrar@mail.school.test");
    const code = /\b(\d{6})\b/.exec(sent[0].text)![1];
    await expect(sendSchoolEmailCode(d, school, { website: "https://www.school.test", email: "registrar@mail.school.test" })).rejects.toMatchObject({ status: 429 });
    await expect(confirmSchoolEmail(d, school, code === "123456" ? "654321" : "123456")).rejects.toMatchObject({ code: "wrong_code" });
    expect(await confirmSchoolEmail(d, school, code)).toMatchObject({ emailVerified: true, emailDomain: "mail.school.test" });
    expect(await setIssuerStatus(d, verifier, "ISS-X", { status: "verified", effectiveFrom: "2026-12-12" })).toMatchObject({ status: "verified" });
  });

  it("refuses a domain that another school has already verified", async () => {
    const { d, others } = setup("pending", "810000001", false);
    others.push("registrar@school.test");
    sent.length = 0;
    await expect(sendSchoolEmailCode(d, school, { website: "https://school.test", email: "someone@mail.school.test" })).rejects.toMatchObject({ status: 409, code: "domain_taken" });
    expect(sent).toHaveLength(0);
  });

  it("does not claim a code was sent when mail sending fails to start", async () => {
    const { d } = setup("pending", "810000001", false);
    const { HttpError } = await import("@/lib/api/errors");
    sendFails.error = new HttpError(503, "mail_not_configured", "Email sending is not set up on this server, so no code can be sent.");
    await expect(sendSchoolEmailCode(d, school, { website: "https://school.test", email: "a@school.test" })).rejects.toMatchObject({ status: 503, code: "mail_not_configured" });
    sendFails.error = new Error("boom");
    await expect(sendSchoolEmailCode(d, school, { website: "https://school.test", email: "a@school.test" })).rejects.toMatchObject({ status: 502, code: "mail_failed" });
    sendFails.error = null;
  });

  it("writes and audits exactly one version per status or accreditation action", async () => {
    const { d, put, query } = setup();
    const effectiveFrom = "2026-12-12";
    expect(await setIssuerStatus(d, verifier, "ISS-X", { status: "suspended", effectiveFrom, reason: "Review" }))
      .toMatchObject({ version: 2, status: "suspended" });
    expect(await setIssuerStatus(d, verifier, "ISS-X", { status: "verified", effectiveFrom }))
      .toMatchObject({ version: 3, status: "verified" });
    expect(await setIssuerAccreditation(d, verifier, "ISS-X", badge)).toMatchObject({ version: 4, accreditation: badge });
    expect(await setIssuerAccreditation(d, verifier, "ISS-X", null)).toMatchObject({ version: 5, status: "verified" });
    expect(put.mock.calls.map(([, data]) => data.status)).toEqual(["suspended", "verified", "verified", "verified"]);
    expect(put.mock.calls[2][1]).toMatchObject({ accreditation: badge });
    expect(put.mock.calls[3][1]).toMatchObject({ nui: "810000001", organization_key: orgKey, keyVersion: 4 });
    expect(put.mock.calls[3][1]).not.toHaveProperty("accreditation");
    expect(query.mock.calls.filter(([sql]) => sql.includes("INSERT INTO audit_log"))).toHaveLength(4);
  });
});
