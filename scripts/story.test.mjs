#!/usr/bin/env node
// A10 story test: the 6-step demo story (issue, verify, forge/revoke/correct, valid on the day, bulk), against the running stack + seed.
// The video follows the same steps. Run after `docker compose up -d --build`:
//   node scripts/story.test.mjs    (env: BASE_URL, RPC_URL)
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { call, done, login, ok, verify, waitFor, BASE } from "./lib.mjs";

const tmp = mkdtempSync(join(tmpdir(), "ura-story-"));
ok(await waitFor(BASE + "/v"), "stack is up");

// 1. Issue: staff at Demo College A issue a certificate to Arta K.; PDF with QR; read back from the chain.
const staffA = await login("staff@college-a.demo");
const issued = await call("POST", "/api/certs", {
  cookie: staffA,
  body: { holderName: "Arta K.", holderDob: "2001-05-14", programme: "Nursing Assistant (Level 4)", grade: "9.0", issuedOn: "2026-12-12" },
});
ok(issued.status === 201 && issued.data?.readBack === true, "1 issue: 201 and read back from the chain", issued.data?.code);
const code = issued.data?.code;
const pdf = await call("GET", `/api/certs/${code}/pdf`, { cookie: staffA });
ok(pdf.status === 200 && pdf.buf.subarray(0, 4).toString() === "%PDF", "1 issue: PDF downloads");
const pdfPath = join(tmp, "arta.pdf");
writeFileSync(pdfPath, pdf.buf);

// 2. QR: /v/DPM-… opens with no login.
ok(issued.data?.verifyUrl?.endsWith(`/v/${code}`), "2 QR: verify URL inside the certificate", issued.data?.verifyUrl);
ok((await call("GET", `/v/${code}`)).status === 200, "2 QR: /v page opens with no login");

// 3. Valid (QR) and valid with the paper.
const v3 = verify(code);
ok(v3.ok && v3.verdict === "valid" && v3.chainOk, "3 valid: green, record = chain", JSON.stringify(v3).slice(0, 160));
ok(v3.signature === "valid", "3 signed by the school: signature matches the key in the ISSUER TAR", v3.signature);
const v3p = verify(code, pdfPath);
ok(v3p.ok && v3p.verdict === "valid" && v3p.pdf === "match_latest", "3 valid: the PDF matches the record");

// 4. Verdict changes: forged PDF, revoked, corrected.
const forgedPath = join(tmp, "arta-edited.pdf");
const edited = Buffer.from(pdf.buf);
edited[edited.length - 20] ^= 0x01; // a forger changes one byte
writeFileSync(forgedPath, edited);
const v4f = verify(code, forgedPath);
ok(v4f.ok && v4f.verdict === "forged" && v4f.pdf === "no_match", "4 forged: edited PDF → file does not match");

const other = await call("POST", "/api/certs", {
  cookie: staffA,
  body: { holderName: "Besnik D.", holderDob: "2000-03-03", programme: "IT Support Specialist (Level 4)", grade: "8.0", issuedOn: "2026-12-12" },
});
const rev = await call("PUT", `/api/certs/${other.data?.code}`, { cookie: staffA, body: { action: "revoke", reason: "issued in error" } });
ok(rev.status === 200 && rev.data?.version === 2 && rev.data?.status === "revoked", "4 revoke: PUT → v2");
const v4r = verify(other.data?.code);
ok(v4r.ok && v4r.verdict === "revoked" && v4r.versions === 2 && v4r.reasons.some((r) => r.includes("issued in error")), "4 revoked: red with reason; v1 still readable");

const fix = await call("PUT", `/api/certs/${code}`, { cookie: staffA, body: { action: "correct", reason: "grade corrected", grade: "9.5" } });
ok(fix.status === 200 && fix.data?.version === 2, "4 correct: PUT → v2");
const v4c = verify(code);
ok(v4c.ok && v4c.verdict === "changed", "4 changed: amber");
const v4old = verify(code, pdfPath);
ok(v4old.ok && v4old.verdict === "changed" && v4old.pdf === "match_older", "4 changed: the old PDF matches an earlier version");

