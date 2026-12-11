# Ura MVP Plan (BlockJump OIC 2026, C1): Fri 11 Dec → Sun 13 Dec 23:59 CET
**Ura: leading candidate, not locked.** `Ura` is a placeholder name: one find-replace when the new name lands.
> For agentic workers: run tasks with `executing-plans` (or `subagent-driven-development`). Every task row in §4 is a GitHub issue: copy title, owner, block, files, `Done when:`.

**Goal:** a working PoC where an issuer registers a certificate as a Compellio Registry TAR and anyone checks it by QR, including "valid on the day" against a versioned issuer-accreditation TAR.
**Architecture:** one repo `ura`; `docker compose up` starts the pinned Registry, a local chain, Postgres, the Next.js app and a one-shot seed. The browser recomputes SHA-256 of the exact TAR bytes and compares them with `getChecksum(v)` read from the chain.
**Stack:** Next.js 15 (TS, App Router, route handlers = API) · Postgres 16 · DCAP.Web `v0.0.9` · Anvil · viem · pdf-lib · qrcode · vitest. That is the whole dependency list. **Approved by Genti, 11 Dec** (the team knows React + TypeScript).
**Spec:** `docs/research/Z9`, `Z14`, `Z15 §6`, `Z16`, `docs/REGISTRY.md`, `docs/research/Z11 §4c`.

## How strict is this plan? (read this first)
**This plan is a guide, not a contract.** Times are targets, not deadlines; how you build inside your own folder is your call.

**Free to change, no need to ask:** the order of your own tasks, the time blocks, UI design and copy, component and file names inside your folder, small libraries for your part, swapping a task with a teammate (say so in the issue), cutting a NICE item, adding a better idea if your MUSTs are done.

