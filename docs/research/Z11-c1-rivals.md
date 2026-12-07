# Z11: C1 rivals, code-level read (Mon 7 Dec 2026, about 13:30 UTC)
Method: cloned all 5 known C1 repos read-only into the scratchpad (nothing run, no star/fork/issue), read README + code, counted commits with `git rev-list`, checked all branches (the 6 Dec scan looked at `main` only). Line numbers are for the commit named. Nothing here was executed, so "works" means "code and docs say so". Report PDFs were not opened.

## 1. Answer first
- **No new C1 repo since 6 Dec.** Same 5. Searches: repos for compellio / dcap / blockjump / dcap-web / diploma / certificate / credential, code for `api/v1/TAR`, `urn:tar:eip155`, `ghcr.io/compellio`, `"Compellio Registry"` in py/ts/js/java/php, and forks of DCAP.Web, bcbcti, dcap-asset-explorer (0 forks). Only `JSapz/BlockJump` is new-ish and it is empty (141 bytes). GitHub search was rate-limited and lags, private repos are invisible.
- **Two rivals were under-counted on 6 Dec** because they have unmerged branches: `fiek-verify` is no longer a skeleton (+1,474 lines on a branch) and `donjeta` has a 5-commit `verifier` branch with an open PR.
- **Nobody builds "valid on the day".** Nobody reads block time, nobody uses Shadownet, nobody versions an issuer or accreditation record (section 4).
- **We have no code yet.** `origin/arianit/certichain` and all other branches contain docs only (README + docs/). Every rival has a runnable app. This is our biggest gap.

## 2. The 5 repos
| Repo | Last commit | Commits | Contributors | Score /5 |
|---|---|---|---|---|
| ertihoxha5/vertetify | 4 Dec 22:39 CET | 27 | 1 | 4 |
| drini08/Wisdom | 2 Dec 20:48 CET | 7 | 1 | 3 |
| donjetajashari05/blockjump-verifiable-diplomas | 6 Dec 14:31 CET | 3 main, 5 on `verifier` | 1 | 2 |
| ethanhunthere/sequent | 27 Nov 02:32 CET | 1 | 1 | 2 |
| albiosbeqiraj-cmd/fiek-verify | 5 Dec 23:43 CET (branch) | 2 main, 6 on branch | 1 (README names 2) | 2 |

