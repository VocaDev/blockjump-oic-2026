# Diplomark: certificates anyone can check with one scan (BlockJump OIC 2026, C1)

An issuer records each certificate as a TAR on the **Compellio Registry**; anyone checks it by QR or code, with no account.
The browser re-computes SHA-256 of the exact record bytes and compares them with `getChecksum()` read from the chain,
and also checks "valid on the day" against a versioned issuer-accreditation TAR.

**Demo video (under 2 minutes):** https://youtu.be/7kPXboXQRMQ

**Fastest way to try it:** the live demo, https://diplomark.onrender.com (Etherlink Shadownet; the free host sleeps, so the first visit can take a minute). On the sign-in page use the one-click demo buttons (school, employer, verifier); no password needed.

*Diplomark was called Ura until 13 Dec 2026. Certificate codes are `DPM-XXXX-XXXX`; codes issued under the old name (`URA-XXXX-XXXX`) still verify. Internal names (`URA_*` environment variables, database and compose names, the Registry profile types) keep the old spelling on purpose.*

## Run it (judges)

Needs Docker (Compose v2.24+) and Node 22 (only for the tests). About 5–10 minutes on a fresh clone.


```bash
git clone https://github.com/VocaDev/blockjump-oic-2026.git diplomark && cd diplomark   # if GitHub shows a 404, sign in with the account that was given access
docker compose up -d --build        # chain (Anvil), Registry (DCAP.Web v0.0.9), Postgres, web app, one-shot seed
docker compose logs seed            # prints the demo codes and the verdict each must show
```
**Port already taken?** Postgres uses 5432 on the host: if you already run one, start with `URA_DB_PORT=5433 docker compose up -d --build` (PowerShell: `$env:URA_DB_PORT=5433` first) and, for the tests below, set `DATABASE_URL=postgres://ura:ura@localhost:5433/ura`. The other host ports can be moved the same way: `URA_WEB_PORT` (3000), `URA_REGISTRY_PORT` (6060), `URA_CHAIN_PORT` (8545); the QR links and the browser's chain URL follow them (for the tests also set `BASE_URL=http://localhost:<port>` for the web port, `REGISTRY_URL=http://localhost:<port>` and `RPC_URL=http://localhost:<port>`; the scripts default to `BASE_URL=http://localhost:3000`). To see what holds a port: `netstat -ano | findstr :3000` (Windows, then `tasklist /FI "PID eq <pid>"`) or `lsof -i :3000` (macOS, Linux). `vitest` prints a loud `INTEGRATION TESTS SKIPPED` warning when the stack is not reachable; `npm run test:int` fails instead.
Open [local sign-in](http://localhost:3000/login) and choose **School or course** or **Employer**. Staff and accreditation accounts also support password sign-in. The local demo password is `demo1234`. Try a [class of ten and employer checks with sample files](docs/demo-files/README.md).

| Account | Role | Lands on |
|---|---|---|
| `admin@college-a.demo` / `staff@college-a.demo` | issuer admin / staff | `/issuer`: issue, revoke, correct, PDF with QR |
| `admin@college-b.demo` / `staff@college-b.demo` | issuer (Demo College B, suspended by the seed) | `/issuer` with a warning banner |
| `admin@college-c.demo` / `staff@college-c.demo` | issuer (Demo College C, verified but not accredited) | `/issuer`: issues like College A, without an accreditation badge |
| `accreditor@demo.ura` | accreditor | `/accreditor`: suspend / re-accredit an issuer |
| `hr@employer.demo` | employer (verifier) | `/employer`: bulk check from an Excel file, saved checks, activity log |

The public check needs no login: **http://localhost:3000/v** (type one of the codes printed by `docker compose logs seed`; they are random per clone, and lowercase with spaces such as `dpm ab12 cd34` is accepted; the older `URA-` codes work too) or scan a certificate's QR.
Registry Swagger: http://localhost:6060/swagger.

**Rate limits and `TRUSTED_PROXY_HOPS`.** Sign-in allows 5 wrong attempts per email and client address per 15 minutes, and 20 per email whatever the address (then `429`). The name check on `/v/<code>` is limited per code and address. The client address comes from `x-forwarded-for`, which is only trustworthy behind your own proxy: set `TRUSTED_PROXY_HOPS=1` behind one proxy (Render), and `0` when the web port is exposed directly (a client can then send any header; the limits fall back to per email and per code). Default: 1. See `.env.example`.

**School email verification.** A school proves it controls its website's domain with a code mailed to an address on that domain. The compose stack includes [Mailpit](https://mailpit.axllent.org), a local inbox: **open http://localhost:8025 to see the verification email** (nothing leaves your machine). Try it: sign in as `admin@college-b.demo` → Profile and settings → Website and email → enter `https://college-b.demo` and `office@college-b.demo` → *Send code* → read the code in Mailpit → type it in. The Verifier (`accreditor@demo.ura`) cannot verify or reinstate a school until its email is verified (the three demo colleges start verified). The domain rules are real: the email must be on the website's own domain or a subdomain, and Gmail, Outlook, Yahoo and other free mailboxes are refused. The app sends mail with one plain HTTP call (`MAIL_API_URL`, set to Mailpit's send API by compose; no mail library). A production deployment would point `sendMail()` in `web/lib/mail/send.ts` at any transactional email HTTP API; with no `MAIL_API_URL` the app tells the school that email sending is not set up. Move the inbox with `URA_MAIL_PORT`.

Tests (with the stack up):
```bash
(cd web && npm ci)
node scripts/smoke.mjs              # stack up, chain read, PDF deterministic, engine says valid/forged
node scripts/story.test.mjs         # the 6-step demo story, end to end (same as the video)
(cd web && npx vitest run && npm run test:int)   # unit + integration tests
node scripts/secret-scan.mjs        # no private key except the public Anvil test key
```
CI (`.github/workflows/smoke.yml`) runs all of these on every push. Last full run (commit 3e63d41): 377 unit tests and 43 integration tests passed, one optional test skipped.

> **Production: set `URA_KEY_ENCRYPTION_KEY`** (a random value of at least 32 characters). It encrypts every platform-held school signing key (a school that holds its own key has nothing on the server to encrypt).
> `docker compose` uses a public demo default; a production build without the variable refuses to sign.

**Hosted demo** (Tringa’s Render and Supabase accounts): see [the cloud setup](docs/HOSTED-DEMO.md). The full web app and the private Compellio Registry run on Render, and every QR points to the live verification page.

**Shadownet** (Etherlink testnet, chain 127823) instead of the local chain: put a funded key in `.env` as `SHADOWNET_PRIVATE_KEY`, then
`docker compose -f docker-compose.yml -f docker-compose.shadownet.yml up -d --build`. The demo video is filmed there.

## What works, what is mocked, what is not built

| Area | Status |
|---|---|
| Registry POST (issue) and PUT (revoke, correct, issuer status) with chain read-back after **every** write; a 201 alone is never success | **Works** (A4, A7) |
| `@context` profile TARs (issuer, certificate) registered by the seed and used by every record | **Works** (A5) |
| Deterministic certificate PDF with QR; its SHA-256 is in the certificate TAR (binds the grade, which never goes on chain) | **Works** (F2) |
| Public verify `/v/[code]`: browser re-hashes every version, reads `totalVersions`, `getChecksum`, `owner` and the `Updated` event block time; 6 verdicts (valid, changed, revoked, expired, forged, not accredited on the day); PDF drop; Advanced panel; sq/en (German strings exist, not switchable) | **Works** (T1–T5) |
| "Valid on the day": issuer status taken from the last ISSUER version recorded at or before the certificate's first version | **Works** (T2, seed B1/B2) |
| Login with seeded accounts, sessions in Postgres, 4 roles; demo-login buttons with `DEMO_MODE=1` | **Works** (A6) |
| Employer bulk check from Excel, spreadsheet, Word or PDF files (same engine on the server), name match, saved checks, audit log | **Works** (A8, T6) |
| Issuer bulk issue from an Excel or spreadsheet file (.xlsx or .csv) | **Works** (F6) |
| Evidence bundle download (`/api/bundle/:code`) and its check on `/v`; public index export for a hosted page (`scripts/export-public.mjs`) | **Works** (A11) |
| Read-only `/api/rpc` pass-through when an RPC blocks the browser (labelled "via Diplomark proxy") | **Works** |
| `NEXT_PUBLIC_API_MOCK=1`: the UI runs on JSON mocks with a pretend chain (yellow banner says so) | **Mocked**: development only, never in the demo |
| Accreditor identity: the demo regulator is us; one wallet signs all writes | **Mocked** (stated limit) |
| School signatures: each school has its own ECDSA P-256 key; its public key is published (versioned) in the ISSUER TAR's `organization_key`, every certificate version carries `issuerSig`, and `/v` checks it in the browser against the key in force when it was recorded ("Signed by the school") | **Works** |
| School holds its own key: Settings → "Hold the key on this device" makes an ECDSA P-256 key with WebCrypto in the school's browser, **non-extractable**, kept in IndexedDB; only the public key goes to the server, which publishes it as a new key version (`organization_key.custody: "school"`) in a new ISSUER TAR version. Issue, bulk and correction then return the exact payload; the browser signs it and the server checks the signature against the published key **before** writing. The server has no field for that private key and a DB CHECK refuses one | **Works** |
| Platform-held keys (`custody` absent = platform): for pilots and the demo schools A/B/C, the platform holds the key, AES-256-GCM-encrypted at rest | **Works** (pilot mode; `/v` and `/s/…` say "Key held by the platform (pilot)") |
| One Registry wallet (Compellio API) writes every TAR, for every school; the school is identified by its account and, on every record, by its own signature | **Works** (stated limit: for a school that holds its own key the platform cannot forge a certificate; it could still publish a *new* key for that school, which shows publicly as a new ISSUER version with a new key fingerprint) |
| Key rotation: platform → school custody (new key version; older certificates keep verifying against their own key version) | **Works** (a platform → platform rotation has no UI) |
| Registry DELETE and `/sd` (broken in v0.0.9) | **Not built** |
| School email verification: a code sent to an address on the school's own domain (free mailboxes refused). Local stack: Mailpit. The hosted demo has no mail provider; its seeded schools are pre-verified, and one setting (`MAIL_API_URL`) connects one | **Works** locally; not connected on the hosted demo |
| SSO, API keys, webhooks, LMS connectors | **Not built** |

Personal data: names, birth dates and grades never go on chain. A certificate TAR holds `holderHash = SHA-256(salt|name|dob)` with a
random salt kept only in our database, and the PDF hash. All demo data is made up.

Code map: `web/lib/registry` (Registry client, write queue, read-back) · `web/lib/verify` (verdict engine) · `web/lib/tar` (TAR builders) ·
`web/lib/certs` (issue/revoke/correct/public record) · `web/lib/checks` (bulk check, audit) · `web/app/v` (public check) ·
`web/app/issuer`, `web/app/accreditor`, `web/app/employer` · `scripts/` (seed, smoke, story, export, secret scan). How we use the Compellio Registry (API quirks, read-back rule): [docs/REGISTRY.md](docs/REGISTRY.md).

Licence: MIT (`LICENSE`); third-party licences in `THIRD_PARTY_LICENSES.md`.