**Fixed (these protect the submission):**
1. Tonight's go/no-go (#10): the Registry works and 3 versions read back from the chain.
2. Real Registry integration in the demo, no mocks at the end.
3. API contract (§2.1): change it only with a note in the issue so the other side knows.
4. Shared files (`package.json`, `layout.tsx`, `globals.css`, `middleware.ts`, `.env.example`) go through Arianit.
5. QR base URL fixed before the Shadownet seed (#16 before #28).
6. Report, video and repo exist; the report claims only what the build shows.
7. Working build pushed to `main` by **Sat 17:00**: Genti reviews, fixes and tests from then on; submit Sun by 23:00.

Behind schedule? Say it in the issue early; cut from the NICE list (§5) before touching a MUST.

## Global constraints
- Registry image `ghcr.io/compellio/dcap-web:v0.0.9` (tag exists on ghcr, checked 11 Dec); API on host port **6060**; record the image digest in `docker-compose.yml` on Fri. Pin Anvil and Postgres the same way.
- One Registry write at a time (in-process queue). After **every** POST/PUT: read `totalVersions()` and `getChecksum(n-1)` from the chain (chain versions start at 0, API at 1) and compare. A 201 alone is never success.
- TAR data: ASCII-only strings and integers, no floats; send canonical JSON (keys sorted recursively, no whitespace). No names, birth dates or grades on chain.
- No secrets in the repo: the Shadownet key goes in `.env` (gitignored); only the public Anvil key from DCAP.Web's compose is committed. Demo data is synthetic (`Demo College A`, `Arta K.`). Never "token", "mint" or "blockchain verified" in UI headlines (Z15 §7); chain data goes in an "Advanced" panel.
- Folder owners: Flutura owns `web/app/(auth)`, `web/app/issuer`, `web/app/accreditor`, `web/lib/pdf`. Tringa owns `web/app/v`, `web/app/employer`, `web/components/verdict`, `web/lib/verify` (her `VerifyResult` mocks live in `web/lib/verify/mock/`), `web/lib/i18n`, `web/lib/tar`. Arianit owns `web/app/api`, `web/lib/{api,registry,chain,auth,db}` (incl. `web/lib/api/mock/`), `db/`, `scripts/`, compose, CI and the shared files `web/package.json`, `web/app/layout.tsx`, `web/app/globals.css`, `web/middleware.ts`, `.env.example`. Nobody edits another person's files; to change one, open an issue for its owner.

## Review focus (each has a test in its owning task)
1. Downloading the same certificate PDF twice must hash the same (deterministic PDF, bytes stored in the DB): F2.
2. Registry `PUT` returns 201 but the chain write failed: the UI shows an error, never "issued/revoked": A4.
3. A code typed in lowercase or with spaces (`ura 7k2m 9qxd`) still resolves: T3.
4. Staff issue a certificate while the issuer is suspended: the app warns but allows it; verify says `not_accredited_on_day`: A5 seed + T5.
5. The chain RPC is unreachable from the browser: the page says "cannot reach the chain", never green: T2.

---
## 1. MVP scope
| IN (MUST) | OUT (cut, or one "roadmap" line in the report) |
|---|---|
| ISSUER TAR with status versions + CERT TAR with versions, profiles via `@context` | Per-issuer signing keys/JWS, key rotation (field present, not used: stated limit) |
| Issue one certificate → deterministic PDF with QR → POST → chain read-back | Recipient email delivery, LinkedIn share box, expiry/renewal emails |
| Revoke and correct = PUT with reason; v1 stays readable | DELETE, `/sd` (broken in v0.0.9; say so in the report) |
| Public verify `/v/[code]`: QR or code, PDF drop, 5 verdicts, Advanced panel | Magic links, invites, SSO, API keys, webhooks, LMS connectors |
| Accreditor panel: set issuer status (PUT ISSUER) | Issuer analytics, custom domain, importing other platforms' tokens |
| Login with seeded accounts, role column, demo-login buttons | Real accreditor identity (the demo regulator is us: say it on camera) |
| `docker compose up` + seed + smoke test + README for judges | A second Registry instance/wallet for the accreditor role |
| SHOULD: employer bulk CSV check, saved checks, audit log · Shadownet run · hosted verify on Vercel · evidence bundle · sq/en/de | NICE: issuer CSV bulk issue, offline `verify-bundle.mjs`, rate limit on the public endpoint |

**Demo story (the video follows it, and `scripts/story.test.mjs` asserts it):**
1. **Issue:** staff at Demo College A log in, issue a certificate to Arta K.; the PDF gets a QR (Registry POST, read back from the chain).
2. **QR:** an employer scans it on a phone: `/v/URA-…` opens with no login.
3. **Valid:** green "Valid: Demo College A was accredited on the day this was recorded"; Advanced panel: TAR id, v1, checksum = chain, block time, explorer link.
4. **Verdict changes:** a forger edits the grade in the PDF and drops it: red `forged` ("file does not match the record"). The issuer revokes another certificate (PUT v2): red `revoked` with reason and time; v1 still readable. A corrected one shows amber `changed`.
5. **Valid on the day:** the accreditor suspends Demo College B (ISSUER v2). Certificate B1 (recorded before) stays green with the line "issuer suspended since [time]"; B2 (recorded after) is red `not_accredited_on_day` although its hash matches.
6. **Bulk:** the employer logs in, uploads a 5-row CSV (code, holder name): per-row verdict + name match, saved check, audit log entry.

**Login:** MUST = seeded users (email + password, scrypt hash), sessions table, one `role` column (`accreditor`, `issuer_admin`, `issuer_staff`, `verifier`); staff can issue/revoke but not see the accreditation or staff pages. **Never login-gated:** the single check. **If auth slips past Sat 18:00:** `DEMO_MODE=1` shows four "log in as …" buttons and nothing else (README says so).

## 2. Architecture and stack
| Service (compose) | Image / source | Port | Job |
|---|---|---|---|
| `chain` | `ghcr.io/foundry-rs/foundry` (pinned), `anvil --state` | 8545 | local chain 31337 |
| `registry` | `ghcr.io/compellio/dcap-web:v0.0.9` | 6060→8080 | the Registry API; env `DCAP__PrivateKey/BlockchainUrl/BlockchainId` |
| `db` | `postgres:16-alpine` + `db/init.sql` | 5432 | orgs, users, certs, TAR index, checks, audit |
| `web` | `web/Dockerfile` (Next.js standalone) | 3000 | UI + `/api/*` |
| `seed` | `web` image, `node scripts/seed.mjs` | none | waits for the Registry, writes profiles, issuers and demo certs; no-op on rerun |

- **Shadownet:** `docker compose -f docker-compose.yml -f docker-compose.shadownet.yml up` points `registry` at `https://node.shadownet.etherlink.com` (chain 127823) with the key from `.env` and drops `chain`. Film the video there; local block times prove nothing.
- **Where the hash check runs (the browser):** `/v/[code]` calls `verifyCertificate()` (`web/lib/verify`) in a client component: (1) fetch `GET /api/public/records/:code` (exact TAR bytes per version, untrusted); (2) `crypto.subtle.digest('SHA-256', bytes)`; (3) viem reads `totalVersions()`, `getChecksum(n-1)` and the `Updated` log at the stored block number, straight from `NEXT_PUBLIC_RPC_URL`; (4) `decideVerdict()`. If the RPC blocks browser CORS, fall back to `/api/rpc` (pass-through) and show "chain read via Ura proxy" in Advanced. The bulk check runs the same module on the server.
- **Hosted URL for "abroad":** the same `web` deployed to Vercel with `HOSTED_VERIFY_ONLY=1` (only `/v/*` routes) and `RECORD_SOURCE=static`: `scripts/export-public.mjs` writes `web/public/public-index.json` (code → TAR bytes + block numbers; no names, nothing personal). The file is untrusted by design: every byte is re-hashed against Shadownet. QR base URL = `NEXT_PUBLIC_VERIFY_BASE`, fixed **before** the Shadownet seed because it is inside the hashed PDF. **Honest fallback:** if it fails, the report says "verify runs locally; the evidence bundle verifies against the public chain" and drops "abroad".

### 2.1 API contract (frozen Fri 19:30; mocks in `web/lib/api/mock/*.json`, switch `NEXT_PUBLIC_API_MOCK=1`)
```ts
type Role = "accreditor" | "issuer_admin" | "issuer_staff" | "verifier";
type Verdict = "valid" | "changed" | "revoked" | "forged" | "not_accredited_on_day";
type VersionBytes = { n: number; raw: string; blockNumber: number };   // raw = exact bytes of Registry /version/raw/{id}:{n}
type PublicRecord = { code: string; chainId: number; rpcUrl: string; explorerBase?: string;
  cert: { tarId: string; versions: VersionBytes[] }; issuer: { tarId: string; name: string; versions: VersionBytes[] } };
type CertSummary = { code: string; tarId: string; version: number; status: "active" | "revoked"; holderName: string;
  programme: string; issuedOn: string; verifyUrl: string; pdfUrl: string; readBack: boolean; warning?: string };
type IssuerSummary = { issuerId: string; tarId: string; name: string; status: "accredited" | "suspended" | "withdrawn"; version: number };
type VerifyResult = { verdict: Verdict; reasons: string[]; code: string; programme?: string; issuedOn?: string; recordedAt?: string;
  issuerName?: string; issuerStatusOnDay?: string; issuerStatusToday?: string; pdf: "match_latest" | "match_older" | "no_match" | "not_given";
  versions: { n: number; status: string; reason?: string; recordedAt: string; chainOk: boolean }[];
  chain: { chainId: number; certContract: string; explorerUrl?: string; viaProxy: boolean } };
type BulkRow = { row: number; code: string; holderName: string; verdict: Verdict | "error"; nameMatch: boolean | null; reasons: string[] };
type Me = { id: string; email: string; role: Role; orgId: string; orgName: string };
```
| Endpoint | Role | Body | Returns |
|---|---|---|---|
| `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/me` | any | `{email,password}` | `Me` (cookie `ura_session`) |
| `POST /api/auth/demo` (DEMO_MODE only) | none | `{role}` | `Me` |
| `GET /api/certs` · `POST /api/certs` | issuer_* | `{holderName,holderDob,programme,grade,issuedOn}` | `CertSummary[]` · `CertSummary` |
| `PUT /api/certs/:code` · `GET /api/certs/:code/pdf` | issuer_* | `{action:"revoke"\|"correct",reason,grade?}` | `CertSummary` · `application/pdf` |
| `GET /api/issuers` · `PUT /api/issuers/:issuerId/status` | accreditor (GET: any login) | `{status,effectiveFrom,accreditationRef}` | `IssuerSummary[]` · `IssuerSummary` |
| `GET /api/public/records/:code` · `GET /api/bundle/:code` | none | none | `PublicRecord` · same, as a download |
| `POST /api/checks/bulk` · `GET /api/checks` · `GET /api/checks/:id` | verifier | `{csv}` (`code,holder_name`) | `{checkId,rows:BulkRow[]}` · list · one |
| `GET /api/audit` | issuer_admin, verifier (own org) | none | `{at,actor,action,target}[]` |
Errors: `{error:{code,message}}` with 400/401/403/404/409/502 (502 = Registry or chain read-back failed).

## 3. Data model
**Profiles:** the seed POSTs two profile TARs (`ura-issuer-profile`, `ura-certificate-profile`; JSON-LD `@context` with `schema:` terms and `organization_key` as in DCAP.Web's README "Data initialization"). Every record sets `"@context": "<profile TAR id>"`, the README's own pattern.

**ISSUER TAR** (one per issuer; each status change = PUT):
```json
v1 {"@context":"urn:tar:eip155.31337:0xP1","type":"UraIssuer","issuerId":"ISS-B","name":"Demo College B","accreditationRef":"DEMO-ACC-2024-17","status":"accredited","effectiveFrom":"2024-09-01","organization_key":{"public_key":"not-used-in-poc","issued":"2026-12-12T00:00:00Z"},"keyVersion":1}
v2 {...same...,"status":"suspended","effectiveFrom":"2026-12-12","reason":"accreditation lapsed"}
```
**CERT TAR** (one per certificate; corrections and revocations = PUT):
```json
v1 {"@context":"urn:tar:eip155.31337:0xP2","type":"UraCertificate","code":"URA-7K2M-9QXD","issuerId":"ISS-A","issuerTar":"urn:tar:eip155.31337:0xI1","programme":"Nursing Assistant (Level 4)","issuedOn":"2026-12-12","holderHash":"sha256:9f1c…","pdfSha256":"3b7a…","status":"active","supersedes":0,"reason":""}
v2 {...same...,"status":"revoked","supersedes":1,"reason":"issued in error"}        // a correction: status "active", new pdfSha256, reason "grade corrected"
```
- `holderHash = SHA-256(salt + "|" + norm(name) + "|" + dob)`, 16-byte random salt per certificate, kept only in our DB. `norm` = NFD, strip accents, lowercase, collapse spaces (also used for the bulk name match). Grades never go on chain, not even hashed; the PDF hash binds them.
- Time = block time of the `Updated` event (the API has no timestamp). `issuedOn`/`effectiveFrom` are claims shown next to "recorded no later than"; verdicts use recorded time only.

**Verdict rules** (`decideVerdict(facts): VerifyResult`, first match wins):
| # | Verdict | Condition | Colour + line |
|---|---|---|---|
| 1 | `forged` | code unknown, or `totalVersions()`=0, or any version's SHA-256(raw) ≠ `getChecksum(n-1)`, or the dropped PDF matches no version | red: "not registered" / "record does not match the chain" / "file does not match" |
| 2 | `revoked` | latest version `status:"revoked"` | red: reason + recorded time; v1 readable |
| 3 | `not_accredited_on_day` | issuer status in the last ISSUER version with `blockNumber` ≤ the cert's v1 block is not `accredited` | red, even when the hash matches |
| 4 | `changed` | latest version > 1 (a correction), or the PDF matches only an older version | amber: "changed on [time]; earlier version readable" |
| 5 | `valid` | none of the above | green; add "issuer today: suspended since [time]" if today ≠ on the day |
QR alone checks the record; the PDF drop checks the paper too. The page says which one ran.

**Our DB (`db/init.sql`):**
| Table | Columns |
|---|---|
| `orgs` | `id, kind (issuer/employer/accreditor), name, issuer_id, issuer_tar_id, logo_url, colour` |
| `users` | `id, org_id, email unique, pass_hash, role, created_at` · `sessions(token pk, user_id, expires_at)` |
| `certificates` | `code pk, org_id, tar_id, holder_name, holder_dob, salt, programme, grade, issued_on, latest_version, status, pdf bytea` |
| `tar_versions` | `tar_id, n, raw text, sha256, block_number, read_back_ok, created_at` (our index: `find` is substring only) |
| `saved_checks` · `audit_log` | `id, user_id, created_at, input_csv, rows jsonb` · `id, at, user_id null, action (login/issue/revoke/correct/status/bulk_check/public_verify), target` |

## 4. Tasks (owner · block · files · `Done when:` · deps). Times CET.
**Fri evening (18:00–24:00)**
| ID: title | Owner | Files / area | Done when: | Deps |
|---|---|---|---|---|
| A1: Repo `ura`, Next scaffold, API types + mocks | Arianit | `web/`, `web/lib/api/{types,client}.ts`, `web/lib/api/mock/`, `.gitignore`, `.env.example` | private repo pushed by 19:30; `npm run dev` with mocks answers every §2.1 endpoint | none (stack approved by Genti, 11 Dec: team knows React + TypeScript) |
| A2: **GO/NO-GO: Registry + 3 versions read back from the chain** | Arianit | `docker-compose.yml`, `scripts/gonogo.mjs`, `web/lib/chain/{abi,client}.ts`, `fixtures/gonogo/` | by 23:30, `node scripts/gonogo.mjs` prints PASS: POST + 2 PUT → `totalVersions()`=3; SHA-256(`/version/raw/{id}:{n}`) = `getChecksum(n-1)` for n=1..3; 3 `Updated` block times; it also logs whether the POST checksum = SHA-256 of our sent bytes, a "ë" test and a `find` test | A1 |
| F0: Shadownet wallet + faucet | Flutura | `.env` on the filming laptop only (key handed to Arianit offline, never in chat or repo) | fresh wallet holds Shadownet coins (faucet is once per 24 h) | none |
| F1: Login page + issuer dashboard shell (mocks) | Flutura | `web/app/(auth)/login`, `web/app/issuer/page.tsx`, `web/app/issuer/layout.tsx` | mock login routes by role; certificate list renders; staff do not see "Accreditation"/"Staff" | A1 |
| F2: Deterministic certificate PDF + QR | Flutura | `web/lib/pdf/certificate.ts`: `renderCertificatePdf(input): Promise<Uint8Array>` | test: same input → identical bytes twice (fixed creation/mod dates); QR decodes to `verifyUrl`; org logo + colour | none |
| T0: TAR builders + canonical JSON | Tringa | `web/lib/tar/`: `canonical(obj): string`, `buildIssuerTar()`, `buildCertTar()`, `holderHash()`, `norm()` | vitest: key order shuffled → same string; output matches the §3 examples; non-ASCII value throws | A1 |
| T1: Verify page shell, 5 verdict cards (mocks) | Tringa | `web/app/v/[code]/`, `web/components/verdict/`, `web/lib/verify/mock/` | `/v/MOCK-VALID` … `/v/MOCK-NOTACC` render all 5 verdicts + Advanced panel at 375 px width | A1 |
| T1b: Vercel project + fixed QR base URL | Tringa | Vercel project (placeholder deploy of `web`), one line in `.env.example` via issue to Arianit | `https://<project>.vercel.app/v/MOCK-VALID` loads; `NEXT_PUBLIC_VERIFY_BASE` committed before A9 | A1 |

**Sat morning (09:00–13:00)**
| ID: title | Owner | Files / area | Done when: | Deps |
|---|---|---|---|---|
| A4: Registry client, write queue, read-back, TAR index | Arianit | `web/lib/registry/`, `web/lib/db/`, `db/init.sql` | `registry.int.test.ts`: post + put read back OK; with `chain` stopped, a PUT returns error 502, not success | A2 |
| A5: Profiles + seed (uses T0 builders, F2 PDFs) | Arianit | `scripts/seed.mjs` | on empty volumes: 2 profiles, issuers A (accredited), B (B1 → suspend → B2), 6 demo certs incl. 1 revoked, 1 corrected, 1 issued while suspended; rerun = no-op | A4, T0, F2 |
| F3: Issue form + revoke/correct dialog (mocks) | Flutura | `web/app/issuer/issue/`, `web/app/issuer/certs/[code]/` | issue shows code, PDF link, QR; revoke needs a reason; warning banner if the issuer is not accredited | F1 |
| T2: Verdict engine `decideVerdict` + `verifyCertificate` | Tringa | `web/lib/verify/` | vitest on A2 fixtures + hand-made cases: all 5 verdicts, PDF match_older, RPC down → error (never green) | A2 fixtures, A1 types |
| F4/T4: Report skeleton (Flutura) · video script skeleton (Tringa), 12:00–13:00 | Flutura, Tringa | `submission/report.md`, `submission/video-script.md` | template header table + 3 section headings + bullets from Z9/Z16; script = §1 story in 6 timed beats, ≤2:00 | none |

**Sat afternoon (13:00–18:00)**
| ID: title | Owner | Files / area | Done when: | Deps |
|---|---|---|---|---|
| A7 (first, 13:00–15:30): Certs, issuers and public-record API | Arianit | `web/app/api/{certs,issuers,public}/` | `POST /api/certs` → new TAR, `readBack:true`; revoke → v2 on chain; status PUT → ISSUER v+1; public record returns exact bytes. Until A6 lands, role comes from `DEMO_MODE` | A5 |
| A6 (then, 15:30–18:00): Auth, sessions, roles, DEMO_MODE | Arianit | `web/lib/auth/`, `web/app/api/auth/`, `web/middleware.ts` | 4 seeded users log in; staff get 403 on `PUT /api/issuers/:id/status`; demo buttons only when `DEMO_MODE=1` | A4 |
| F5: Wire issuer UI to the real API + accreditor panel | Flutura | `web/app/issuer/**`, `web/app/accreditor/` | issue in UI → TAR visible in Swagger (`:6060/swagger`) → PDF downloads; revoke and suspend work. **Mock fallback:** any endpoint not live by 16:00 stays on `NEXT_PUBLIC_API_MOCK=1` (`web/lib/api/mock/`) | A7, A6 |
| T5: Verify page on the real engine + PDF drop | Tringa | `web/app/v/[code]/`, `web/components/verdict/` | every seeded cert shows its expected verdict; an edited PDF → red; Advanced shows TAR id, versions, checksums, block times. **Mock fallback:** until A7's public record works, the engine runs on `fixtures/gonogo/` + `web/lib/verify/mock/` | T2, A7 |
| T3: i18n sq/en/de + code input | Tringa | `web/lib/i18n/*.json`, `web/app/v/page.tsx` | language switch changes every string; `ura 7k2m 9qxd` resolves to `URA-7K2M-9QXD` | T1 |

**Sat evening (18:00–23:30)**
| ID: title | Owner | Files / area | Done when: | Deps |
|---|---|---|---|---|
| A8: Bulk check API, saved checks, audit log | Arianit | `web/app/api/{checks,audit}/` | 5-row CSV → 5 `BulkRow` with `nameMatch`; check saved; audit rows for login/issue/revoke/status/check | A7, T2 |
| A9: Shadownet run | Arianit | `docker-compose.shadownet.yml`, `.env.example` | seed runs on 127823; verify shows real block times; explorer link opens; write costs noted for the report | F0, T1b, A7 |
| F6: Issuer CSV bulk issue (NICE, first cut) | Flutura | `web/app/issuer/bulk/` | 5-row CSV preview → issued one by one via `POST /api/certs`; per-row errors | F5 |
| T6: Employer bulk check, history, audit view | Tringa | `web/app/employer/` | upload CSV → per-row table + CSV export; history list; audit list | A8 |
| D1: Dry run #1 of the 6-step story, 21:30–22:30 | Tringa (Flutura joins) | GitHub issues | every failing beat is an issue with an owner | all above |
| B1: Buffer, D1 bug fixes, 22:30–23:30 | each issue's owner | own folders | D1 issues closed or moved to Sun 09:00 with a note | D1 |

**Sun morning (09:00–13:00)** (13:00 frontend freeze for Flutura and Tringa)
| ID: title | Owner | Files / area | Done when: | Deps |
|---|---|---|---|---|
| A11 (first, 09:00–10:30): Public index export + evidence bundle | Arianit | `scripts/export-public.mjs`, `web/app/api/bundle/` | `public-index.json` has no names; a bundle download verifies on `/v` in static mode | A9 |
| A10 (then, 10:30–13:00): Smoke test, story test, CI, README for judges | Arianit | `scripts/smoke.mjs`, `scripts/story.test.mjs`, `.github/workflows/smoke.yml`, `README.md` | CI green; Flutura runs README steps from a fresh clone in ≤15 min; README has a Works / Mocked / Not built table. If time slips, `story.test` shrinks to a smoke subset (steps 1–3) | A9 |
| T7: Hosted verify on Vercel | Tringa | the T1b project; `HOSTED_VERIFY_ONLY` redirect in `web/middleware.ts` by issue to Arianit | a phone on mobile data scans a Shadownet demo QR → correct verdict; the URL goes in the report | A11, T1b |
| F7: Polish: branding, empty states, phone width | Flutura | own folders | no console errors on issuer/accreditor pages at 375 px; D1 issues closed | D1 |

**Sun afternoon (13:00–20:00)**
| ID: title | Owner | Files / area | Done when: | Deps |
|---|---|---|---|---|
| F8: Report on the official template (draft with Claude Code from this plan + Z9/Z14/Z16) | Flutura | `submission/report.docx` → PDF | ≤4 pages; header table filled; §1 (70%) every claim visible in repo or video; §2–3 (30%) user, buyer, market, reach, impact metric; limits paragraph | A10 |
| T8: 2-min video on Shadownet | Tringa | `submission/video.mp4` + unlisted upload | ≤2:00; shows the 6 steps + Advanced panel; says "the demo regulator is us; one wallet signs all writes" | A9, T7 |
| A12: Fixes, secret scan, repo access | Arianit | whole repo | no key matching `0x[0-9a-f]{64}` except the public Anvil key; `.env` untracked; Compellio access or public repo | A10 |
| G1: **Review, fix and test from Sat 17:00** | Genti | read-only | checklist below passes, or issues filed with owners | F8 draft, T8 cut, A10 |
| **20:00 freeze.** 21:00 fresh-clone run (Arianit). **22:00 go/no-go to submit (Genti).** **23:00 submit.** | | | | |

**Genti's review checklist (G1):** fresh clone → `docker compose up` → the 6 story steps work · smoke CI green · report ≤4 pages, 3 sections, no claim missing from the build · video ≤2:00 and matches the report · README run steps work · no secrets, no real names, no rival names in the repo · repo link + access works · submission channel known.

## 5. Risks and fallbacks
| Risk | Early sign | Fallback | Owner |
|---|---|---|---|
| Registry won't write or hashes never match | A2 not PASS at 23:30 Fri | hash the Registry's `/version/raw` bytes (we verify those anyway); try `v0.0.8`; ask Discord Sat 09:00. There is no plan B to the Registry: it is mandatory | Arianit |
| Shadownet down, faucet empty, or v0.0.9 fails there | A9 not done Sat 23:00 | film on local chain 31337 and say plainly "local chain, block times are ours"; keep Shadownet in "roadmap" | Arianit |
| Auth eats time | A6 not done Sat 18:00 | `DEMO_MODE=1` buttons only; report says "seeded demo login" | Arianit |
| Hosted URL fails (CORS, Vercel, RPC limits) | T7 not done Sun 12:00 | `/api/rpc` proxy, labelled; else drop "abroad" from the report, keep the evidence bundle | Tringa |
| Out of time | any MUST open Sun 13:00 | cut in this order: F6 bulk issue → offline bundle script → de/sq (keep en) → T6/A8 bulk check → T7 hosted → A9 Shadownet. **Never cut:** Registry POST/PUT/GET + read-back, browser recompute, 5 verdicts, `docker compose up`, report, video, repo | Genti decides at 22:00 |

**If A8/T6 are cut:** remove story step 6 from §1, from `scripts/story.test.mjs`, from the video script and from the report (owners: Arianit, Tringa, Flutura).

## 6. Submission checklist (Z16 rows)
| Z16 row | Item | Owner | Done when: |
|---|---|---|---|
| 1 | Team of 2–5 (four names on the form) | Genti (admin) | form lists Genti, Flutura, Tringa, Arianit |
| 2 | Every member is a registered Kosovo resident | Genti (admin) | all four confirm before the tick-box |
| 3, 5 | UMIB eligibility asked on Discord; application form sent as C1, receipt kept | Genti (admin, not build) | answer or receipt saved by Sat 12:00 |
| 4 | No member on another team | Genti | all four confirm |
| 6, 7, 10 | Registry POST/PUT/GET/version + `getChecksum` read-back used and shown | Arianit | smoke + story tests green |
| 8 | `@context` profiles registered and used | Arianit | seed log shows 2 profile TAR ids |
| 9 | One write at a time | Arianit | queue test in A4 |
| 11 | Shadownet run (or plain "local chain" line) | Arianit | A9 done or the line is in the report |
| 12, 28 | No secrets; LICENSE; third-party licences listed; Registry called over HTTP only | Arianit | A12 passes |
| 13, 19 | Report ≤4 pages, template, 3 sections, matches the build | Flutura | PDF exported, Genti review passed |
| 14 | Clean code repo `ura`; private + Compellio access, or public | Arianit | link opens logged out (or invite accepted) |
| 15 | Video ≤2:00, URL + file | Tringa | unlisted link plays logged out |
| 16 | Submission channel | Genti (admin) | answer on Discord by Sat 12:00; else email the organisers Sat 12:00 |
| 20 | UMIB letter of interest (Erzen: requested, not received) | Genti | letter in hand; else the report says "email of 26 Nov", never "letter" |
| 21–23 | Market size with sources, 3 dated reach steps, one impact metric | Flutura | in report §2–3 |
| 26 | Hosted verify URL or "abroad" dropped | Tringa | T7 done or wording removed |
| 29 | Data paragraph (salted hashes, names off chain, synthetic demo data) | Flutura | in report |
| 31 | Hosted demo and Shadownet records stay up until 18 Dec; team reachable 14–17 Dec | Tringa, Arianit | Vercel project not paused |
| 32 | Report + repo + video + Registry integration all present | Genti | 22:00 go/no-go says yes |
