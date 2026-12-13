# Tringa's part of the web app (T0–T8, D1)

| Task | Status | Where |
|---|---|---|
| T0 TAR builders + canonical JSON | ✅ done, 12 tests | `web/lib/tar/` (`canonical`, `buildIssuerTar`, `buildCertTar`, `holderHash`, `norm`, `tarText`) |
| T1 Verify page shell, 5 verdict cards | ✅ done | `web/app/v/[code]/`, `web/components/verdict/`, `web/lib/verify/mock/` (`/v/MOCK-VALID`, `-CHANGED`, `-REVOKED`, `-FORGED`, `-NOTACC`) |
| T2 Verdict engine | ✅ done, 35 tests | `web/lib/verify/` (`decideVerdict`, `verifyCertificate`, `gatherFacts`, chain readers) |
| T3 i18n sq/en/de + code input | ✅ done, 5 + 4 tests | `web/lib/i18n/{sq,en,de}.json`, `web/app/v/page.tsx`, `web/lib/verify/code.ts` |
| T4 Video script skeleton | ✅ done | `submission/video-script.md` |
| T5 Verify page on the engine + PDF drop | ✅ code done; real-chain run waits for the stack | `web/components/verdict/VerifyView.tsx`, `PdfDrop.tsx`, `Advanced.tsx` |
| T6 Employer bulk check, history, audit | ✅ done; real mode via A8 (`web/lib/checks/`, done in the same branch) | `web/app/employer/` |
| T1b / T7 Vercel + hosted verify | ⏳ needs Tringa's Vercel account (steps below); code side is ready (`NEXT_PUBLIC_RECORD_SOURCE=static`) | — |
| T8 Video | ⏳ filmed by a person, after A9 (Shadownet) | `submission/video-script.md` |
| D1 Dry run #1 | ✅ mock-mode run done (below); full run needs the stack | — |

## How the check works (T2)
`verifyCertificate(code, { fetchRecord, chainFor, pdf })`:
1. gets the **untrusted** `PublicRecord` (API, `/public-index.json`, or an evidence file dropped on `/v`);
2. SHA-256 of every version's exact bytes with Web Crypto (in the browser);
3. reads from the chain: `totalVersions()`, `getChecksum(n-1)`, `owner()`, and the `Updated(version)` event **in the stated block** (block time comes from the chain);
4. `decideVerdict` (plan §3, first match wins): `forged` → `revoked` → `not_accredited_on_day` → `changed` → `valid`.

A lying server never gets a green: edited bytes, a hidden later version (revocation or suspension), a false block number, another
certificate's record under this code, a certificate pointing at another issuer record, or one written by another wallet → `forged`.
RPC down, wrong chain, or the record API failing → an error card ("Cannot reach the chain…"), **never** a verdict (review focus 5).
The RPC is `NEXT_PUBLIC_RPC_URL` (build time) before the record's `rpcUrl`; if the browser is blocked (CORS) it tries `/api/rpc` and the Advanced panel says "chain read via Diplomark proxy".
The same module runs on the server (Node ≥ 20) for A8's bulk check.

## Run it
```bash
cd web
npm ci
npx vitest run lib/tar lib/verify lib/i18n app/employer
NEXT_PUBLIC_API_MOCK=1 DEMO_MODE=1 NEXT_PUBLIC_DEMO_MODE=1 npm run dev
```
In mock mode there is no chain: the page uses a pretend chain that agrees with the record and shows a yellow "Demo mode: the chain was not read" banner.
With the stack (`docker compose up -d`, seed) run without `NEXT_PUBLIC_API_MOCK` and set `NEXT_PUBLIC_RPC_URL=http://localhost:8545`.

Env read by these pages: `NEXT_PUBLIC_RPC_URL`, `NEXT_PUBLIC_API_MOCK`, `NEXT_PUBLIC_EXPLORER_BASE`,
`NEXT_PUBLIC_RECORD_SOURCE=static` (hosted page reads `/public-index.json`), `NEXT_PUBLIC_VERIFY_SAMPLES=0` (hides the MOCK-* links on `/v`).