// 5. Valid on the day (the seed suspended Demo College B between B1 and B2).
const adminB = await login("admin@college-b.demo");
const bCerts = (await call("GET", "/api/certs", { cookie: adminB })).data ?? [];
const b1 = bCerts.find((c) => c.holderName === "Elira Shala");
const b2 = bCerts.find((c) => c.holderName === "Fatmir Berisha");
ok(!!b1 && !!b2, "5 seed has B1 and B2");
if (b1 && b2) {
  const v5a = verify(b1.code);
  ok(v5a.ok && v5a.verdict === "valid" && v5a.issuerStatusToday === "suspended", "5 B1 recorded before the suspension: green + issuer suspended today");
  const v5b = verify(b2.code);
  ok(v5b.ok && v5b.verdict === "not_accredited_on_day" && v5b.chainOk, "5 B2 recorded after: red although its hash matches");
}
const acc = await login("accreditor@demo.ura");
const issuers = (await call("GET", "/api/issuers", { cookie: acc })).data ?? [];
ok(issuers.find((i) => i.issuerId === "ISS-B")?.status === "suspended", "5 Verifier sees Demo College B suspended");
ok((await call("PUT", "/api/issuers/ISS-A/status", { cookie: staffA, body: { status: "suspended", effectiveFrom: "2026-12-13", reason: "Review" } })).status === 403, "5 staff cannot change an issuer's status (403)");
const blockedB = await call("POST", "/api/certs", {
  cookie: adminB,
  body: { holderName: "Test Student", holderDob: "2000-01-01", programme: "Electrician (Level 3)", grade: "9", issuedOn: "2026-12-12" },
});
ok(blockedB.status === 403 && blockedB.data?.error?.code === "school_not_verified", "5 suspended school cannot issue");
const adminC = await login("admin@college-c.demo");
const certsC = (await call("GET", "/api/certs", { cookie: adminC })).data ?? [];
const c1 = certsC.find((c) => c.holderName === "Liridona Mustafa");
ok(!!c1, "5 seed has College C's certificate");
if (c1) {
  const vc = verify(c1.code);
  ok(vc.ok && vc.chainOk && vc.verdict === "valid" && vc.issuerNui === "810000003" && !vc.issuerAccreditation,
    "5 College C is valid with a registered NUI and no accreditation");
}

// 6. Bulk: the employer uploads a 5-row CSV.
const hr = await login("hr@employer.demo");
const csv = ["code,holder_name", `${code.toLowerCase().replace(/-/g, " ")},arta k.`, `${other.data?.code},Besnik D.`, `${b1?.code},Wrong Name`, `${b2?.code},Fatmir Berisha`, "URA-ZZZZ-2222,Nobody"].join("\n");
const bulk = await call("POST", "/api/checks/bulk", { cookie: hr, body: { csv } });
const got = (bulk.data?.rows ?? []).map((r) => `${r.verdict}/${r.nameMatch}`).join(",");
ok(bulk.status === 200 && got === "changed/true,revoked/true,valid/false,not_accredited_on_day/true,unregistered/null", "6 bulk: 5 rows with verdict + name match", got);
const list = (await call("GET", "/api/checks", { cookie: hr })).data ?? [];
ok(list.some((c) => c.checkId === bulk.data?.checkId), "6 bulk: check saved");
const audit = (await call("GET", "/api/audit", { cookie: hr })).data ?? [];
ok(audit.some((a) => a.action === "bulk_check" && a.target === bulk.data?.checkId), "6 bulk: audit entry");
const auditA = (await call("GET", "/api/audit", { cookie: await login("admin@college-a.demo") })).data ?? [];
ok(["issue", "revoke", "correct"].every((a) => auditA.some((x) => x.action === a)), "audit rows for issue/revoke/correct");

done("story");
