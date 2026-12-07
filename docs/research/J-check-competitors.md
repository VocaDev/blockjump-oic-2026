# J. Check of I-competitors.md (6 Dec 2026, ~19:00 UTC)

Method: read-only `gh api` (repo metadata, git trees, blobs, contents). Text blobs read into the scratchpad and grepped. Nothing cloned, run, starred, forked or contacted. No GitHub writes. Binary files (mp4, pdf) not downloaded: sizes and the repos' own docs used instead.
Naming: the trimiiss C3 product name is not written here.
Paths are inside the named repo unless full URLs.

## Verdicts

| # | Claim | Verdict |
|---|---|---|
| 1 | 0 forks of the 3 compellio repos | ✅ |
| 2 | sentinelproof | ✅ with 3 small corrections |
| 3 | trimiiss C3 repo | ✅ with 1 correction |
| 4 | vertetify | ⚠️ "valid on that date" is not in its docs |
| 5 | Wisdom | ⚠️ accreditation yes; "valid on date" not stated |
| 6 | veritrace | ✅ |
| 7 | no incident clock, no BCBCTI ingest | ✅ (one nuance on trimiiss) |

## 1. Forks = 0 ✅
`gh api repos/<r>` gives `forks_count` 0 and `network_count` 0 for `compellio/DCAP.Web`, `compellio/bcbcti`, `compellio/dcap-asset-explorer`. `gh api repos/<r>/forks?per_page=100` returns an empty list for all three. Last pushes: DCAP.Web 2026-12-01, bcbcti 2026-10-13, dcap-asset-explorer 2025-06-24.
Caveat: this only shows public forks. Private forks are invisible, and a team can copy code without forking.

## 2. Bleri123/sentinelproof ✅
- C3 ✅. README line 5: "BlockJump Open Innovation Challenges 2026, Challenge 3: Cybersecurity". Team ZeroTrust, University "Isa Boletini", Mitrovica.
- 64 commits ✅ (Link-header count). Last commit 2026-12-06T18:03Z.
- CI ✅: `.github/workflows/ci.yml` (lint, typecheck, test, build on PR and push to main).
- Report ✅ `docs/SentinelProof_PoC_Report.pdf` (360 KB). README says 4 pages on Compellio's template. Page count not opened by me.
- Video ⚠️ not in the repo. README links a Google Drive file (`drive.google.com/file/d/1uAE0EmEkflExyqjzcWt15fUHdj-ZzR1t/view`) and says "under 2 minutes". The "<2 min" is their claim and I could not check the Drive file.
- Interview ✅ but weaker than I-file wording. `docs/adoption-notes.md`: one interview, Celsius HVAC (small engineering firm, named with permission), interviewer Erjon Abazi, Dec 2026. Status says "completed in part. The interview ended early because of time". Pilot answer: would try only "once the company has grown", "This is interest, not a commitment." Two more interviews are only "Planned" (university IT office, a Kutia-network software company).
- What it does: **a general file-fingerprint registry with a version trail, not only documents.** Browser SHA-256 of any file. Record is registered as a TAR, new versions via PUT. Verify returns verified, mismatch (and names the older version the file matches), not registered, proof failed. Audit logs and release manifests are handled as whole files (`samples/iam-audit-log-2026-12-05.jsonl` and its TAMPERED copy), not as a live log stream. So "document-version trail" is right for the core, but its own pitch covers documents, software releases and audit logs.
- Calls the Registry API ✅. `lib/registry.ts` lines 41-71: `POST /api/v1/TAR`, `PUT /api/v1/TAR/{id}`, `GET /api/v1/TAR/{id}`, `GET /api/v1/TAR/version/{id}:{n}`. Independent proof in `lib/proof.ts` (JCS + SHA-256 against `getChecksum`). Local Anvil only ("Runs on a local blockchain" in README).
- Also confirmed: `docs/threat-model.md` row 2 (older version handed over) and row 6 (forged version appended through `PUT`), which is the version-forgery check I-file calls "forged-version detection".

