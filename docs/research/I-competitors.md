# I. Competitor scan, BlockJump OIC 2026 (as of Sun 6 Dec 2026, ~18:45 UTC)

Legend: ✅ seen in code/README via `gh api` (read-only, nothing cloned or run). ⚠️ inferred.
People: GitHub handles only. Repo URL = `github.com/<owner>/<repo>`; paths are inside that repo.

## 0. Coverage and method

- **11 public repos total** (10 known/new on-track + 1 off-track). C1 = 5, C2 = 3, C3 = 2, off-track = 1.
- **New since the known list:** only `Bleri123/sentinelproof` (C3, strong). Found by repo search "blockjump" and "compellio" (both match its description/README). Created 5 Dec, pushed 6 Dec.
- **Forks:** `gh api repos/compellio/{DCAP.Web,bcbcti,dcap-asset-explorer}/forks` all returned an empty list, and `forks_count` is 0 for all three ✅. Forks are not how teams are using the Registry (they pull `ghcr.io/compellio/dcap-web`, see vertetify/trimiiss).
- **Searches run:** repo search ("blockjump", "block jump", "compellio", "bcbcti", "Kutia", "Shadownet", "Etherlink", "TAR receipt", "Open Innovation Challenge", "digital product passport", "verifiable credentials/diploma", Albanian terms) with `created:>2026-11-01` and `pushed:>2026-11-15`. Code search for `urn:tar:eip155`, `api/v1/TAR`, `ghcr.io/compellio/dcap-web`, `DCAP__PrivateKey`, `bcbcti`, `x_bcbcti`, `compellio`. Albanian terms ("pasaport digjitale", "certifikat", "sfida") returned zero repos.
- **Web search** (2 queries, LinkedIn/Instagram angle): nothing on BlockJump 2026 teams. Only an old Telegrafi scholarship article (2025). No team posts visible.
- **Blind spot:** private repos and anything not yet indexed are invisible. Every team that hid its repo is missing here. Expect more than 11 submissions.
- Owners' other repos (checked with `users/<u>/repos`): no other BlockJump repos. `drini08/Sentinel` is an unrelated SCADA project.
- **Name collision (flag, no action):** the trimiiss C3 project carries a name that is on the NDA do-not-name list. I do not write it in this file. Refer to it as "the trimiiss C3 repo".

### Organiser facts that leaked through rivals' docs (⚠️ their reading, not verified by me)
- Deadline 13 Dec 23:59 CET. Evaluation 14-16 Dec, Selection Day 17 Dec (online), awards 18 Dec ✅ `ertihoxha5/vertetify` docs/challenge.md.
- Same file says: organiser email of 24 Nov confirms individual participation and master's-student eligibility for registered Kosovo residents; one team per person, one challenge per team ⚠️ (it is their email, check ours).
- "Organizer confirmation on 24 November: Challenge 1 uses DCAP.Web and its local pre-funded chain. No external API credential. BCBCTI, STIX, TAXII belong to Challenge 3." ✅ docs/integrations/compellio.md. So local Anvil is accepted for C1; Shadownet is a bonus, not a requirement.
- Registry update bug fixed in DCAP.Web v0.0.8; v0.0.9 is multi-arch. Three rivals pin `latest`/v0.0.9 ✅ (vertetify, Wisdom README, trimiiss README).

## 1. Challenge 1, Certifications (5 repos)

