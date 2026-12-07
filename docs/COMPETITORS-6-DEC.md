# Competitors, 6 Dec 2026

Public GitHub scan on Sun 6 Dec, about 19:00 UTC, read-only (nothing cloned, run or contacted), then a second pass that checked the key claims. Where the check disagreed, the check won. Private repos are invisible: expect more than 11 submissions. Deadline 13 Dec 23:59 CET. People appear as GitHub handles only.

Legend: ✅ seen in the repo or its docs. "README-claimed" = not verified by us.

## 1. Answer first

- **11 public repos:** C1 has 5, C2 has 3, C3 has 2, plus 1 off-track hotel app. Only one was new since the last list: `Bleri123/sentinelproof` (C3).
- **Hardest rivals:** `ertihoxha5/vertetify` (C1, most complete), `ledionnezirii/veritrace` (C2, best engineering, Shadownet), `Bleri123/sentinelproof` (C3, most submission-ready), the trimiiss C3 repo (C3, best cost story, BCBCTI as output).
- **Nobody has an incident clock, and nobody uses BCBCTI as the alarm source.** The trimiiss C3 repo only publishes its own alerts out. sentinelproof does not touch BCBCTI. OraZero's lane is open.
- **Almost nobody has a real buyer.** One interview in the whole field (sentinelproof, ended early, pilot conditional). Most outreach tables are empty. The 30% is where we can win.
- **Collisions:** sentinelproof is a file-fingerprint version trail, so Gjurma e Pronës collides with it unless we show the owner chain. C1 is the most crowded track (5 rivals).

## 2. Per challenge

### C1 Certifications (5)

| Repo | Idea | Registry use | Maturity | Gap |
|---|---|---|---|---|
| ertihoxha5/vertetify | Diploma, 7-day share link/QR, employer verifies | POST, GET, GET version, own `getChecksum` read. No PUT (immutable v1). Local Anvil | 27 commits, 20 tests, CI. Video (42.5 s) and 1-page PDF committed | No revocation or versions on the Registry. Accreditation "needs separate evidence". No buyer interviews yet |
| drini08/Wisdom | Credential passport plus eligibility engine | POST, PUT revoke, GET versions. Issuer signature. Local | 7 commits, tests, last push 2 Dec. No video or report | Accreditation marked "Missing". Plans accreditation as a TAR (roadmap only). No named buyer |
| donjetajashari05/blockjump-verifiable-diplomas | Issue, QR, employer re-hashes | POST, PUT, GET, version, history. Local | 3 commits, no tests, report notes empty | JSON file store, no buyer, thin README |
| ethanhunthere/sequent | Employer uploads a diploma scan, OCR compares to the proof | POST, find, GET version, contract read. Default mode is a SQLite fake | 1 commit, script for a video, no video | No PUT or revocation, no buyer, stale repo description |
| albiosbeqiraj-cmd/fiek-verify | Workshop certificates, PDF + QR | POST/GET smoke test only | 2 commits, all app files are 0 bytes | Skeleton only |

### C2 Digital product passport (3)

| Repo | Idea | Registry use | Maturity | Gap |
|---|---|---|---|---|
| ledionnezirii/veritrace | EV battery passport, lifecycle, second life | POST, PUT per event, GET, version, find. Browser-side chain check. Shadownet switch, 22 versions on testnet | 32 commits, 21 e2e checks (README-claimed), EN/SQ | No named buyer or letter. One Registry wallet, so integrity yes, author no. No video link yet |
| diellav/cell-trace-3d | Battery passport with 3D explorer, 3 contributors | POST, GET, PUT, version, raw checksum compare. Local | 10 commits, unit tests, last push 5 Dec | 3D is visual, not trust. No buyer. No on-chain read by the verifier |
| BlineraSallahu/kosovawood-dpp | Timber and furniture passport for EU export | POST, GET, version, PUT. A failed PUT falls back to a new TAR, which breaks the history | 2 commits, no tests | Hardcoded "EUDR & ESPR Verified" string (a claim, not a check). No buyer, no video |

### C3 Cybersecurity (2 on-track, 1 off-track)

| Repo | Idea | Registry use | Maturity | Gap |
|---|---|---|---|---|
| the trimiiss C3 repo | Tamper-evident audit log, Merkle root anchored as a new version each minute | POST, PUT, GET. Shadownet: README says 60 checkpoints, committed evidence log shows 51 versions. 844,020 gas per push. BCBCTI as output only (own alerts as STIX incidents) | 24 commits, CI, 196 Merkle test vectors, 8 scripted attacks, PDF report committed, video "link added at submission" | Validation table and outreach tracker empty. Buyer = IT SMEs, not banks. No incident clock. Cites Kosovo central-bank ICT rules as a "why now", not as the buyer |
| Bleri123/sentinelproof | Browser SHA-256 of any file (documents, release manifests, audit-log files), registered as a TAR, new versions via PUT | POST, PUT, GET, version, own proof check. Local Anvil only. No BCBCTI | 64 commits, 3 contributors, CI, Vitest + 20 e2e, threat model, 4-page PDF. Video is a Google Drive link (length unverified) | One interview, "ended early", pilot only "once the company has grown". Generic buyer, no Shadownet, no BCBCTI |
| yllkakukalaj04/hotel-blockchain (off-track) | Hotel booking as a TAR | POST via its own Edge Function, own Polygon contract | 17 commits | Maps to no challenge. Not a rival |