## 3. the trimiiss C3 repo ✅
- ~60 Shadownet checkpoints ✅ README line 29: "60 checkpoints of the demo log anchored as 60 versions of one TAR" on Etherlink Shadownet (TAR `urn:tar:eip155.127823:6a993a937dd8bc469e48dc2bcf327ef5c9d3f927`, explorer link in README). Nuance: the committed evidence file `docs/evidence/shadownet-verify-log.txt` shows "51 versions" (older snapshot). README says the last 2 were added 30 Nov. I did not query the chain, so 60 is README-claimed.
- BCBCTI as output ✅ `apps/log-server/src/cti.ts` (header comment lines 1-4: every warning/critical alert published as STIX 2.1 `incident` to BCBCTI over TAXII). `POST /api/collections/default/objects` (line 82-84). Also GETs `/api/status/{id}` and `/api/collections/default/manifest` (lines 107, 114) only to read back its own objects. `packages/core/src/stix.ts`, `packages/verifier/src/verify-cti.ts`.
- Central Bank of Kosovo ICT rules ✅ `docs/adoption-plan.md` lines 36-40 (CBK Regulation on ICT and Security Risk Management 2024, plus a 2025 CBK regulation, plus Law 08/L-173). Sources at lines 242-244 with bqk-kos.org links. Correction: it cites them as a "why now" argument, not as the buyer. Law 08/L-173 text mentions the Cyber Security Agency "receives incident notifications", so they know the reporting angle but build nothing for it.
- Buyer = IT SMEs ✅ `docs/adoption-plan.md` line 24: "SaaS SMEs and IT service companies (20-250 people)". Bottom-up €10-14k ARR (lines 56-58). Outreach list of 10 includes ASEE (IT for finance and payments) but no bank.
- Validation table empty ✅ `docs/adoption-plan.md` §10 (line 223-227): one empty row. Tracker in `docs/outreach-kit.md` lines 8-14: every checkbox unticked, outcome column blank.
- Also confirmed: report PDF in repo `docs/report/[name withheld]_PoC_Report.pdf` (290 KB) plus .docx; demo video not in repo, README line 12: "link added at submission". 24 commits ✅.

## 4. ertihoxha5/vertetify ⚠️
- 27 commits ✅.
- ~20 tests ✅ exactly 20 `def test_` across `backend/test_*.py` (foundation 3, onboarding 1, permissions 4, proof 2, recovery 2, registry 7, response_privacy 1).
- Committed video and PDF ✅ `docs/submission/demo.mp4` (429,466 bytes) and `docs/submission/report.pdf` (94,767 bytes). Duration: `docs/challenge.md` says "42.5 seconds, H.264" and "One page". That is their own statement; I did not open the files.
- Accreditation missing ✅ `docs/integrations/compellio.md` step 4: "Institutional accreditation and legal recognition need separate evidence." Also `README.md:160`, `docs/evidence/compellio-local.md:94`, `docs/adoption.md:12`, `frontend/src/guide.tsx:45`. It is stated as out of scope, not as a "Missing" label.
- **"valid on that date" ❌ not found.** Grep for "valid on", "on that date", "as of", "valid at", "point in time" over all md/py/ts/tsx returns nothing relevant. Their issuance is immutable v1; share links expire/disable. So "valid on date X" is not documented by them as missing. It is our inference that they lack it. The most that is true: the verifier shows "the displayed time and source" (compellio.md step 4).
- Organiser accepts local chain ✅ as their reading. `docs/integrations/compellio.md` line 3: "Organizer confirmation on 24 November supersedes the earlier sandbox-access wait. Challenge 1 uses DCAP.Web and its local pre-funded chain. ... BCBCTI, STIX and TAXII belong to Challenge 3." Also `docs/challenge.md` line 3: "One team per person and one challenge per team apply" and individual participation confirmed. It is the team's account of an email we cannot see. Check with the organiser before relying on it. Same file: deadline 13 Dec 2026 23:59 CET, evaluation 14-16 Dec, Selection Day 17 Dec, awards 18 Dec.
- Also in `docs/adoption.md` line 3 and 24: "no measured savings, confirmed partners or commitments"; "Interviews, timings and buyer commitments are still pending" ✅.

