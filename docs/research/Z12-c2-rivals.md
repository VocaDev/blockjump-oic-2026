# Z12: C2 rivals, deep read (7 Dec 2026, ~13:15 UTC)
Method: `gh` API + shallow clones, read only (nothing run, no stars/forks/issues). File:line points to the cloned HEAD. "Claimed" = README says it, not verified by us. Private repos are invisible.

## 0. Answer first
- **C2 field is still 4 public repos. No new C2 repo since 6 Dec** (searched repos by name, README, topic, code; also all other repos of every known C1/C2/C3 author). New on GitHub but not C2: `nisigma1/chainlogic` (C3), `Arlinda-Bunjaku/SEMS` (off-track, 28 Nov).
- **Most dangerous: ReLoop.** Only C2 repo with the full package: 119 s video and 4-page report PDF both committed, smoke test on the real Registry, Shadownet with explorer links. Veritrace has the richer product but no video or report.
- **Nobody does food, cold chain, signed hand-overs (keys), or random sampling.** Veritrace has multi-party hand-overs, but "Acting as" is a dropdown, not a signature.
- **Nobody has a buyer.** ReLoop's outreach table is empty; its report says "no partner is claimed". The 30% is open.

## 1. Overview
| Repo | Commits / people | Last commit (UTC) | Registry calls | Score |
|---|---|---|---|---|
| trimiiss/Challenge_2 (ReLoop) | 7 / 1 | 6 Dec 21:38 | POST, PUT, GET, GET version | 4 |
| ledionnezirii/veritrace | 32 / 1 | 5 Dec 16:47 | POST, PUT, GET version, find | 4 |
| diellav/cell-trace-3d | 11 / 4 | 6 Dec 22:34 | POST, PUT, GET, version, version/raw | 3 |
| BlineraSallahu/kosovawood-dpp | 2 / 1 | 1 Dec 00:56 | POST, PUT, GET, version | 1 |

