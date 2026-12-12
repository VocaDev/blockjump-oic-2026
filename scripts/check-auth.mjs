#!/usr/bin/env node
// A6 check: login, sessions and roles over HTTP against the REAL handlers (not the mocks).
//
//   docker compose up -d
//   cd web && NEXT_PUBLIC_API_MOCK=0 DEMO_MODE=1 DATABASE_URL=postgres://ura:ura@localhost:5432/ura npm run dev
//   node scripts/check-auth.mjs            # same DEMO_MODE as the server: DEMO_MODE=1 node scripts/check-auth.mjs
//
// Needs the demo users in the DB: `npm run test:int` (in web/) seeds them, and so will the seed script (A5).
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const DEMO = process.env.DEMO_MODE === "1";
let failed = 0;
const ok = (c, label, detail = "") => {
  console.log(`${c ? "PASS" : "FAIL"}  ${label}${detail ? "  " + detail : ""}`);
  if (!c) failed++;
};
async function call(method, path, { body, cookie, redirect = "follow" } = {}) {
  const res = await fetch(BASE + path, {
    method,
    redirect,
    headers: { ...(body ? { "content-type": "application/json" } : {}), ...(cookie ? { cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch {}
  return { status: res.status, data, setCookie: res.headers.get("set-cookie") ?? "", location: res.headers.get("location") ?? "" };
}
const sessionOf = (r) => /ura_session=([^;]*)/.exec(r.setCookie)?.[1];
const login = (email, password = "demo1234") => call("POST", "/api/auth/login", { body: { email, password } });

const me0 = await call("GET", "/api/me");
ok(me0.status === 401 && me0.data?.error?.code === "unauthenticated", "GET /api/me without a session -> 401");

const bad = await login("staff@college-a.demo", "wrong");
ok(bad.status === 401 && !sessionOf(bad), "wrong password -> 401, no cookie");
const none = await login("nobody@college-a.demo");
ok(none.status === 401 && JSON.stringify(none.data) === JSON.stringify(bad.data), "unknown email -> the same 401 answer");

const users = {
  schoolVerifier: "accreditor@demo.ura",
  admin: "admin@college-a.demo",
  staff: "staff@college-a.demo",
  collegeCAdmin: "admin@college-c.demo",
  collegeCStaff: "staff@college-c.demo",
  employer: "hr@employer.demo",
};
const cookies = {};
for (const [k, email] of Object.entries(users)) {
  const r = await login(email);
  const tok = sessionOf(r);
  cookies[k] = `ura_session=${tok}`;
  ok(r.status === 200 && r.data?.email === email && !!tok && !tok.startsWith("mock:"), `login ${k} -> 200 with a real session token`, r.data?.role);
  if (k === "staff") ok(/HttpOnly/i.test(r.setCookie) && /SameSite=lax/i.test(r.setCookie), "session cookie is HttpOnly + SameSite=Lax");
}

const me = await call("GET", "/api/me", { cookie: cookies.staff });
ok(me.status === 200 && me.data?.role === "issuer_staff" && me.data?.orgName === "Demo College A", "GET /api/me with the cookie -> the staff user");

const stat = { status: "suspended", effectiveFrom: "2026-12-12", reason: "Review" };
const s1 = await call("PUT", "/api/issuers/ISS-B/status", { cookie: cookies.staff, body: stat });
ok(s1.status === 403, "PUT /api/issuers/ISS-B/status as staff -> 403");
const s2 = await call("PUT", "/api/issuers/ISS-B/status", { cookie: cookies.admin, body: stat });
ok(s2.status === 403, "PUT /api/issuers/ISS-B/status as issuer_admin -> 403");
const s3 = await call("PUT", "/api/issuers/ISS-B/status", { body: stat });
ok(s3.status === 401, "PUT /api/issuers/ISS-B/status logged out -> 401");
// An unknown issuer id: the role check passes and the answer is 404, and no real issuer changes status.
const s4 = await call("PUT", "/api/issuers/ISS-NOPE/status", { cookie: cookies.schoolVerifier, body: stat });
ok(s4.status === 404, "PUT /api/issuers/:id/status as Verifier passes the role check", `status ${s4.status}`);
const profile = "/api/issuers/profile";
ok((await call("PUT", profile, { cookie: cookies.staff, body: { nui: "810000001" } })).status === 403, "staff cannot edit the school NUI");
ok((await call("PUT", profile, { cookie: cookies.schoolVerifier, body: { nui: "810000001" } })).status === 403, "Verifier cannot edit the school NUI");
ok((await call("PUT", profile, { cookie: cookies.admin, body: { nui: "123" } })).data?.error?.code === "invalid_nui", "school profile validates the NUI");
const a1 = await call("GET", "/api/audit", { cookie: cookies.staff });
ok(a1.status === 403, "GET /api/audit as staff -> 403");
const c1 = await call("POST", "/api/checks/bulk", { cookie: cookies.staff, body: { csv: "code,holder_name" } });
ok(c1.status === 403, "POST /api/checks/bulk as staff -> 403 (verifier only)");

const forged = await call("GET", "/api/me", { cookie: "ura_session=" + "a".repeat(43) });
ok(forged.status === 401, "a forged token -> 401");
const mockCookie = await call("GET", "/api/me", { cookie: "ura_session=mock:u-acc" });
ok(mockCookie.status === 401, "a mock cookie does not work in real mode -> 401");

const noCookiePage = await call("GET", "/issuer", { redirect: "manual" });
ok([307, 308].includes(noCookiePage.status) && noCookiePage.location.includes("/login"), "page /issuer without a cookie -> redirect to /login", noCookiePage.location);
const withCookiePage = await call("GET", "/issuer", { cookie: cookies.staff, redirect: "manual" });
ok(withCookiePage.status === 200, "page /issuer with a cookie -> 200");
const pub = await call("GET", "/api/public/records/URA-7K2M-9QXD");
ok(pub.status !== 401 && pub.status !== 403, "the public record never needs a login", `status ${pub.status}`);

for (const role of ["issuer_admin", "verifier", "accreditor", "issuer_staff"]) {
  const demo = await call("POST", "/api/auth/demo", { body: { role } });
  if (!DEMO) ok(demo.status === 404, "Demo login disabled for " + role);
  else if (role === "issuer_admin" || role === "verifier" || role === "accreditor")
    ok(demo.status === 200 && demo.data?.role === role && !!sessionOf(demo), "Public demo login for " + role);
  else ok(demo.status === 400 && !sessionOf(demo), "Password sign-in required for " + role);
}

const out = await call("POST", "/api/auth/logout", { cookie: cookies.employer });
ok(out.status === 200, "logout -> 200");
const after = await call("GET", "/api/me", { cookie: cookies.employer });
ok(after.status === 401, "the old cookie stops working after logout (session row deleted)");

console.log(failed === 0 ? "\nPASS: all auth checks passed" : `\nFAIL: ${failed} check(s) failed`);
process.exit(failed === 0 ? 0 : 1);
