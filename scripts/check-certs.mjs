#!/usr/bin/env node
// A7 check over HTTP against the REAL handlers (not the mocks).
//   docker compose up -d && node scripts/seed.mjs
//   CERT_PROFILE_TAR=urn:tar:... ISSUER_PROFILE_TAR=urn:tar:... NEXT_PUBLIC_API_MOCK=0 DATABASE_URL=... npm run dev   (in web/)
//   node scripts/check-certs.mjs
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
let failed = 0;
const ok = (c, label, detail = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${label}${detail ? "  " + detail : ""}`); if (!c) failed++; };
async function call(method, path, { body, cookie } = {}) {
  const res = await fetch(BASE + path, { method, headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const buf = Buffer.from(await res.arrayBuffer());
  let data = null; try { data = JSON.parse(buf.toString()); } catch {}
  return { status: res.status, data, buf, headers: res.headers };
}
async function login(email) {
  const r = await fetch(BASE + "/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password: "demo1234" }) });
  return "ura_session=" + /ura_session=([^;]*)/.exec(r.headers.get("set-cookie") ?? "")?.[1];
}
const staff = await login("staff@college-a.demo");
const adminB = await login("admin@college-b.demo");
const adminC = await login("admin@college-c.demo");
const acc = await login("accreditor@demo.ura");

const issue = { holderName: "Hana Berisha", holderDob: "2000-02-29", programme: "Nursing Assistant (Level 4)", grade: "9.2", issuedOn: "2026-12-12" };
const none = await call("POST", "/api/certs", { body: issue });
ok(none.status === 401, "POST /api/certs logged out -> 401");
const bad = await call("POST", "/api/certs", { cookie: staff, body: { ...issue, holderDob: "nope" } });
ok(bad.status === 400, "POST /api/certs with a bad date -> 400");

const c = await call("POST", "/api/certs", { cookie: staff, body: issue });
ok(c.status === 201 && c.data?.readBack === true && c.data?.version === 1 && /^DPM-/.test(c.data?.code), "POST /api/certs -> 201, readBack:true, version 1", c.data?.code);
const code = c.data?.code;
const list = await call("GET", "/api/certs", { cookie: staff });
ok(list.status === 200 && list.data.some((x) => x.code === code), "GET /api/certs lists it");
const listB = await call("GET", "/api/certs", { cookie: adminB });
ok(!listB.data.some((x) => x.code === code), "another organisation does not see it");
const pdf = await call("GET", `/api/certs/${code}/pdf`, { cookie: staff });
ok(pdf.status === 200 && pdf.buf.subarray(0, 4).toString() === "%PDF" && /pdf/.test(pdf.headers.get("content-type")), "GET /api/certs/:code/pdf -> a PDF");
const pdfB = await call("GET", `/api/certs/${code}/pdf`, { cookie: adminB });
ok(pdfB.status === 404, "another organisation cannot download the PDF -> 404");

const pub = await call("GET", `/api/public/records/${code}`);
ok(pub.status === 200 && pub.data?.cert?.versions?.length === 1 && pub.data?.issuer?.versions?.length >= 1 && pub.data.cert.versions[0].blockNumber > 0, "GET /api/public/records/:code needs no login, returns v1 + issuer", `chain ${pub.data?.chainId}`);
ok(!JSON.stringify(pub.data).includes("Berisha") && !JSON.stringify(pub.data).includes("2000-02-29"), "the public record has no name and no birth date");
const lower = await call("GET", `/api/public/records/${code.toLowerCase().replace(/-/g, " ")}`);
ok(lower.status === 200, "the code is accepted lower-case with spaces");
const bundle = await call("GET", `/api/bundle/${code}`);
ok(bundle.status === 200 && /attachment/.test(bundle.headers.get("content-disposition") ?? ""), "GET /api/bundle/:code is a download");
ok((await call("GET", "/api/public/records/URA-ZZZZ-ZZZZ")).status === 404, "unknown code -> 404");

const fix = await call("PUT", `/api/certs/${code}`, { cookie: staff, body: { action: "correct", reason: "grade corrected", grade: "9.6" } });
ok(fix.status === 200 && fix.data?.version === 2 && fix.data?.status === "active", "PUT correct -> version 2, active");
const rev = await call("PUT", `/api/certs/${code}`, { cookie: staff, body: { action: "revoke", reason: "issued in error" } });
ok(rev.status === 200 && rev.data?.version === 3 && rev.data?.status === "revoked", "PUT revoke -> version 3, revoked");
ok((await call("PUT", `/api/certs/${code}`, { cookie: staff, body: { action: "revoke", reason: "again" } })).status === 409, "revoke twice -> 409");
ok((await call("PUT", `/api/certs/${code}`, { cookie: adminB, body: { action: "revoke", reason: "x" } })).status === 404, "another organisation cannot revoke -> 404");
ok((await call("PUT", `/api/certs/${code}`, { cookie: staff, body: { action: "nope", reason: "x" } })).status === 400, "bad action -> 400");
const pub3 = await call("GET", `/api/public/records/${code}`);
ok(pub3.data?.cert?.versions?.length === 3 && pub3.data.cert.versions[0].raw === pub.data.cert.versions[0].raw, "v1 is still readable and unchanged after the revoke");

const iss = await call("GET", "/api/issuers", { cookie: acc });
const collegeC = iss.data?.find((i) => i.issuerId === "ISS-C");
ok(iss.status === 200 && collegeC?.nui === "810000003" && collegeC?.status === "verified", "GET /api/issuers exposes school NUI and status");
ok((await call("GET", "/api/issuers")).status === 401, "GET /api/issuers logged out -> 401");
const effectiveFrom = new Date().toISOString().slice(0, 10);
const st = { status: "suspended", effectiveFrom, reason: "Review" };
const statusPath = "/api/issuers/ISS-C/status";
const accreditationPath = "/api/issuers/ISS-C/accreditation";
ok((await call("PUT", statusPath, { cookie: staff, body: st })).status === 403, "status PUT as staff -> 403");
ok((await call("PUT", statusPath, { cookie: acc, body: { status: "suspended", effectiveFrom } })).data?.error?.code === "invalid_reason", "suspension needs a reason");
const v0 = collegeC?.version;
const s1 = await call("PUT", statusPath, { cookie: acc, body: st });
ok(s1.status === 200 && s1.data?.status === "suspended" && s1.data?.version === v0 + 1, "Verifier suspends school -> ISSUER TAR version +1", `v${s1.data?.version}`);
const blocked = await call("POST", "/api/certs", { cookie: adminC, body: issue });
ok(blocked.status === 403 && blocked.data?.error?.code === "school_not_verified", "suspended school cannot issue");
const s2 = await call("PUT", statusPath, { cookie: acc, body: { status: "verified", effectiveFrom } });
ok(s2.status === 200 && s2.data?.status === "verified" && s2.data?.version === v0 + 2, "Verifier reinstates school -> version +2");
const badge = { body: "AKK", reference: "CHECK-1", validUntil: "2029-12-31" };
ok((await call("PUT", accreditationPath, { cookie: acc, body: { ...badge, body: "AKK\u00e9" } })).status === 400, "non-ASCII accreditation -> 400");
const set = await call("PUT", accreditationPath, { cookie: acc, body: badge });
ok(set.status === 200 && set.data?.accreditation?.reference === badge.reference && set.data?.version === v0 + 3, "set accreditation -> version +3");
const remove = await call("DELETE", accreditationPath, { cookie: acc });
ok(remove.status === 200 && !remove.data?.accreditation && remove.data?.version === v0 + 4, "remove accreditation -> version +4");
ok((await call("PUT", "/api/issuers/ISS-NOPE/status", { cookie: acc, body: st })).status === 404, "unknown issuer -> 404");
ok((await call("PUT", statusPath, { cookie: acc, body: { ...st, status: "gone" } })).status === 400, "bad status -> 400");

console.log(failed === 0 ? "\nPASS: all certificate checks passed" : `\nFAIL: ${failed} check(s) failed`);
process.exit(failed === 0 ? 0 : 1);