Links: [ReLoop](https://github.com/trimiiss/Challenge_2) · [veritrace](https://github.com/ledionnezirii/veritrace) · [cell-trace-3d](https://github.com/diellav/cell-trace-3d) · [kosovawood-dpp](https://github.com/BlineraSallahu/kosovawood-dpp)

## 2. Per repo

### 2.1 trimiiss/Challenge_2, "ReLoop Passport" (refurbished laptops). Score 4/5
- **Does:** each laptop = a TAR, each repair/resale = a new version. Public page shows life story with trust labels (verified by checksum / evidence attached / declared / missing / expired). Browser recomputes SHA-256(JCS) and reads the contract itself (`src/components/TamperTest.tsx:14`, `src/lib/chain.ts`, `getChecksum` at line 19).
- **Registry calls (real):** `src/lib/registry/client.ts:60` GET latest, `:67` GET `/version/{id}:{n}`, `:95` POST, `:101` PUT. Profiles per DCAP README "Data initialization" in `src/lib/services/profile.ts:5-14`. Serial write queue `src/lib/registry/queue.ts`.
- **Runs:** `registry/docker-compose.yml` pins `ghcr.io/compellio/dcap-web:v0.0.9`; `npm run registry:up`, `npm run smoke` (`scripts/smoke.ts:34-51`: POST, GET, PUT, version 1 still readable, on-chain `getChecksum`, tamper = MISMATCH, unreachable Registry). 38 vitest cases in `tests/` (mocked fetch). No CI (no `.github`).
- **Shadownet:** README.md:222-230 lists 3 TAR IDs with explorer links; cost 0.038 XTZ per create, 0.001 per update; documents intermittent "Contract deployment failed" 500s.
- **Video/report:** `docs/ReLoop_Passport_Demo.mp4` is 119.4 s (ffprobe), 28 MB, committed. `ReLoop_Passport_PoC_Report_Bledi_Rexha.pdf` is 4 pages on the Compellio template. README.md:247 still says video/report are "not produced" (stale).
- **Buyer:** none. `docs/outreach-kit.md:7-15` target table all empty (Gjirafa50 Outlet, Macintoks, Labdoo, UNICEF); report plans "15 contacts, 5 interviews, 1-2 LOIs" for 5-12 Dec and says "No partner is claimed until it confirms in writing".
- **Weak:** one wallet (integrity, not author); solo; EU-DPP framing is stated as not mapped (README.md:246). **Best feature:** end-to-end smoke test against the real Registry, plus a found-and-documented Registry PUT bug (README "Registry update bug", fixed in v0.0.8).

### 2.2 ledionnezirii/veritrace, "VERITRACE EV" (EV battery lifecycle). Score 4/5
- **Does:** one TAR per battery; 9 lifecycle event types, 5 organisations with roles (manufacturer, service, lab, second-life, recycler); controlled hand-overs; second-life passport with lineage; independent lab test requested by the buyer; evidence PDFs hashed; certificate, QR label, listing badge, JSON API; EN/SQ.
- **Registry calls (real):** `web/src/lib/registry.ts:100` POST, `:111` PUT, `:114-115` GET version, `web/src/app/api/registry/find/route.ts:10` POST /find, `web/src/components/sidebar-panels.tsx:139` GET profile. Each write confirmed on chain via `totalVersions` + `getChecksum` (`registry.ts:70-81`); per-battery write lock; refuses to re-anchor tampered DB data and can restore from the Registry.
- **Runs:** `docker-compose.yml` (image `:latest`, not pinned), Postgres, `npm run demo:journey`. `web/scripts/e2e.ts` = 21 `check()` blocks in Playwright against the real Registry (counted; not run). e2e needs a local Chrome path. No CI.
- **Shadownet:** only a switch (`network.sh`, `.env.example:4-5`). **No committed TAR IDs**; explorer links exist in code (`web/src/lib/chain.ts:61`, shadownet.explorer.etherlink.com) and README:187, but the "22 versions on testnet" claim is not evidenced.
- **Multi-party:** `web/src/lib/passport.ts:5,87-90` role per event type, enforced on the server. But "Demo sign-in" (`web/src/lib/server.ts:15`) is a dropdown; no keys, no signatures (README "Security model" admits it).
- **Video/report/buyer:** none of the three. `docs/market-research.md:46` lists "2-3 real businesses" as to do.
- **Best feature:** independent verifier that rebuilds a passport from Registry + chain only, without its database (`web/src/components/independent.tsx`).

### 2.3 diellav/cell-trace-3d, "CellTrace 3D" (light-mobility battery). Score 3/5
- **Does:** Express + Postgres API, React UI, Three.js 3D explorer of cell groups, defect and repair traceability, AI summary and "draft from service notes" (optional OpenAI key), CSV model catalog import, 3 login roles (manufacturer, inspector, reader).
- **Registry calls (real):** `backend/registry/client.js:52` POST, `:56` GET, `:60` PUT, `:65-66` GET `/version/{id}` and `/version/raw/{id}`, re-hash of raw bytes `:70-75`. No on-chain read at all (grep `getChecksum` = 0 hits), so the verifier trusts the Registry's answer.
- **Runs:** `compose.yaml:12` pins dcap-web by digest `sha256:669f9fee...` (v0.0.9); `npm run api:smoke`; 13 backend/frontend tests (4+4+3+2). No CI, no video, no report, no buyer. README.md "Pilot" paragraph only proposes one manufacturer + one service partner. No Shadownet.
- **Best feature:** reconciles an uncertain write (reads back the TAR, accepts only if version and checksum match the submitted event); also the largest team (4 committers).

### 2.4 BlineraSallahu/kosovawood-dpp (timber and furniture). Score 1/5
- **Registry calls:** `app/api/tar/route.js:23` POST, `:57` GET latest/version, `:92` PUT; `:103-107` falls back to a new POST if PUT fails (breaks the version history).
- **Claim not a check:** `route.js:17` hardcodes `euCompliance: "EUDR & ESPR Verified"`. Plain `JSON.stringify` (no JCS). 2 commits, no tests, 2.3 KB README, no video, report or buyer, local chain only. **Best feature:** three-tab buyer / manufacturer / recycler UI (`app/components/*Tab.js`), which is thin.

## 3. (a) Most dangerous
1. **ReLoop**: complete submission package on 6 Dec, a week early. If its 5-12 Dec outreach lands even one signed LOI, it also owns the 30%. Its on-theme "refurbished = circular economy" story is easy for a DPP jury.
2. **Veritrace**: biggest product and the only multi-party flow. It overlaps our hand-over story, so a jury sees "role-based hand-overs" as already done unless we show real keys. It lacks video, report, Shadownet proof, buyer. Cheap for them to fix in 6 days.
3. Cell-trace and kosovawood: not a threat to us. Cell-trace's 3D is a visual, not trust.

## 4. (b) Food, cold chain, signed hand-overs, sampling
- **Food or cold chain:** none in C2. Searches "cold chain", "milk", "food passport" + Compellio/Registry found zero; unrelated cold-chain repos do not call the Registry. No rival code mentions temperature, drand or mass balance (grep clean).
- **Multi-party hand-overs:** veritrace only (roles, 5 orgs, "holder-only transfer"), enforced server-side, no cryptographic signer. Cell-trace has staff accounts. ReLoop and kosovawood have none. **Nobody uses keys/JWS.**
- **Random sampling or any audit selection:** nobody.

## 5. (c) What they do that we lack, to copy (cheap first)
1. **Pin the image** (ReLoop `registry/docker-compose.yml` v0.0.9; cell-trace by digest). Veritrace's `:latest` is a risk for them, not a model.
2. **Smoke test on the real Registry**, no mocks (`scripts/smoke.ts`): POST, PUT, old version readable, on-chain `getChecksum`, tamper = MISMATCH. Run in CI; nobody has CI, so that alone would stand out.
3. **Browser checks the chain itself**, not through our server (ReLoop `TamperTest.tsx`, veritrace `verify.tsx`).
4. **Write discipline:** serial queue + idempotency key (ReLoop), confirm via `totalVersions` after every PUT, per-batch lock, refuse to re-anchor tampered data (veritrace).
5. **TAR Profiles** via `@context`, as the Getting Started guide asks (ReLoop `profile.ts`). We have ORG TARs but should also register a profile.
6. **Shadownet evidence table** with TAR IDs, explorer links, measured gas/XTZ per create and update (ReLoop README.md:222-232).
7. **Package:** committed MP4 under 2 min, report PDF on the template, EN/SQ, a "what is NOT verified" label set, phone-QR instructions.
8. **Buyer kit:** interview log + one-paragraph LOI template (ReLoop `docs/outreach-kit.md:48-60`). Ours must be filled; theirs is empty.
9. Read the raw stored version (`/version/raw/`) and re-hash it (cell-trace `client.js:65-75`).

## 6. (d) Verdict
- **Maybe.** The cold chain is the only C2 entry with real signers, rule checks (6/8/10 degC, mass balance) and public random sampling, and the only one tied to live Kosovo news (Sep-Oct 2026 expired beef, Aug 2026 milk samples).
- **Risk:** food is outside ESPR (Z5 section 2), so a DPP-minded jury may call it off-theme, while ReLoop and veritrace are squarely on-theme and already polished. We win only if we match ReLoop's hygiene (items 1-7) and show a real contact (AUV, a dairy, a chain) in the 30%.
- **Do not claim "EU DPP".** Frame it as a passport on origin and compliance anchored in Reg 178/2002 Art 18, and say plainly that the chain proves who sealed which bytes, not that the thermometer told the truth.

## Caveats
- Static read: no code was run, so "21 e2e checks", "38 tests", Shadownet tx and costs are as written, not reproduced. Video length is measured (ffprobe).
- GitHub code search lags (it missed veritrace and cell-trace), so a repo that never says "compellio" in README or description could still hide. Search done 7 Dec 13:00-13:15 UTC, rate-limited twice and retried.
- Clones live in the scratchpad `clones/` folder, untouched, for follow-up questions.
