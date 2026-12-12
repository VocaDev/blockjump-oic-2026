#!/usr/bin/env node
// Calls every §2.1 endpoint against a running dev server in mock mode and checks
// status codes and shapes. Proof for A1 (#9).
// Usage: (cd web && npm run dev) then:  node scripts/check-mocks.mjs [http://localhost:3000]
const BASE = process.argv[2] || "http://localhost:3000";
let pass = 0;
let fail = 0;
const ok = (cond, label, extra = "") => {
  if (cond) pass++;
  else fail++;
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}${extra ? "  " + extra : ""}`);
};

async function call(method, path, { body, cookie } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const type = res.headers.get("content-type") || "";
  const data = type.includes("json") ? await res.json() : new Uint8Array(await res.arrayBuffer());
  const set = res.headers.get("set-cookie") || "";
  return { status: res.status, data, type, cookie: set.split(";")[0] };
}
const isErr = (d) => d && d.error && typeof d.error.code === "string" && typeof d.error.message === "string";

async function login(email) {
  const r = await call("POST", "/api/auth/login", { body: { email, password: "demo1234" } });
  return r;
}

const r0 = await call("GET", "/api/me");
ok(r0.status === 401 && isErr(r0.data), "GET /api/me without login -> 401 {error}");

const bad = await call("POST", "/api/auth/login", { body: { email: "nobody@x.test", password: "x" } });
ok(bad.status === 401 && isErr(bad.data), "POST /api/auth/login unknown user -> 401");
const badPw = await call("POST", "/api/auth/login", { body: { email: "staff@college-a.demo", password: "wrong" } });
ok(badPw.status === 401 && isErr(badPw.data), "POST /api/auth/login wrong password -> 401");

const staff = await login("staff@college-a.demo");
ok(staff.status === 200 && staff.data.role === "issuer_staff" && staff.cookie.startsWith("ura_session="), "POST /api/auth/login (staff) -> Me + cookie");
const S = staff.cookie;

const me = await call("GET", "/api/me", { cookie: S });
ok(me.status === 200 && me.data.email === "staff@college-a.demo", "GET /api/me -> Me");

const demo = await call("POST", "/api/auth/demo", { body: { role: "verifier" } });
ok(demo.status === 200 && demo.data.role === "verifier", "POST /api/auth/demo (DEMO_MODE=1) -> Me", `status ${demo.status}`);

const certs = await call("GET", "/api/certs", { cookie: S });
ok(certs.status === 200 && Array.isArray(certs.data) && certs.data.length === 4, "GET /api/certs -> CertSummary[] (4 for Demo College A)");

const issue = { holderName: "Test Person", holderDob: "2000-01-01", programme: "Demo Course", grade: "10", issuedOn: "2026-12-12" };
const issued = await call("POST", "/api/certs", { cookie: S, body: issue });
ok(issued.status === 201 && /^URA-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(issued.data.code) && issued.data.readBack === true, "POST /api/certs -> CertSummary", issued.data.code);
const failIssue = await call("POST", "/api/certs", {
  cookie: S,
  body: { holderName: "Fail Test", holderDob: "2000-01-01", programme: "Demo Course", grade: "10", issuedOn: "2026-12-12" },
});
ok(failIssue.status === 502 && failIssue.data.error.code === "read_back_failed", "POST /api/certs chain write fails -> 502, never issued");
const badIssue = await call("POST", "/api/certs", { cookie: S, body: { holderName: "x" } });
ok(badIssue.status === 400 && isErr(badIssue.data), "POST /api/certs missing fields -> 400");

const revoked = await call("PUT", `/api/certs/${issued.data.code}`, { cookie: S, body: { action: "revoke", reason: "issued in error" } });
ok(revoked.status === 200 && revoked.data.status === "revoked" && revoked.data.version === 2, "PUT /api/certs/:code revoke -> v2 revoked");
const again = await call("PUT", `/api/certs/${issued.data.code}`, { cookie: S, body: { action: "revoke", reason: "x" } });
ok(again.status === 409, "PUT revoke twice -> 409");
const corrected = await call("PUT", "/api/certs/ura 7k2m 9qxd", { cookie: S, body: { action: "correct", reason: "grade corrected", grade: "10" } });
ok(corrected.status === 200 && corrected.data.code === "URA-7K2M-9QXD" && corrected.data.version === 2, "PUT /api/certs/:code correct (lowercase code with spaces) -> v2");

const pdf1 = await call("GET", "/api/certs/URA-2NHS-7CUG/pdf", { cookie: S });
const pdf2 = await call("GET", "/api/certs/URA-2NHS-7CUG/pdf", { cookie: S });
const head = new TextDecoder().decode(pdf1.data.slice(0, 5));
ok(pdf1.status === 200 && pdf1.type === "application/pdf" && head === "%PDF-", "GET /api/certs/:code/pdf -> application/pdf");
ok(Buffer.compare(Buffer.from(pdf1.data), Buffer.from(pdf2.data)) === 0, "same PDF bytes twice");

const issuers = await call("GET", "/api/issuers", { cookie: S });
ok(issuers.status === 200 && issuers.data.length === 3, "GET /api/issuers lists all three schools");
const schoolA = issuers.data.find((i) => i.issuerId === "ISS-A");
ok(schoolA?.nui === "810000001" && schoolA?.accreditation?.body === "AKK", "College A has a registered NUI and AKK accreditation");
const effectiveFrom = new Date().toISOString().slice(0, 10);
const suspension = { status: "suspended", effectiveFrom, reason: "Review" };
const pathA = "/api/issuers/ISS-A/status";
const staffSuspend = await call("PUT", pathA, { cookie: S, body: suspension });
ok(staffSuspend.status === 403 && isErr(staffSuspend.data), "PUT /api/issuers/:id/status as staff -> 403");
const acc = await login("accreditor@demo.ura");
ok((await call("PUT", pathA, { cookie: acc.cookie, body: { status: "suspended", effectiveFrom } })).data?.error?.code === "invalid_reason", "suspension needs a reason");
const suspend = await call("PUT", pathA, { cookie: acc.cookie, body: suspension });
ok(suspend.status === 200 && suspend.data.status === "suspended" && suspend.data.version === schoolA.version + 1, "Verifier suspends school -> version +1");
const denied = await call("POST", "/api/certs", { cookie: S, body: issue });
ok(denied.status === 403 && denied.data.error.code === "school_not_verified", "suspended school cannot issue");
const certPath = "/api/certs/URA-2NHS-7CUG";
const deniedCorrection = await call("PUT", certPath, { cookie: S, body: { action: "correct", reason: "Correction" } });
ok(deniedCorrection.status === 403 && deniedCorrection.data.error.code === "school_not_verified", "suspended school cannot correct");
const suspendedRevoke = await call("PUT", certPath, { cookie: S, body: { action: "revoke", reason: "Issued in error" } });
ok(suspendedRevoke.status === 200 && suspendedRevoke.data.status === "revoked", "suspended school can revoke");
const verified = { status: "verified", effectiveFrom };
const reinstate = await call("PUT", pathA, { cookie: acc.cookie, body: verified });
ok(reinstate.status === 200 && reinstate.data.status === "verified" && reinstate.data.version === schoolA.version + 2, "Verifier reinstates school -> version +2");

const adminC = (await login("admin@college-c.demo")).cookie;
const schoolC = issuers.data.find((i) => i.issuerId === "ISS-C");
const certC = await call("GET", "/api/certs", { cookie: adminC });
ok(certC.status === 200 && certC.data.some((c) => c.code === "URA-8MTC-5QJF"), "College C admin can find the demo certificate");
const profile = "/api/issuers/profile";
ok((await call("PUT", profile, { cookie: S, body: { nui: "810000004" } })).status === 403, "school staff cannot save a NUI");
ok((await call("PUT", profile, { cookie: adminC, body: { nui: "81000000X" } })).data?.error?.code === "invalid_nui", "invalid NUI -> 400");
const pending = await call("PUT", profile, { cookie: adminC, body: { nui: "810000004" } });
ok(pending.status === 200 && pending.data.status === "pending" && pending.data.version === schoolC.version, "NUI edit requires re-verification without a TAR write");
const cRecordPath = "/api/public/records/URA-8MTC-5QJF";
const publicC = await call("GET", cRecordPath);
ok(JSON.parse(publicC.data.issuer.versions.at(-1).raw).nui === schoolC.nui, "public TAR still uses the verified NUI");
const statusPathC = "/api/issuers/ISS-C/status";
const markC = await call("PUT", statusPathC, { cookie: acc.cookie, body: verified });
ok(markC.status === 200 && markC.data.nui === "810000004" && markC.data.version === schoolC.version + 1, "Verifier publishes the new NUI");
const accreditationPath = "/api/issuers/ISS-C/accreditation";
const badge = { body: "AKK", reference: "CHECK-1", validUntil: "2029-12-31" };
ok((await call("PUT", accreditationPath, { cookie: acc.cookie, body: { ...badge, body: "AKK\u00e9" } })).status === 400, "non-ASCII accreditation -> 400");
const set = await call("PUT", accreditationPath, { cookie: acc.cookie, body: badge });
ok(set.status === 200 && set.data.accreditation.reference === badge.reference && set.data.version === schoolC.version + 2, "set optional accreditation");
const remove = await call("DELETE", accreditationPath, { cookie: acc.cookie });
ok(remove.status === 200 && !remove.data.accreditation && remove.data.version === schoolC.version + 3, "remove optional accreditation");
await call("PUT", profile, { cookie: adminC, body: { nui: schoolC.nui } });
await call("PUT", statusPathC, { cookie: acc.cookie, body: verified });

const rec = await call("GET", "/api/public/records/URA-3F8P-2LWA");
ok(rec.status === 200 && rec.data.cert.versions.length === 2 && typeof rec.data.cert.versions[0].raw === "string", "GET /api/public/records/:code (no login) -> PublicRecord");
const nope = await call("GET", "/api/public/records/URA-ZZZZ-0000");
ok(nope.status === 404 && isErr(nope.data), "GET /api/public/records unknown -> 404");
const bundle = await call("GET", "/api/bundle/URA-7K2M-9QXD");
ok(bundle.status === 200 && bundle.data.code === "URA-7K2M-9QXD", "GET /api/bundle/:code -> PublicRecord download");

const V = (await login("hr@employer.demo")).cookie;
const csv = "code,holder_name\nURA-7K2M-9QXD,Arta K.\nura 3f8p 2lwa,Besnik D.\nURA-9TQR-5HNC,Drita Morina\nURA-6WDK-1RBY,Vjosa R.\nURA-ZZZZ-0000,Nobody";
const bulk = await call("POST", "/api/checks/bulk", { cookie: V, body: { csv } });
ok(bulk.status === 200 && bulk.data.rows.length === 5, "POST /api/checks/bulk -> 5 BulkRow", bulk.data.rows?.map((r) => r.verdict).join(","));
const checks = await call("GET", "/api/checks", { cookie: V });
ok(checks.status === 200 && checks.data.length >= 2, "GET /api/checks -> list");
const one = await call("GET", `/api/checks/${bulk.data.checkId}`, { cookie: V });
ok(one.status === 200 && one.data.rows.length === 5, "GET /api/checks/:id -> one");
const staffBulk = await call("POST", "/api/checks/bulk", { cookie: S, body: { csv } });
ok(staffBulk.status === 403, "POST /api/checks/bulk as staff -> 403");

const audit = await call("GET", "/api/audit", { cookie: V });
ok(audit.status === 200 && audit.data.some((a) => a.action === "bulk_check"), "GET /api/audit (verifier) -> own org entries");
const staffAudit = await call("GET", "/api/audit", { cookie: S });
ok(staffAudit.status === 403, "GET /api/audit as staff -> 403");

const out = await call("POST", "/api/auth/logout", { cookie: S });
ok(out.status === 200 && out.data.ok === true, "POST /api/auth/logout -> ok");

console.log(`\n${fail === 0 ? "PASS" : "FAIL"}: ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