## 5. drini08/Wisdom ⚠️
- Closest to a certificate bridge: opinion. Fits: issuer to credential to employer verify, plus eligibility engine (`backend/credentials/services/eligibility.py`) matching requirements. README lines 16: POST issue, PUT revoke, GET prior versions.
- Accreditation ✅ missing: `docs/TRUST_MODEL.md` line 12: "Was this institution allowed to award this qualification? ... Missing." Line 11 "Unconfirmed" for institution identity. Line 13 holder match also "Missing".
- **"valid on date" ❌ not listed.** Line 14: "Is the credential still valid? Read the latest Registry version, including revocation or replacement, and check expiration. **Working locally.**" That is current validity, which they claim works. Nothing in docs says a historical "valid on date X" check is missing or done. Same inference as vertetify.
- New detail for Ura: `docs/TRUST_MODEL.md` lines 30-31 plan an issuer evidence record with a digest and a Compellio TAR reference, pointing at the Kosovo Accreditation Agency (akreditimi.rks-gov.net) as primary source. It is a roadmap, not code. So Wisdom intends to build accreditation-as-TAR. 7 commits ✅ (last 2 Dec).

## 6. ledionnezirii/veritrace ✅
- 21 e2e checks ✅ README line 222: "Its 21 checks cover:". Script exists: `web/scripts/e2e.ts`. I did not run it, so "21" is README-claimed (the file has 23 matches for check/ok/assert patterns, consistent).
- Shadownet switch ✅ `network.sh` ("Switch between local Anvil and Etherlink Shadownet"), README lines 181-185 (`./network.sh testnet`), chain 127823 listed line 156. 32 commits ✅.

## 7. Incident clock / BCBCTI ingest ✅
Searched all file contents (text blobs, lockfiles excluded) of both C3 repos for: deadline, incident, bcbcti, taxii, stix, 4h, 72h, 24h, clock, notification, SLA, "within N hours".
- Bleri123/sentinelproof: zero hits for deadline, incident, bcbcti, taxii, stix, 4h/24h/72h (only a `Clock3` icon, UI pending-state). GitHub code search also returned 0 for deadline, 4h, incident, bcbcti, taxii, stix, 72.
- trimiiss C3 repo:
  - "deadline" hits are programming timeouts only: `apps/log-server/src/anchor.ts:199` (180 s wait for checksum), `packages/compellio/src/chain-reader.ts:128`, `packages/compellio/src/registry.ts:133`. "4h" hit is the "4.1 h" measured run in `docs/evidence/shadownet-verify-log.txt`. `clock` hits are a fake test clock in `apps/log-server/test/mirror.test.ts`.
  - "incident" is only the STIX object type for its own outgoing alerts (`packages/core/src/stix.ts:34-85`, `apps/log-server/src/cti.ts`).
  - BCBCTI direction is output only: POST its own alerts, then read back the manifest/status of what it posted. No code pulls others' STIX/TAXII feeds as a trigger. `docs/adoption-plan.md` §6.8 says KOS-CERT or a CSIRT would pull and verify with `[name withheld] verify-cti` (the CERT is the consumer).
  - No reporting-time rule in code or docs (no "report within N hours" anywhere).
- Limits: only these two on-track C3 repos checked (plus none for the off-track hotel repo). C1/C2 repos not searched for these terms; they are off-topic. Private repos invisible. Both repos can add this by 13 Dec; sentinelproof was pushed 6 Dec 18:03 UTC.

## Corrections to feed back into I-competitors.md
1. Vertetify and Wisdom: drop "valid on date" as something they "admit missing". Accreditation yes, date-validity no.
2. sentinelproof: video is a Drive link, not committed. Interview ended early, pilot interest conditional on growth. Scope is files in general (documents, releases, audit-log files), not only documents.
3. trimiiss: README says 60 checkpoints, committed evidence log shows 51. CBK rules are cited as a driver; buyer remains IT SMEs.
4. Organiser statements (local chain OK, one challenge per team, 24 Nov email) come from vertetify's docs only. Verify with the organiser.
