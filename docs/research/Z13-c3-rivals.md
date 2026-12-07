# Z13. C3 rivals, deep read (7 Dec 2026, ~13:15 UTC)

Method: `gh api` (commits, contributors, trees), shallow clones read as text only (nothing run, nothing starred, forked or commented), one read-only chain RPC call. Marks: ✅ read in code or evidence. ⚠️ the authors' own claim. People are not named. The trimiiss C3 repo is a product with a Registry/BCBCTI stack; its product name and report file names are not written here.

## 0. Discovery: who is in C3
- Searched repos (`compellio`, `blockjump`, `bcbcti`, `dcap-web`, `shadownet`, `etherlink`, README and description variants, created after 15 Nov) and code (`DCAP__PrivateKey`, `urn:tar:eip155`, `x_bcbcti_registry_tar_id`, `RegistryAPI__ServiceUrl`, `Compellio Registry`).
- **Result: still exactly 3 public C3 repos. No new C3 repo since 6 Dec.** No forks of `compellio/DCAP.Web` or `compellio/bcbcti` exist (0 stars, 0 forks on bcbcti).
- Only BCBCTI user in public GitHub code: the trimiiss C3 repo. Code search indexes new repos late, so private or late-pushed repos remain invisible.
- Seen and excluded: `Arlinda-Bunjaku/SEMS` (course materials hash on Polygon, Compellio via an Edge Function, last push 28 Nov, 13 commits: not C3). Our own `VocaDev/blockjump-oic-2026` is public and found by the same searches.

## 1. Summary table

| | trimiiss C3 repo | sentinelproof | chainlogic |
|---|---|---|---|
| Idea | Merkle audit log, root anchored each checkpoint | Browser file fingerprint, version trail | NGO report: funder checks the exact version |
| Commits / people | 25 / 1 author | 64 / 3 | 6 / 3 accounts (2 named in README) |
| Last commit | 6 Dec 22:54 UTC (docs only) | 6 Dec 18:03 UTC | 7 Dec 03:31 UTC |
| Chain | Shadownet, 60 versions ✅ | local Anvil | local Anvil |
| BCBCTI | yes, both ways | no | no |
| Score (1-5) | 5 | 4 | 3 |

Links: https://github.com/trimiiss/Challenge_3_Cyber · https://github.com/Bleri123/sentinelproof · https://github.com/nisigma1/chainlogic

## 2. The trimiiss C3 repo (score 5)
- **Does:** every audit event goes in an RFC 6962 Merkle tree; each checkpoint is signed (Ed25519, one key) and anchored as a new version of one TAR. Verifier checks chain vs log vs source DB; 8 scripted insider attacks; attack lab and live tamper demo in a dashboard; a static one-file browser verifier.
- **Registry calls ✅:** `packages/compellio/src/registry.ts:197` POST, `:201` PUT, `:204` GET by receipt, `:207` GET, `:210` GET version. Used from `apps/log-server/src/anchor.ts:195` (create TAR), `:284`, `:308` (PUT per checkpoint). Own chain reads: `packages/compellio/src/chain-reader.ts:60-65` (`totalVersions`, `getChecksum`). Direct-chain fallback when DCAP.Web breaks (`direct-chain.ts`).
- **Shadownet ✅:** README says 60 versions; committed log shows 51 (older). I read `totalVersions()` on the contract 0x6a99..f927 over the public RPC: **0x3c = 60**, so the README is right.
- **BCBCTI ✅ (output plus verify):** `apps/log-server/src/cti.ts:82` POSTs each alert as a STIX 2.1 `incident` to TAXII, `:107` status, `:114` manifest; `packages/core/src/stix.ts:74`; `verify-cti` in `packages/verifier/src/verify-cti.ts`. `infra/docker-compose.yml:54` and `:71` run a second Registry plus BCBCTI v1.0.0-rc.3. BCBCTI is not the alarm source.
- **Runs:** docker-compose (chain + 2 Registry + BCBCTI), `pnpm stack:up`, but needs a Supabase project. CI (`typecheck`, `test`), ~152 test cases incl. 196 transparency-dev vectors. `e2e-attacks` evidence committed.
- **Frontend:** Next.js dashboard. **Report:** PDF + DOCX committed in `docs/report/` (updated 6 Dec 23:54). **Video:** README says "link added at submission", none yet. Cost measured: 844,020 gas per push.
- **Buyer:** none. `docs/adoption-plan.md` §10 "Validation so far" is an empty table (checked 7 Dec); targets "3 demo calls, 1 letter of intent by 13 Dec" are plans. Real court cases are cited, no named company has spoken.
- **Best feature:** BCBCTI both ways plus the measured Shadownet run and an independent browser verifier.
- **Gap:** one author, buyer table empty, video missing, no incident clock. Threat model plans a witness co-signature (`docs/threat-model.md:90-94`) but code has a single signer.