## 3. What everyone does / what nobody does

**C1**
- Everyone: POST a hash or commitment, show a QR or link, verifier re-hashes (JCS + SHA-256) and compares. Fictional university, local Anvil. 2 of 5 use PUT, 2 of 5 read the contract directly.
- Nobody: Shadownet. Issuer accreditation as its own TAR with versions and expiry (vertetify and Wisdom only mark accreditation as missing or out of scope; Wisdom has it as a roadmap). A "valid on date X" check from version history (nobody documents it, as a feature or as a gap; this is our inference). A signed letter or a real employer or registrar call.

**C2**
- Everyone: one TAR per product, PUT per lifecycle event, QR to a public page, fictional manufacturers, EU framing (battery rules, ESPR/EUDR).
- Nobody: a named importer, dealer or exporter with a letter (veritrace lists it as "still needed"). Evidence-file hashing outside veritrace. Per-organisation signing.

**C3**
- Everyone: tamper-evident integrity of records, an independent verifier that trusts the chain and not the database, a scripted insider-tamper demo, a threat model.
- Nobody: an **incident clock** (detection time versus reporting rule). BCBCTI as **input** (a feed that triggers the alarm). A **regulated buyer** (bank, central bank, CERT) with a real call. A proof a supervisor can verify.

## 4. How to beat them

**The 70% (working product)**
1. **Real Registry API use, all of it:** POST, PUT, GET, GET `/version/{id}:{n}`, find, plus our own `getChecksum(n-1)` and `totalVersions()` check. Show versions and receipts in the demo. Few rivals use PUT for real.
2. **Shadownet:** run it, put explorer links and a measured gas number in the report. Only veritrace and the trimiiss C3 repo do. Local is the fallback, not the target.
3. **Tests that show attacks:** e2e plus scripted tamper cases, CI green. The bar is sentinelproof (20 e2e) and the trimiiss C3 repo (196 vectors).
4. **Tight video:** under 2 minutes, committed to the repo (sentinelproof's is only a Drive link; vertetify's is committed). One scripted path, no dead air.
5. **Submission hygiene:** 4-page PDF on the official template, one-command run, a "for judges" block at the top of the README, EN and SQ.

**The 30% (real buyer evidence)**
1. At least one real conversation with the right buyer, written up: who, when, what they said, honest status. Do not inflate a conditional "maybe" into a commitment.
2. A signed letter or a written answer if we can get one. Today the field has none.
3. Cost per event measured on Shadownet, with the buyer's own alternative next to it (the trimiiss C3 repo has the cost story; match it with a number).

## 5. Our Top 5 against the field

| Idea | Lane | One line |
|---|---|---|
| OraZero (C3) | Open | No incident clock anywhere. BCBCTI as alarm source is unclaimed. Regulated buyer is open. Must match the hygiene of the two C3 rivals. |
| Gjurma e Pronës (C3) | Collision | sentinelproof already ships file-fingerprint versions, older-version and forged-version detection, e2e, report, video. We need the owner chain and a property buyer (notary, mortgage bank, cadastre) to differ. |
| Origjinali / AI-or-real official-notice check (C3) | Mostly open | No rival checks official notices. Nearest is sequent (verifies a diploma scan, OCR). A registry proves a known publisher registered the original, not that a copy is AI. Say that plainly. |
| Ura employer check (C1) | Crowded, open on two features | 5 rivals. Wisdom is closest on the trust model. Accreditation as its own TAR and "valid on date X" are not documented as built by anyone. Both must work and be demoed, plus a real employer call. |
| Pamja | Not assessed | The scan had no spec for it, and no rival matches the name. Re-check once its pitch is fixed. |

Key facts for the pitch:
- No rival has an incident clock or BCBCTI as alarm source.
- sentinelproof is a file-fingerprint version trail. Gjurma collides with it unless we show the owner chain.
- C1 has 5 rivals.

## 6. To confirm with the organiser

These come from vertetify's docs only (their account of a 24 Nov email). We have not seen it.
- Is a local chain accepted for C1 (no Shadownet, no external API credential)?
- One challenge per team, one team per person?
- Individual participation and master's-student eligibility?
- Deadline 13 Dec 23:59 CET, evaluation 14-16 Dec, Selection Day 17 Dec, awards 18 Dec?
- Is BCBCTI/STIX/TAXII reserved for C3 only?
- Is a video hosted as a Drive link acceptable, or must it be in the repo?

## Caveats

- Maturity is read from commit metadata and file trees. Tests and videos were not opened or run. "21 e2e checks", "60 checkpoints" and "under 2 minutes" are the authors' claims.
- sentinelproof and vertetify were pushed in the last 24 h. Numbers can change before 13 Dec.
- The scan only shows public forks. A team can copy code without forking.
