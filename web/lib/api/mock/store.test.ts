import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { issueCert, store, updateCert } from "./store";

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