## 3. sentinelproof (score 4)
- **Does:** SHA-256 in the browser, JSON record registered as a TAR, new versions by PUT; verify recomputes the JCS checksum and reads the chain, then compares the file. Sample IAM log and release manifest are whole files. Insider-edit and forged-version detection.
- **Registry calls ✅:** `lib/registry.ts:67` POST, `:69` PUT, `:70` GET, `:71` GET version (one write at a time). On-chain: `lib/chain.ts:11-12`, `lib/proof.ts:42-43` (`getChecksum`, `totalVersions`), `:242`. No Shadownet, no BCBCTI (grep: none).
- **Runs ✅:** one command, `docker compose --profile app up -d --build`, then `npm run seed`. Registry v0.0.9 + Anvil + Postgres + Next.js app.
- **Tests:** 88 unit cases, `scripts/e2e.mjs` (20 checks incl. a version forged through the Registry API), CI with lint, typecheck, test, build.
- **Report:** 4-page PDF on the template, committed. **Video:** Google Drive link ("under 2 minutes" ⚠️, not opened).
- **Buyer:** one interview, an HVAC engineering firm (company agreed to be named), ended early. Pilot: conditional, "once the company has grown" (`docs/adoption-notes.md`). Next planned: a university IT office, a software company. No letter.
- **Best feature:** the complete submission package (one-command run, 20 e2e, report, threat model, evaluator guide) plus the only real interview in C3.
- **Gap:** generic file-integrity, local chain only, buyer is "any firm with documents".

## 4. chainlogic (score 3)
- **Does:** an NGO operator registers a report PDF as a TAR; the auditor gets a receipt plus a separately sent code, checks a copy against v1, and v1 stays checkable after v2. Roles, SQLite, CLI verifier. README in Albanian.
- **Registry calls ✅:** `src/registry.ts:81` POST, `:87` PUT, `:65` GET version, `:73` GET latest, `:53` read-only probe. Chain: `src/rpc.ts:6-7`, `:49-51` (`totalVersions`, `getChecksum`). Local Anvil only, no BCBCTI. It patches Registry v0.0.7 (double-`0x` PUT bug), not v0.0.9.
- **Runs:** `Start-ChainLogic.cmd` (Windows) or `start-chainlogic.sh`; Docker. CI on Linux and Windows, ~111 test cases, large `evidence/` folder (browser checks, TAP files).
- **Report and video:** a 2-page PDF and a 1:57 video exist **only locally**; `docs/RELEASE_STATUS.md` says the public repo and `chainlogic.vip` still serve the older build and that the video link and submission channel are "still open". Neither is in the public tree.
- **Live link:** `https://chainlogic.vip` returned HTTP 530 (Cloudflare, origin down) on 7 Dec 13:12 UTC, checked twice.
- **Buyer:** none. `docs/ADOPTION.md` (27 Nov) says external users, pilot demand and willingness to pay "remain to be verified"; a grant program is the proposed first segment, cites a funder's reporting guideline; no interview held.
- **Best feature:** polished delivery for non-technical users (two-role flow, QR link to a version, Windows one-click launcher, restart and reconcile handling).
- **Gap:** one document type, local chain, no buyer, public repo older than the candidate, site down.

