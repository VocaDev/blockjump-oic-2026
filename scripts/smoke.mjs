#!/usr/bin/env node
// A10 smoke test: is the whole stack up and honest? Run after `docker compose up -d --build`.
//   node scripts/smoke.mjs        (env: BASE_URL=http://localhost:3000 RPC_URL=http://localhost:8545)
import { BASE, call, done, login, ok, rpc, sha, verify, waitFor } from "./lib.mjs";

ok(await waitFor(BASE + "/v"), "web answers /v", BASE);
ok((await call("GET", "/v/MOCK-VALID")).status === 200, "public verify page needs no login");
ok([307, 308].includes((await call("GET", "/issuer")).status), "staff pages redirect to /login when logged out");

const chainId = parseInt(await rpc("eth_chainId"), 16);
ok(Number.isInteger(chainId), "chain answers eth_chainId", String(chainId));
const proxied = await call("POST", "/api/rpc", { body: { jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] } });
ok(proxied.status === 200 && parseInt(proxied.data?.result, 16) === chainId, "/api/rpc pass-through answers");
ok((await call("POST", "/api/rpc", { body: { method: "eth_sendRawTransaction", params: ["0x00"] } })).status === 400, "/api/rpc refuses writes");

const admin = await login("admin@college-a.demo");
const adminC = await login("admin@college-c.demo");
const profileC = await call("GET", "/api/issuers/profile", { cookie: adminC });
ok(profileC.status === 200 && profileC.data?.issuerId === "ISS-C" && profileC.data?.nui === "810000003" && profileC.data?.status === "verified" && !profileC.data?.accreditation,
  "College C has a verified profile and registered NUI");
ok((await call("GET", "/s/ISS-C")).status === 200, "public College C page opens with no login");
const certs = (await call("GET", "/api/certs", { cookie: admin })).data ?? [];
ok(Array.isArray(certs) && certs.length >= 3, "seeded certificates listed for Demo College A", `${certs.length}`);
const c = certs.find((x) => x.status === "active" && x.version === 1);
if (c) {
  const rec = (await call("GET", `/api/public/records/${c.code}`)).data;
  ok(rec?.cert?.versions?.length === 1, "public record returns the exact TAR bytes", c.code);
  const v = verify(c.code);
  ok(v.ok && v.verdict === "valid" && v.chainOk, "engine: SHA-256(record) = chain checksum → valid", JSON.stringify(v).slice(0, 160));
  const pdf = await call("GET", `/api/certs/${c.code}/pdf`, { cookie: admin });
  const pdf2 = await call("GET", `/api/certs/${c.code}/pdf`, { cookie: admin });
  ok(pdf.status === 200 && pdf.buf.subarray(0, 4).toString() === "%PDF" && sha(pdf.buf) === sha(pdf2.buf), "PDF downloads, same bytes twice (review focus 1)");
  ok(JSON.parse(rec.cert.versions[0].raw).pdfSha256 === sha(pdf.buf), "PDF hash = pdfSha256 in the TAR");
}
const unknown = verify("URA-ZZZZ-2222");
ok(unknown.ok && unknown.verdict === "forged", "unknown code → forged");
done("smoke");
