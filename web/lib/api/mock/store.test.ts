import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { issueCert, store, updateCert } from "./store";
import { mockChainFromRecord } from "@/lib/verify/chain";
import { verifyCertificate } from "@/lib/verify/verify";

it("registers the downloadable mock PDF fingerprint and retains expiry after a correction", async () => {
  const state = store();
  const issuer = state.users.find(user => user.orgId === "org-a" && user.role === "issuer_admin")!;
  const cert = await issueCert(issuer, {
    holderName: "Demo Holder", holderDob: "1998-02-01", programme: "Course", grade: "8",
    issuedOn: "2024-04-01", expiresOn: "2025-02-01",
  });
  const stored = state.certs.find(row => row.summary.code === cert.code)!;
  const latest = () => JSON.parse(state.records[cert.code].cert.versions.at(-1)!.raw);
  const fingerprint = () => createHash("sha256").update(stored.pdf!).digest("hex");
  const first = fingerprint();
  expect(latest()).toMatchObject({ pdfSha256: first, expiresOn: cert.expiresOn });
  await updateCert(issuer, stored, "correct", "Grade corrected", "9");
  expect(fingerprint()).not.toBe(first);
  expect(latest()).toMatchObject({ pdfSha256: fingerprint(), expiresOn: cert.expiresOn });
});

it("verifies College C from its mock TAR bytes without accreditation", async () => {
  const code = "URA-8MTC-5QJF";
  const record = store().records[code];
  const result = await verifyCertificate(code, {
    fetchRecord: async () => record,
    chainFor: async () => mockChainFromRecord(record),
  });
  expect(result).toMatchObject({ ok: true, result: { verdict: "valid", issuerNui: "810000003", issuerStatusOnDay: "verified" } });
  if (result.ok) expect(result.result.issuerAccreditation).toBeUndefined();
});

it("mock: the school email flow works like the real one, and the Verifier waits for it", async () => {
  const { sendSchoolEmailCode, confirmSchoolEmail, changeIssuer } = await import("./store");
  const s = store();
  const admin = s.users.find((u) => u.orgId === "org-b" && u.role === "issuer_admin")!;
  const verifier = s.users.find((u) => u.role === "accreditor")!;
  const today = "2026-12-12";
  expect(() => sendSchoolEmailCode(admin, { website: "https://college-b.demo", email: "x@gmail.com" })).toThrow(expect.objectContaining({ code: "free_mail" }));
  expect(() => sendSchoolEmailCode(admin, { website: "https://college-a.demo", email: "x@college-a.demo" })).toThrow(expect.objectContaining({ code: "domain_taken" }));
  expect(sendSchoolEmailCode(admin, { website: "https://college-b.demo", email: "office@college-b.demo" })).toMatchObject({ emailVerified: false, emailDomain: null });
  expect(() => changeIssuer(verifier, "ISS-B", { status: { status: "verified", effectiveFrom: today } })).toThrow(expect.objectContaining({ status: 409 }));
  const { code } = s.outbox.at(-1)!;
  expect(() => confirmSchoolEmail(admin, code === "000000" ? "111111" : "000000")).toThrow(expect.objectContaining({ code: "wrong_code" }));
  expect(confirmSchoolEmail(admin, code)).toMatchObject({ emailVerified: true, emailDomain: "college-b.demo" });
  expect(changeIssuer(verifier, "ISS-B", { status: { status: "verified", effectiveFrom: today } })).toMatchObject({ status: "verified" });
});

it("mock: a school's own profile says whether mail can be sent", async () => {
  const { ownIssuerProfile } = await import("./store");
  expect(ownIssuerProfile("org-a")?.mailConfigured).toBe(true);
  process.env.MOCK_MAIL_OFF = "1";
  try {
    expect(ownIssuerProfile("org-a")?.mailConfigured).toBe(false);
  } finally {
    delete process.env.MOCK_MAIL_OFF;
  }
});