## 5. (a) Most dangerous rival
**The trimiiss C3 repo.** On the 70%: the only repo with Shadownet (60 versions, confirmed), BCBCTI in both directions, measured cost, 25 commits of hygiene, 196 test vectors, a committed report, CI. The Registry is used with real depth (create, PUT per checkpoint, reads, direct-chain fallback). On the 30%: weak (empty table), so it can still lose there. Second: sentinelproof wins the 30% today (the only interview) and is the easiest to run. chainlogic is dangerous only if the site and video appear.

## 6. (b) Does anyone do asset or device custody, co-signed hand-overs, offboarding?
**No.** Read: grep of all three trees for custody, co-sign, device, serial, offboard, leaver found nothing relevant. The only multi-party ideas are (1) chainlogic's operator-to-auditor delivery of a receipt and code (one-way, no countersignature) and (2) the trimiiss C3 repo's planned witness co-signature (written in the threat model, not coded; one Ed25519 signer today). Nobody uses the TAR contract's `replace`/`successor`/`isTransferred` functions (present in the ABI, `packages/compellio/src/abi.ts:28-41,160-230`) for custody. Our lane (physical things + two parties + holes) is open. Risk: the trimiiss repo could add a witness co-sign this week.

## 7. (c) What they do that we lack, and should copy
1. **Shadownet run with a number** (trimiiss): put our TAR on Shadownet, record gas per PUT, write the explorer link in the report. Cost: a few hours.
2. **Read the chain ourselves** (all three): `getChecksum` and `totalVersions` in the verifier, plus a read-back after each PUT (trimiiss `anchor.ts:68` comment: confirm from the chain, not the API reply).
3. **Pin Registry v0.0.9** and a smoke script (create, read, update, history, verify) (trimiiss `pnpm m0:smoke`).
4. **Forged-version test through the Registry API** (sentinelproof e2e): an outsider adds a version, our verifier flags it. Maps to our "hidden step" story.
5. **One-command run plus an evaluator guide** (sentinelproof README "check it in 10 minutes").
6. **Scripted tamper attacks as tests** (trimiiss 8 attacks): ours are "edit the DB row", "sold without wiped", "missing co-signature".
7. **Video committed in the repo** (nobody has it in C3; sentinelproof is a Drive link).
8. **BCBCTI** (optional): a lost or stolen device's hash as a STIX `indicator`. Only if the core is done; trimiiss owns the BCBCTI story.
9. **A real buyer line**: sentinelproof's honest "conditional" interview is the bar. Ours needs at least one call (an IT or MSP firm) written up the same way.

## 8. (d) Verdict
**Maybe, leaning yes.** The device passport is alone in its lane (custody, co-signed hand-overs, holes), so it avoids the file-integrity and audit-log pile (all 3 rivals). It can win C3 only if it matches their hygiene (Shadownet number, chain read-back, forged-version test, committed video, 4-page report) and brings one real buyer conversation, which today only sentinelproof has.
The trimiiss C3 repo will still beat us on engineering depth and BCBCTI; our edge must be "the Registry does real work for two parties", shown in a filmable 30 seconds.
Honest weak points: no Kosovo abuse case found (Z10), co-signatures are ours (one owner wallet), and the chain proves who attested, not that the disk was wiped.

## 9. Caveats
- Nothing was run; test counts are `it(`/`test(` greps. Commit counts are from the API and the clones. Videos were not opened.
- chainlogic's 530 may be temporary; sentinelproof's Drive link was not opened.
- Repos can change before 13 Dec; re-run commit counts on 11 and 13 Dec.