| Repo | Idea / buyer named? | Registry use | Maturity | Strengths / gaps |
|---|---|---|---|---|
| ertihoxha5/vertetify | Diploma, graduate shares 7-day link/QR, employer verifies without account. Buyer = registrar sponsor, HR; "no confirmed partners" ✅ docs/adoption.md | ✅ POST (commitment only, own TAR profile via `@context`), GET latest, GET `/version/{id}:1`, plus own `getChecksum(0)` eth_call. No PUT: diplomas immutable v1 (docs/integrations/compellio.md). Local Anvil 31337. No BCBCTI | 27 commits, 1 contrib, last 4 Dec. 20 backend tests, smoke script, CI. React+FastAPI+Postgres UI. **demo.mp4 (42.5 s) and report.pdf (1 page) committed** in docs/submission | **Strongest C1.** Privacy (only 4 fields shown), dispatcher queue, independent Foundry check, EN/SQ README, official-template mapping (docs/requirements.md). Gaps: no version/revocation on Registry (share-disable only), no accreditation ("needs separate evidence" ✅), no buyer interviews ("pending" ✅), report is 1 page |
| drini08/Wisdom | "Credential intelligence": issuer to graduate passport to employer verify, plus eligibility engine matching job requirements to credentials. Buyer generic (education, licensing, employment) ✅ DecisionUseCases.tsx | ✅ POST issue, **PUT revoke**, GET fresh + prior versions (README). Ed25519 issuer signature, issuer public key in its own TAR (docs/TRUST_MODEL.md). Local Anvil | 7 commits, 1 contrib, last 2 Dec. pytest (5 files) + vitest. Django + React, Vercel config. No video/report in repo | Closest to our Ura: separates integrity / issuer key / accreditation / holder / validity as separate checks. **Admits accreditation "Missing", institution identity "Unconfirmed"** ✅. Gaps: shared issuer key, demo profiles, no named buyer, no letter, no "valid on date", not submission-ready |
| donjetajashari05/blockjump-verifiable-diplomas | "DiplomaCheck": university issues, QR, employer re-hashes and compares | ✅ app/registry.py: POST, PUT (revoke), GET latest, GET `/version/{id}:{v}`, history list. JCS bytes. Local chain 31337 (scripts/start-registry.ps1) | 3 commits, 1 contrib, last commit 5 Dec. No tests. Flask templates. docs/report-notes.md empty, no video | Clean minimal use of all CRUD incl. revoke and history. Gaps: JSON file store, no tests, no buyer, thin README, nothing submitted yet, no on-chain read |
| ethanhunthere/sequent | Employer/student uploads a diploma PDF/scan, OCR reads fields, compares to registered proof. Fictional university. ✅ README (Albanian) | ✅ POST `/api/v1/TAR`, `/find` (recover lost response), GET version, contract `getChecksum(version-1)`. **Default `REGISTRY_MODE=local` = SQLite fake**, real mode is opt-in (registry.mjs) | 1 commit (27 Nov), 1 contrib. node tests incl. optional real-registry run. Report draft .docx and 1:55 video script, no video | Nice twist: verifies a *document copy*, not a link (OCR via Tesseract). Gaps: GitHub description says "student election certificates" but README is diplomas (stale ⚠️), no PUT/versions/revocation, no buyer evidence, 1 commit |
| albiosbeqiraj-cmd/fiek-verify | Workshop certificates, PDF + QR + hash | ✅ docs/registry-smoke-test.md: POST/GET passed on Anvil; **all app/*.py files are 0 bytes** | 2 commits, last 28 Nov, 1 contrib (README names 2 people). Docs say "application integration is pending" | Skeleton only. Pinned image digests, restart-persistence test. Not a threat unless they sprint |

**C1 verdict.** Vertetify is the one to beat. Wisdom is the closest idea. Three of five are thin.

## 2. Challenge 2, Digital product passport (3 repos)

| Repo | Idea / buyer named? | Registry use | Maturity | Strengths / gaps |
|---|---|---|---|---|
| ledionnezirii/veritrace | EV battery passport, lifecycle, second life, recycler. Buyer = used-EV buyer, importers/dealers; "Still needed: 2-3 real businesses, ideally written interest" ✅ docs/market-research.md | ✅ POST, PUT per lifecycle event, GET, GET version, `POST /find`; own TAR profile; browser-side `getChecksum(n-1)` + `totalVersions()`; **Etherlink Shadownet switch** (`network.sh testnet`) with explorer links; Anvil default. 22 anchored versions on testnet | 32 commits (4-5 Dec), 1 contrib. **21 Playwright e2e checks**, polished README, screenshots, EN/SQ, QR label, listing badge, certificate, public JSON API. No video link in README | **Strongest across all tracks on engineering.** Has Registry-gotchas doc (docs/compellio-notes.md). Gaps: no named buyer or LOI, demo "Acting as" switch is not auth, single Registry wallet so on-chain proves integrity not author (they say so), no video/report link yet |
| diellav/cell-trace-3d | Light-mobility battery passport, 3D Three.js explorer, inspection/repair as new versions. Buyer = one manufacturer + one service/recycler partner (unnamed) ✅ README | ✅ POST, GET, PUT, GET version + `/version/raw` with checksum compare (backend/registry/client.js). Local Anvil | 10 commits, **3 contribs**, last 5 Dec. Unit tests (3 files) + smoke scripts. Postgres users/roles. No video/report in repo | Team of 3, role-based access, demo catalog import, defect traceability. Gaps: 3D is visual not trust, no named buyer, no on-chain read by verifier, local only |
| BlineraSallahu/kosovawood-dpp | Furniture/timber DPP for EU export (ESPR/EUDR), manufacturer, buyer/customs, recycler tabs | ✅ app/api/tar/route.js: POST, GET, GET version, PUT with **fallback that creates a new TAR if PUT fails**, which breaks version history. Local, no on-chain read | 2 commits (30 Nov-1 Dec), 1 contrib. No tests, no docs, README short | Real Kosovo sector (Viti, Ferizaj, Gjilan). Gaps: hardcoded `euCompliance: "EUDR & ESPR Verified"` (a claim, not a check ✅), no evidence files, no buyer named, no video |

## 3. Challenge 3, Cybersecurity (2 repos on-track, plus 1 off-track)

| Repo | Idea / buyer named? | Registry use | Maturity | Strengths / gaps |
|---|---|---|---|---|
| trimiiss/Challenge_3_Cyber | Tamper-evident audit log for Postgres/Supabase: Merkle root anchored every minute as a new TAR version; demo = university grades DB. Buyer = CTO/CISO of 20-250 person SaaS/IT firms; pricing tiers, bottom-up €10-14k ARR ✅ docs/adoption-plan.md | ✅ POST, PUT per checkpoint, GET; direct-chain fallback; **live on Etherlink Shadownet: 60 checkpoints, one TAR, explorer link, 844,020 gas/push measured** ✅ README. **BCBCTI as output:** every alert published as a STIX 2.1 incident via TAXII, then `verify-cti` checks it from chain (apps/log-server/src/cti.ts) | 24 commits (19 Nov-2 Dec), 1 contrib. Monorepo, CI, Merkle tests with 196 transparency-dev vectors, 8 scripted insider attacks + e2e, browser verifier (single HTML). **Report PDF in repo (docs/report/)**, demo video "link added at submission" | **Strongest C3 on tech and cost story.** Cites the Central Bank of Kosovo ICT regulation (2024) and Law 08/L-173 as buying drivers. Gaps: **outreach tracker and §10 "Validation" table are empty** ✅ (no calls, no LOI), buyer is IT firms not banks, anchoring = batch Merkle not time-of-event, no incident/deadline concept |
| Bleri123/sentinelproof (**new**) | "SentinelProof", Team ZeroTrust, University "Isa Boletini" Mitrovica (same uni as us ⚠️). Browser SHA-256 of documents, release manifests, audit logs; register as TAR; verify a file; detect older version, forged registry record | ✅ lib/registry.ts: POST, PUT (versions), GET, GET version, serial queue. Independent proof in lib/proof.ts (JCS+SHA-256 vs `getChecksum`). **Local Anvil only** ("Runs on a local blockchain"). No BCBCTI/STIX in README or file tree ✅ | **64 commits, 3 contribs, 57 PRs, CI**, last 6 Dec. Vitest + 20 e2e checks, threat model (8 attacks), insider-tamper demo, Docker one-command, **4-page report PDF + <2-min video (Drive link)** in README | **Most submission-ready C3 package.** Only rival with **one real interview** (HVAC firm: conditional "would try after growth", docs/adoption-notes.md). Gaps: generic buyer, no regulated customer, no Shadownet, no BCBCTI, interest is conditional |
| yllkakukalaj04/hotel-blockchain (off-track) | "Konak" hotel booking, each booking = TAR, reception verifies | ✅ Edge Function POSTs `COMPELLIO_BASE_URL/api/v1/TAR` with a session key and **deploys the TAR contract itself on Polygon Amoy** | 17 commits, 1 contrib, last 29 Nov, Supabase + React | Does not map to C1/C2/C3 (no BlockJump text in README ✅). Not a rival for us; likely a mis-fit |

## 4. Synthesis per challenge

### C1 Certifications
1. **Everyone does:** issuer posts a hash or commitment to `POST /api/v1/TAR`, gets a TAR ID, shows QR/link, verifier re-hashes (JCS + SHA-256) and compares, fictional university, local Anvil. 2 of 5 use PUT (revoke), 2 of 5 read the contract directly.
2. **Nobody does:** (a) "was it valid on date X", read from version history with timestamps; (b) issuer accreditation as its own TAR with its own versions and expiry (vertetify and Wisdom both write "missing" in their docs); (c) a signed LOI or any real employer/registrar call; (d) Shadownet; (e) a foreign-employer or diaspora use case; (f) anyone using `/find`+version history for an employer-side batch check.
3. **To beat all of them:**
   1. Run on Shadownet and put explorer links in the report. Nobody in C1 does. (Bonus only, since the organiser accepts local per docs/integrations/compellio.md.)
   2. Use the whole API: POST, PUT, GET, GET `/version/{id}:{n}`, `/find`, plus own `getChecksum(n-1)` and `totalVersions()` check. Only vertetify and sequent read the contract.
   3. Ship "valid on that date" and issuer accreditation as working, tested features. They are the two gaps rivals admit.
   4. Get real evidence for the 30%: at least 1 employer HR call and 1 registrar/university contact, with a signed LOI or a quote. Vertetify's adoption.md literally says "no confirmed partners".
   5. Submission hygiene: committed <2 min video, 4-page PDF on the official template, one-command run, tests, a "for judges" README block. Vertetify and sentinelproof set the bar.

### C2 Digital product passport
1. **Everyone does:** one TAR per product, PUT for each lifecycle event, QR to a public page, buyer verifies; fictional manufacturers; Kosovo/EU framing (battery reg., ESPR/EUDR).
2. **Nobody does:** a named importer/dealer/exporter with a letter (even veritrace lists it as "still needed"); customs-officer flow with real EU data points; evidence-file hashing outside veritrace; per-organisation signing (Registry has one wallet, veritrace notes this).
3. **To beat them:**
   1. Sign a named Kosovo buyer (importer, exporter, lab) in writing.
   2. Match veritrace's verification depth (browser-side chain check, all versions) or do not compete on it.
   3. Real Kosovo product with real regulatory fields, not hardcoded "Verified" strings (kosovawood).
   4. Shadownet run with measured cost per event.
   5. e2e tests and a committed video. Veritrace has no video link, cell-trace has none either.

### C3 Cybersecurity
1. **Everyone does:** "tamper-evident" integrity of records (audit log or documents) with Merkle/hash on the Registry, an independent verifier that trusts the chain not the DB, a scripted insider-tamper demo, threat model, e2e attacks.
2. **Nobody does:** (a) an **incident clock / deadline proof** (time of detection vs reporting rule); (b) BCBCTI as **input** (ingesting STIX/TAXII feed as the trigger). trimiiss only publishes *its own* alerts out; sentinelproof does not touch BCBCTI; (c) a **regulated buyer** (bank, Central Bank, CERT) with a real call. trimiiss targets IT SMEs, sentinelproof an HVAC firm; (d) bank/regulator-grade reporting artefact (a proof PDF a supervisor can verify).
3. **To beat them:**
   1. Use BCBCTI as the alarm source and prove it end to end in the video (ingest, register, clock starts, deadline met or missed).
   2. Anchor time itself: detection time, report time, elapsed minutes, verifiable from block data, not from your DB.
   3. Name a bank or regulated buyer and get a call, LOI or at least a written answer. Rivals have none for regulated finance.
   4. Run on Shadownet with measured gas per anchor (trimiiss: 844,020 gas, ≈0.00084 XTZ per checkpoint; match or beat with a number).
   5. Match the package: 4-page PDF, <2 min video, one-command Docker, e2e with attack cases, CI. Sentinelproof has all of it.

## 5. Our Top 3 against this field

**OraZero (C3, incident clock, BCBCTI as alarm source)** has the most room. It is the only idea where the regulated buyer (banks under a hard reporting deadline) and the time dimension are both open. The nearest rival, trimiiss, even cites the Central Bank of Kosovo ICT rules as a buying driver but sells to IT SMEs, uses BCBCTI only as an output, and has no clock concept. Risk: trimiiss's Shadownet run, cost model and 196 test vectors raise the engineering bar, and sentinelproof's package is complete. OraZero must ship the same hygiene and get one real bank-side conversation, or the 30% edge disappears. **Ura (C1)** has the most crowded field (5 repos, one near-complete, one with a trust model) but the two features Ura leads with (valid on date, issuer accreditation) are exactly what vertetify and Wisdom document as missing, so it can stand out only if both are working and demoed, plus a real employer call. **Gjurma e Pronës (C3, property document version trail)** collides head-on with sentinelproof, which already ships file-fingerprint versions, older-version detection, forged-version detection, e2e, report, video and an interview. It would need a property-specific buyer (notary, mortgage bank, cadastre office) and flows sentinelproof lacks, so it has the least room. Ranking by room to stand out: OraZero, then Ura, then Gjurma e Pronës.

## 6. Caveats
- Maturity is read from commit metadata and file trees, not from running the apps. "Works" claims are the authors' README claims unless a test file or evidence doc backs them (marked ✅ where I saw the file).
- Numbers can change by 13 Dec; sentinelproof and vertetify were pushed within the last 24 h.
- No GitHub writes were made. No repo was cloned. No code ran. Nobody was contacted.
