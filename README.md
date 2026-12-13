# Diplomark: certificates anyone can check with one scan (BlockJump OIC 2026, C1)

An issuer records each certificate as a TAR on the **Compellio Registry**; anyone checks it by QR or code, with no account.
The browser re-computes SHA-256 of the exact record bytes and compares them with `getChecksum()` read from the chain,
and also checks "valid on the day" against a versioned issuer-accreditation TAR.

*Diplomark was called Ura until 13 Dec 2026. Certificate codes are `DPM-XXXX-XXXX`; codes issued under the old name (`URA-XXXX-XXXX`) still verify. Internal names (`URA_*` environment variables, database and compose names, the Registry profile types) keep the old spelling on purpose.*

## Run it (judges)

Needs Docker (Compose v2.24+) and Node 22 (only for the tests). About 5–10 minutes on a fresh clone.

```bash
git clone https://github.com/VocaDev/blockjump-oic-2026.git diplomark && cd diplomark   # private repo: sign in with the account we gave access to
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
CI (`.github/workflows/smoke.yml`) runs all of these on every push.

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
| Public verify `/v/[code]`: browser re-hashes every version, reads `totalVersions`, `getChecksum`, `owner` and the `Updated` event block time; 5 verdicts (valid, changed, revoked, forged, not accredited on the day); PDF drop; Advanced panel; sq/en/de | **Works** (T1–T5) |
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
| Email delivery, SSO, API keys, webhooks, LMS connectors | **Not built** |

Personal data: names, birth dates and grades never go on chain. A certificate TAR holds `holderHash = SHA-256(salt|name|dob)` with a
random salt kept only in our database, and the PDF hash. All demo data is made up.

Code map: `web/lib/registry` (Registry client, write queue, read-back) · `web/lib/verify` (verdict engine) · `web/lib/tar` (TAR builders) ·
`web/lib/certs` (issue/revoke/correct/public record) · `web/lib/checks` (bulk check, audit) · `web/app/v` (public check) ·
`web/app/issuer`, `web/app/accreditor`, `web/app/employer` · `scripts/` (seed, smoke, story, export, secret scan) · plan: `docs/PLAN-MVP.md`.

Licence: MIT (`LICENSE`); third-party licences in `THIRD_PARTY_LICENSES.md`.

---

# Background: how we chose the idea (research notes)

## The competition: BlockJump Open Innovation Challenges 2026

**Status: Top 3: OraZero (C3), Diplomark (C1), Gjurma e Pronës (C3). Not locked. A new ideas round is in progress.**

**Mockups of the Top 3 (design canvas, open to anyone with the link):** [BlockJump Top 3 mockups](https://claude.ai/artifact/5MZzyMs5G4ssWaTg5h118V#page-dcb81aee8d83). Main screen and a second view for OraZero, Diplomark and Gjurma e Pronës. Demo data only.

Have an idea? Add a row to docs/ALL-IDEAS.md (status ⚪).

## What it is

BlockJump Open Innovation Challenges 2026 is a competition run by Kutia and Compellio for BlockJump graduates and university students in Kosovo. Teams build a working proof of concept on the Compellio Registry (a blockchain-anchored record store) and show a real user and a real buyer.

Official page: [kutia.net/block-jump-kosovo/open-innovation-challenges](https://kutia.net/block-jump-kosovo/open-innovation-challenges)

## The 3 challenges

| # | Challenge | Official line | Sector label |
|---|---|---|---|
| C1 | Verifiable digital diplomas | "Diplomas that any employer can check with one scan, in Kosovo and abroad." Also covers course certificates, accreditations, licences. | Public sector and academia |
| C2 | Digital product passport | "A digital record of a product's materials, origin and certificates, verifiable with one scan." | Industry |
| C3 | Cybersecurity | "Proving the integrity of software, data, logs or documents, and tracking assets and access in a tamper-evident way." | IT companies |

Briefs: [C1](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_1_-_Certifications_v1.2.pdf) · [C2](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_2_-_Digital_Product_Passports_v1.2.pdf) · [C3](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_3_-_Cybersecurity_v1.2.pdf)

Best option per challenge so far (details in [docs/PROMISING-IDEAS.md](docs/PROMISING-IDEAS.md) and [docs/RESEARCH.md](docs/RESEARCH.md)):

- **C1:** Diplomark, verifiable certificates (issuers register checked certificates; verifiers check them free).
- **C2:** none on the shortlist (Pastër is off).
- **C3:** OraZero (a cyber-incident clock for financial firms), then Gjurma e Pronës (land-document trail).

## Rules for all three

- **Deadline:** Sunday **13 Dec 2026, 23:59 CET**. Evaluation 14-16 Dec, Selection Day (online) 17 Dec, ceremony 18 Dec.
- **Deliverables (all three, or no score):**
  1. Report, max 4 pages, Compellio template.
  2. Code repo (public, or private with access for Compellio).
  3. 2-minute demo video.
- **Judging:**
  - **70%**: does it work, use the Registry API properly and match the report?
  - **30%**: real user and buyer, and a way to reach them.
  - No pitch score; AI earns nothing by itself.
- **Prizes per challenge:** EUR 1,500 / 800 / 400. One challenge per team (asked on the application form).
- **Team:** 2-5 people (or solo), Kosovo residents. The official page says "BlockJump graduates and university students in Kosovo"; the briefs name only "University of Prishtina students". Ask in Discord if in doubt.
- **Technical rule:** every PoC registers its records as TARs through the Compellio Registry API. See [docs/REGISTRY.md](docs/REGISTRY.md).

## How we decide

- Top 3 set 5 Dec; leaning C3; lock this weekend. See [docs/PROMISING-IDEAS.md](docs/PROMISING-IDEAS.md#how-we-decide).

## Open next steps

- [ ] Pick the challenge and the idea.
- [ ] Ask in Discord: is UMIB eligible? Do judges test the local or the hosted Registry? Can a team change challenge after applying? May we reuse earlier hackathon code?
- [ ] Day-1 Registry test (find, sd, DELETE, checksum, Shadownet, second key). See [docs/REGISTRY.md](docs/REGISTRY.md).
- [ ] Form the team (up to 5) and apply.
- [ ] Send letter-of-interest asks by Fri 27 Nov.

## Contents

| Doc | What is in it |
|---|---|
| [docs/STATUS-7-DEC.md](docs/STATUS-7-DEC.md) | **Start here (Albanian), 7 Dec evening:** Top 3 (Diplomark + CertiChain, device passport, cold chain), not locked; letter and expert status; next steps |
| [docs/PER-EKSPERTIN-7-DEC.md](docs/PER-EKSPERTIN-7-DEC.md) | Brief for the blockchain expert (Albanian): Diplomark as SaaS, how it works, security inside Diplomark, the UMIB letter, what we ask |
| [docs/IDEA-1-CERTIFICATE-SAAS.md](docs/IDEA-1-CERTIFICATE-SAAS.md) | The lead idea card: problem, product, Registry use, demo, limits |
| [docs/LANDSCAPE.md](docs/LANDSCAPE.md) | How certificates are protected in Kosovo and abroad, competitor prices, fraud stories |
| [docs/ALL-IDEAS.md](docs/ALL-IDEAS.md) | Every idea raised, one row each, with status (⚪ new · 🟢 promising · 🔴 dropped) |
| [docs/PROMISING-IDEAS.md](docs/PROMISING-IDEAS.md) | Top 3 + honorable mentions |
| [docs/REGISTRY.md](docs/REGISTRY.md) | What we must use: local Registry, endpoints, verification, Shadownet, BCBCTI, local-vs-docs gaps |
| [docs/RESEARCH.md](docs/RESEARCH.md) | Full research per track, with sources and scores |
| [docs/RESEARCH-6-DEC.md](docs/RESEARCH-6-DEC.md) | Decision research, 6 Dec: how we are judged, Registry changes, Top 3 compared, who could sign letters, Central Bank rules, new ideas |
| [docs/MARKET-TRENDS-6-DEC.md](docs/MARKET-TRENDS-6-DEC.md) | Market and trends, 6 Dec: blockchain in 2026, what pays, per-challenge gaps, Kosovo / Luxembourg / Germany, bets for 2027-2030, wording rules |
| [docs/COMPETITORS-6-DEC.md](docs/COMPETITORS-6-DEC.md) | Competitors, 6 Dec: 11 public rival repos per challenge, what nobody does, how to beat them, our Top 5 vs the field, questions for the organiser |
| [docs/TOP-5.md](docs/TOP-5.md) | Top 5 (Albanian), 7 Dec: OraZero leads (incident "black box", every law); Banesa në plan; new: Numërimi, Kilometrazhi, Konkursi i Vulosur; bench and removed ideas |
| [docs/REFLECTION-7-DEC.md](docs/REFLECTION-7-DEC.md) | Reflection, 7 Dec: the rules, C3 fit of each idea, what we learned, the idea journey, questions before locking |
| [docs/PLAN-MVP.md](docs/PLAN-MVP.md) | **The build plan to Sunday 23:59**: scope, API contract, data model, tasks per person (one GitHub issue each) |
| [docs/research/](docs/research/) | Raw research notes A-Y and Z5-Z18 (6-11 Dec) with sources and ✅/⚠️/❓ marks; checker files verify the researcher files |
| [docs/ORAZERO.md](docs/ORAZERO.md) | The OraZero plan (C3, bank incident clock) |

Marks used in all docs: ✅ source page or file was read. ⚠️ search summary only. ❓ not confirmed. Fraud cases are allegations unless stated.
