#!/usr/bin/env node
// School email verification against the running stack: the code arrives in Mailpit (the compose inbox), the school types
// it, and the Verifier cannot verify the school before that. Run after `docker compose up -d --build`.
//   node scripts/mail.test.mjs      (env: BASE_URL=http://localhost:3000  MAILPIT_URL=http://localhost:8025)
// Uses College B (suspended by the seed): its email is replaced and proved again; its status is never changed.
// Codes are rate limited per school (1 a minute, 5 an hour), so do not run this more than a few times an hour.
import { BASE, call, done, login, ok, waitFor } from "./lib.mjs";

const MAIL = process.env.MAILPIT_URL ?? "http://localhost:8025";
ok(await waitFor(BASE + "/v"), "web answers /v", BASE);
ok(await waitFor(MAIL + "/api/v1/info", 60), "Mailpit answers", MAIL);

const admin = await login("admin@college-b.demo");
const verifier = await login("accreditor@demo.ura");
const send = (website, email) => call("POST", "/api/issuers/profile/email", { cookie: admin, body: { website, email } });
const site = "https://college-b.demo";
const addr = "office@college-b.demo";

// rules: refused before anything is sent
const refusedWith = async (label, r, code) => ok(r.status === 400 && r.data?.error?.code === code, label, `${r.status} ${r.data?.error?.code}`);
await refusedWith("free mailbox refused", await send(site, "principal@gmail.com"), "free_mail");
await refusedWith("another domain refused", await send(site, "office@college-a.demo"), "domain_mismatch");
await refusedWith("lookalike domain refused", await send(site, "office@college-b.demo.evil.com"), "domain_mismatch");
const taken = await send("https://college-a.demo", "office@college-a.demo");
ok(taken.status === 409 && taken.data?.error?.code === "domain_taken", "a domain another school verified is refused", `${taken.status} ${taken.data?.error?.code}`);
await refusedWith("a public suffix as website refused", await send("https://co.uk", "x@attacker.co.uk"), "invalid_website");
await refusedWith("plain http website refused", await send("http://college-b.demo", addr), "invalid_website");
ok((await call("POST", "/api/issuers/profile/email", { cookie: await login("staff@college-b.demo"), body: { website: site, email: addr } })).status === 403, "staff cannot change the school email");

// send
await fetch(MAIL + "/api/v1/messages", { method: "DELETE" });
const sent = await send(site, addr);
if (sent.status === 429) { console.log("rate limited from an earlier run: wait a minute (or an hour after 5 runs) and run again"); process.exit(1); }
ok(sent.status === 200 && sent.data?.emailVerified === false && sent.data?.contactEmail === addr, "send code: school saved, not verified yet", `${sent.status}`);
ok((await send(site, addr)).status === 429, "second code within a minute is rate limited");

// the mail in Mailpit
let msg;
for (let i = 0; i < 20 && !msg; i++) {
  const list = await (await fetch(MAIL + "/api/v1/messages")).json();
  msg = list.messages?.find((m) => m.To?.some((t) => t.Address === addr));
  if (!msg) await new Promise((r) => setTimeout(r, 500));
}
ok(!!msg, "the code mail reached Mailpit", msg?.Subject ?? "");
const text = msg ? (await (await fetch(`${MAIL}/api/v1/message/${msg.ID}`)).json()).Text ?? "" : "";
const code = /\b(\d{6})\b/.exec(text)?.[1];
ok(!!code, "the mail carries a 6-digit code");

// the Verifier cannot verify before the email is proved
const list = await call("GET", "/api/issuers", { cookie: verifier });
const b = list.data?.find((i) => i.issuerId === "ISS-B");
ok(b && b.emailVerified === false && !b.emailDomain && !("contactEmail" in b), "Verifier sees: email not verified, no address");
const today = new Date().toISOString().slice(0, 10);
const blocked = await call("PUT", "/api/issuers/ISS-B/status", { cookie: verifier, body: { status: "verified", effectiveFrom: today } });
ok(blocked.status === 409 && blocked.data?.error?.code === "email_not_verified", "Verifier cannot verify the school without a verified email", `${blocked.status} ${blocked.data?.error?.code}`);

// type the code
const wrong = await call("POST", "/api/issuers/profile/email/verify", { cookie: admin, body: { code: code === "000000" ? "000001" : "000000" } });
ok(wrong.status === 400 && wrong.data?.error?.code === "wrong_code" && /4 tries left/.test(wrong.data?.error?.message), "a wrong code is refused and says how many tries are left", wrong.data?.error?.message);
const good = await call("POST", "/api/issuers/profile/email/verify", { cookie: admin, body: { code } });
ok(good.status === 200 && good.data?.emailVerified === true && good.data?.emailDomain === "college-b.demo", "the right code verifies the email", `${good.status}`);
ok((await call("POST", "/api/issuers/profile/email/verify", { cookie: admin, body: { code } })).status === 200, "typing it again changes nothing");

// who sees what
const after = (await call("GET", "/api/issuers", { cookie: verifier })).data?.find((i) => i.issuerId === "ISS-B");
ok(after?.emailVerified === true && after?.emailDomain === "college-b.demo" && !("contactEmail" in after), "Verifier sees: Email verified: @college-b.demo (domain only)");
const page = await call("GET", "/s/ISS-B");
ok(page.status === 200 && page.buf.toString().includes("college-b.demo") && !page.buf.toString().includes(addr), "public school page shows the domain, never the address");
done("mail");