## Checked on 11 Dec (Playwright, Chromium, 375 px and 1200 px, mock mode, `next build` passes)
- `dpm 7k2m 9qxd` typed on `/v` → `/v/DPM-7K2M-9QXD` (new codes are `DPM-`; `ura 7k2m 9qxd` → `/v/URA-7K2M-9QXD` still works for codes issued before the rename); `/v/dpm%207k2m%209qxd` redirects to the canonical URL;
- all five MOCK-* pages show their verdict and the Advanced panel with checksums; no horizontal scroll at 375 px;
- SQ → EN → DE changes every string (`E revokuar` / `Revoked` / `Widerrufen`) and survives a reload;
- mock records (fixtures keep the older `URA-` prefix on purpose, which also tests it): URA-7K2M-9QXD valid, URA-3F8P-2LWA revoked, URA-9TQR-5HNC changed, unknown code forged;
- an edited PDF dropped on a valid certificate → red "Not valid / the file does not match"; removing it → green again; a non-PDF is refused;
- an evidence bundle (`/api/bundle/:code`) dropped on `/v` verifies;
- employer: demo login → 5-row example → 5 rows with verdict + name match → CSV export (6 lines) → saved checks → saved check opens → activity log shows "bulk check".

## D1 dry run #1 (mock mode, 11 Dec) — findings for the owners
| Beat | Result | Owner / issue to open |
|---|---|---|
| 1 Issue | works in mock mode (Flutura's F-pages) | — |
| 2–3 QR + valid | works; real chain not tried here (the sandbox cannot pull the Registry image from ghcr) | re-run on the stack |
| 4 forged / revoked / changed | works (mock + engine tests) | — |
| 5 valid on the day | engine tests pass (B1 green + "issuer today", B2 red, same-block case strict) | re-run on the seeded stack |
| 6 bulk | works in mock mode; real mode done in A8 (`web/lib/checks/service.ts`), checked by `scripts/story.test.mjs` in CI | — |

## Issues for Arianit (#52–#55): all done in this branch after Genti's go-ahead (Arianit could not work on 13 Dec)
1. **`.env.example`**: add `NEXT_PUBLIC_RECORD_SOURCE=` (empty = API; `static` on Vercel) and `NEXT_PUBLIC_VERIFY_SAMPLES=`; set `NEXT_PUBLIC_VERIFY_BASE` to the Vercel URL once T1b exists (before A9).
2. **`web/middleware.ts`** (T7): when `HOSTED_VERIFY_ONLY=1`, redirect every path except `/v`, `/v/*`, `/_next/*`, `/public-index.json` to `/v`.
3. **`/api/rpc`** (optional, plan §2): a JSON-RPC pass-through to `NEXT_PUBLIC_RPC_URL`, read-only methods only (`eth_chainId`, `eth_call`, `eth_getLogs`, `eth_getBlockByNumber`). The verify page already falls back to it.
4. **A8** as in the D1 table above. `web/lib/certs/tar.ts` can now re-export from `web/lib/tar` (tests show the output is byte-identical).

## T1b / T7 steps (need Tringa's own Vercel login)
1. vercel.com → New Project → import the repo → Root Directory `web` → Framework Next.js.
2. Env: `NEXT_PUBLIC_RECORD_SOURCE=static`, `HOSTED_VERIFY_ONLY=1`, `NEXT_PUBLIC_RPC_URL=https://node.shadownet.etherlink.com`, `NEXT_PUBLIC_EXPLORER_BASE=<Shadownet explorer>`.
3. Deploy → open `https://<project>.vercel.app/v/MOCK-VALID` (T1b done-when) → give the URL to Arianit for `NEXT_PUBLIC_VERIFY_BASE` **before** the Shadownet seed.
4. After A11 writes `web/public/public-index.json`: redeploy; scan a Shadownet demo QR on a phone on mobile data → correct verdict (T7 done-when); put the URL in the report.
5. Keep the project un-paused until 18 Dec (Z16 row 31).