Links: [vertetify](https://github.com/ertihoxha5/vertetify) · [Wisdom](https://github.com/drini08/Wisdom) · [donjeta](https://github.com/donjetajashari05/blockjump-verifiable-diplomas) · [sequent](https://github.com/ethanhunthere/sequent) · [fiek-verify](https://github.com/albiosbeqiraj-cmd/fiek-verify)

## 3. Per repo

### vertetify (commit 70d2af7), score 4, best feature: the finished submission package
- **Does:** registrar issues a diploma, graduate creates a 7-day share link/QR (can be disabled), employer sees 4 fields (issuer id, award, programme, date) only if the Registry and the local chain agree. Registry holds only a salted commitment, not names (README "Privacy" table).
- **Registry calls:** POST `backend/registry.py:102-104` (via `request()` at :27, URL built at :55-58, `127.0.0.1:18660/api/v1/TAR`); GET latest `:161`; GET `/version/{id}:1` `:162`; direct chain read `totalVersions()` + `getChecksum()` via `eth_call` `:116-140`. Called from `backend/issuance.py:82` (register) and `:44` (verify). **No PUT anywhere** (grep): v1 only, `check_record` rejects `version != 1` (`:148`). Also registers a profile TAR and links it via `@context` (`:61-81`).
- **Runs:** `compose.yaml` + `compose.registry.yaml` + `scripts/start_registry.ps1` (local Anvil, chain 31337). React/TS frontend, FastAPI, PostgreSQL. Tests: 20 `def test` in `backend/test_*.py`; CI `.github/workflows/baseline.yml` runs `scripts/smoke.py`. Local only, no Shadownet.
- **Demo/report:** `docs/submission/demo.mp4` 42.5 s (ffprobe, committed), `report.pdf` (1 page per docs/challenge.md), EN + SQ README with "For judges" line.
- **Buyer:** none. `docs/adoption.md:3` "no ... confirmed partners or commitments to purchase"; `:24` "Interviews, timings and buyer commitments are still pending". Says an organiser confirmed individual participation (`docs/challenge.md`, their account, unverified).
- **Accreditation:** only a disclaimer, `frontend/src/guide.tsx:45` and `docs/adoption.md:12`.

### Wisdom (main, 7 commits), score 3, best feature: separate trust checks plus signed issuer key on the Registry
- **Does:** Django + React "credential passport": institution issues, graduate passport, employer verifies; plus an eligibility engine and optional Gemini explanations.
- **Registry calls** (`backend/credentials/services/registry.py`): POST `:89`; PUT `:107` (revocation, called at `views.py:135`); GET `:123`; GET `/version/{id}:{n}` `:136` (history loop `views.py:226-232`). Issuer public key registered as its own TAR (`services/issuer_proof.py:77`), Ed25519 signature checked on verify. No contract read (no `eth_call`).
- **Runs:** `registry/compose.yaml` (Anvil + DCAP.Web, port 8080); has a `demo` mode that fakes the Registry, labelled. Tests: 17 backend + 2 frontend test files. No video, no report, no live link (`frontend/vercel.json` only). No buyer (grep for buyer/pilot/letter finds nothing).
- **Accreditation:** `docs/TRUST_MODEL.md` marks "Was this institution allowed to award this qualification" as **Missing** and lists it as a production step with a Registry TAR and the Kosovo Accreditation Agency as source. In code `issuer_trust` is a static database field (`views.py:167`, `services/registry.py:56-59`, source "Wisdom application database"). No date.

### donjeta "DiplomaCheck" (verifier branch, PR #1), score 2, best feature: version-aware verdict
- **Does:** Flask app, issue diploma, QR, verify page, revoke. `verify()` matches the diploma against **every** version, so an original still proves "issued as is" while the latest version says revoked. Verdicts valid / tampered / revoked / not_found (`app/verify.py`). Branch adds a result page, version history and a tamper-demo payload (`app/main.py:146-149`).
- **Registry calls** (`app/registry.py`): POST `:40`, PUT `:45`, GET `:50`, GET version `:55`, history `:58-62`; used at `app/main.py:81` (issue), `:126` (revoke). No contract read.
- **Runs:** `python -m app.main` plus `scripts/start-registry.ps1`; JSON file store (`main.py:18,33-41`). No tests, no CI, no video, `docs/report-notes.md` is 20 bytes (heading only). No buyer, no accreditation (grep). Revocation date is a string the issuer writes (`main.py:122`), not block time.

### sequent (1 commit), score 2, best feature: retry-safe writes and scan-based check
- **Does:** employer uploads a diploma PDF/image, Tesseract OCR reads the fields, compares them to the registered proof; modified copy gives "does not match".
- **Registry calls** (`registry.mjs`): `/find` before confirming a write `:67`; POST `:86`; GET version `:100`; contract `getChecksum(version-1)` `:108-110`. No PUT, no revocation.
- **Runs:** `npm start`; default `REGISTRY_MODE=local` is SQLite (labelled "Demo lokale"), real Registry only with `REGISTRY_MODE=compellio`. `test/workflow.test.mjs`, about 10 cases (RPC outage, retry). `docs/Raporti-Sequent.docx` draft and `docs/Skenari-i-videos.md` (1:55 script); no video file. No buyer: the script's last row says "in a pilot we would measure". GitHub description now says "student election result certificates" but README and code are the diploma check (mismatch). Stale since 27 Nov.

### fiek-verify (branch `feat/application-contract`, PR #1), score 2, best feature: hosted pilot plan with PDF+QR
- **Main is a skeleton:** 7 empty files (`app/*.py`, `run.py`). **The branch is real** (+1,474 lines, 5 Dec): organizer login, certificate PDF with QR, SHA-256 of the PDF bytes in the registered record (`app/certificates.py:36`), public verify page that compares PDF bytes (`app/routes.py:185-189`), `docs/hosted-pilot.md` (HTTPS, Railway, restart test).
- **Registry calls** (`app/registry.py`): POST `:88` (sends `json=`, not canonical bytes); GET `:129`. No PUT, no version read, no contract read. Participant name goes into the Registry payload (`docs/certificate-schema.md`), a privacy weakness.
- **Runs:** Dockerfile + `railway.toml`, `registry/docker-compose.yml` with an image pinned by sha. No tests (only `scripts/test_pdf.py`), no video, no report, no live URL, no buyer, no accreditation. README lists a second teammate; only one committer.

## 4. Dangerous rival, gaps, copy list, verdict

### (a) Most dangerous
- **Overall: vertetify.** Only repo with a complete package: committed 42.5 s video, report, 27 commits, 20 tests, CI, direct contract read, EN/SQ. A judge scoring the 70% "working PoC matching the report" can run it in one script. Weak spots: no PUT, no versions, no buyer.
- **Most dangerous for our angle: Wisdom.** Same trust-model thinking (issuer key as a TAR, separate checks). Its own doc names accreditation as the missing step and points at the Kosovo agency. One author could add an issuer-status TAR in a few days. Both rival repos are public. Ours is PRIVATE (checked with gh on 7 Dec; it shows in our own authenticated searches only), so they cannot read Z9.

### (b) What no rival does and Ura + CertiChain does
Checked by grep across all 5 repos (all branches fetched):
- **Accreditation or issuer status as a versioned Registry record with effective dates:** zero hits for "accredit" in sequent, donjeta, fiek code; vertetify only a UI disclaimer; Wisdom only a static DB flag (`views.py:167`).
- **"Valid on the day X" and the "backdated" verdict:** no date-aware check anywhere. Nearest is donjeta's "valid until revoked" (`verify.py`), which is about the credential, uses an issuer-typed date, and ignores the issuer's standing.
- **Block time of a version used as evidence:** zero hits for `getBlock`, `timestamp`, `blockTimestamp`. vertetify reads `eth_blockNumber` only to pin a call (`registry.py:117`).
- **Shadownet / any public testnet:** zero hits for shadownet/etherlink. All five are local Anvil or fake mode.
- **Evidence bundle** (PDF + record + chain address that still verifies without the platform): none. Wisdom has a print-receipt button (`frontend/src/pages/VerifyPage.tsx:49`); that is the nearest.
- **Real buyer or letter:** none. Pilots are "proposed" or "pending" in vertetify, sequent; absent elsewhere. Our KEK / Suhareke / UIBM story is stronger on paper but UIBM is still an email, not a letter (Z9 section 6).

### (c) What they do that we lack and should copy
1. **Working code, one-command run, committed video + report, "for judges" block, CI smoke test** (vertetify). We have none of it.
2. **Direct contract read pinned to a block** (vertetify `registry.py:116-140`, sequent `registry.mjs:108-110`) already in our plan; keep it.
3. **Separate verdict lines that never collapse into green** (Wisdom TRUST_MODEL): fits our 4 verdicts.
4. **Issuer key as its own TAR + signature** (Wisdom `issuer_proof.py:77`): the per-issuer JWS idea in Z9 is already built there, so doing it is table stakes, not a differentiator.
5. **Match any version, then read the latest** (donjeta `verify.py`): lets an old PDF still verify after a revoke; and a visible tamper button for the demo.
6. **Retry-safe write: `/find` before re-POST** (sequent `:67`) avoids duplicate TARs on a lost response; also PUT can return 201 on a failed write per our REGISTRY.md.
7. **Hosted pilot with HTTPS and a phone scan from another network** (fiek `docs/hosted-pilot.md`): cheap proof for the 30%.
8. **Share link that expires or can be disabled, 4-field public view** (vertetify): good privacy answer for the Germany/nursing angle.

### (d) Verdict
- **Maybe.** The idea wins on difference (nobody has valid-on-the-day, Shadownet or block time) and on buyer potential; no rival has a letter either.
- **But the 70% is decided by a working demo, and we have zero code against a rival with a finished package.** Needed by 13 Dec: ISSUER TAR with status versions, CERT TAR, 4 verdicts, date flip, run on Shadownet, committed video + report, and at least one real call or letter.
- If we ship only hash + QR we equal the field and lose to vertetify. The date flip is the only separator, and Wisdom or vertetify could copy it once they see it.
