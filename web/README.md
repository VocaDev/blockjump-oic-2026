# Ura web app (A1: scaffold, API types, client, mock API)

Plan, API contract and task owners: [`docs/PLAN-MVP.md`](../docs/PLAN-MVP.md). This is A1 ([#9](https://github.com/VocaDev/blockjump-oic-2026/issues/9)).

> Status (Fri 11 Dec): Next.js 15 app with the §2.1 API types, a typed client and a mock backend for every endpoint. No Registry, chain or database yet: those land in A2, A4–A7.

## Run it (mocks)

Needs Node 20+.

```bash
cp .env.example web/.env.local     # from the repo root: NEXT_PUBLIC_API_MOCK=1, DEMO_MODE=1
cd web
npm ci
npm run dev                        # http://localhost:3000
```

In another terminal, from the repo root, check every endpoint answers:

```bash
node scripts/check-mocks.mjs       # prints PASS: 28 passed, 0 failed
```

## Real Registry (A2, A4)

```bash
docker compose up -d                  # chain (Anvil), registry (:6060), db (Postgres, schema from db/init.sql)
node scripts/gonogo.mjs               # A2: POST + 2 PUT, hashes read back from the chain
cd web && npm run test:int            # A4: registry client tests against the stack (fails if it is down)
A4_STOP_CHAIN=1 npm run test:int      # also stops the real `chain` container for one test
```

`web/lib/registry/` writes TARs one at a time and reads every write back from the chain (`totalVersions()`, `getChecksum(n-1)`, and the bytes the Registry serves). Anything else is `RegistryError` (HTTP 502): a 201 alone is never success. Every version is also recorded in `tar_versions` (`web/lib/db/tar-index.ts`). If the DB volume was created before `db/init.sql` existed, run `docker compose down -v` once.

## Real login (A6)

With `NEXT_PUBLIC_API_MOCK` not `1`, `/api/auth/*` and `/api/me` use Postgres: scrypt passwords (`web/lib/auth/password.ts`), sessions in the `sessions` table (the cookie holds a random token, the table only its SHA-256, 12 h), roles checked on every route by `requireRole` (`web/lib/api/server.ts`: 401 logged out, 403 wrong role). `web/middleware.ts` only redirects the staff pages to `/login` when there is no cookie; it is not the security boundary.

```bash
cd web && npm run test:int            # also seeds the 6 demo users (orgs + users, idempotent)
NEXT_PUBLIC_API_MOCK=0 DEMO_MODE=1 DATABASE_URL=postgres://ura:ura@localhost:5432/ura npm run dev
DEMO_MODE=1 node scripts/check-auth.mjs    # 23 checks over HTTP: login, 401/403, forged cookie, logout, demo
```

Demo accounts (password `demo1234`, synthetic): `accreditor@demo.ura`, `admin@college-a.demo`, `staff@college-a.demo`, `admin@college-b.demo`, `staff@college-b.demo`, `hr@employer.demo`. `POST /api/auth/demo` exists only with `DEMO_MODE=1`: never set it on a public deployment.

## Certificates, issuers, public record (A7)

Real mode (`NEXT_PUBLIC_API_MOCK` not `1`): `web/lib/certs/service.ts` writes the Registry first (with the chain read-back), our Postgres after. A failed read-back is a 502 and leaves no certificate row. Needs `CERT_PROFILE_TAR` and `ISSUER_PROFILE_TAR` (A5's seed prints them) and an ISSUER TAR in `orgs.issuer_tar_id` per issuer (the seed sets it; `npm run test:int` creates them for tests).

```bash
cd web && npm run test:int                                   # 8 A7 tests against the real stack
node scripts/check-certs.mjs                                 # 25 HTTP checks (see the header of that file for the dev-server env)
```

## Seed (A5)

```bash
docker compose up -d && node scripts/seed.mjs     # waits for the Registry; rerun = "Nothing to do"
```

Writes the 2 profile TARs (ids also stored in the `settings` table, so the API needs no env for them), issuers A (accredited) and B (accredited, then suspended), and 6 demo certificates: 3 valid, 1 revoked, 1 corrected, 1 issued while B was suspended. It prints each code with the verdict the verify page must show. Each step stores a marker, so an interrupted run resumes. `scripts/check-auth.mjs` and `scripts/check-certs.mjs` change data (`check-certs` suspends and restores ISS-B): after them run `docker compose down -v && docker compose up -d && node scripts/seed.mjs` to get the clean demo state back.

## Public index and evidence bundle (A11)

```bash
node scripts/export-public.mjs                       # writes web/public/public-index.json (code -> TAR bytes + block numbers)
node scripts/verify-bundle.mjs web/public/public-index.json   # re-hash every byte against the chain: PASS / FAIL, exit 1 on any mismatch
curl -OJ http://localhost:3000/api/bundle/URA-XXXX-XXXX        # one evidence bundle
node scripts/verify-bundle.mjs URA-XXXX-XXXX-evidence.json     # works on a bundle too, with no server of ours
```

The export refuses to write a file that contains a holder's name or birth date. With `RECORD_SOURCE=static` the app serves `/api/public/records/:code` and `/api/bundle/:code` from that file (read from `<site>/public-index.json`, or `RECORD_INDEX_URL`) and needs no database: this is the hosted verify-only site. The file is untrusted by design: the verifier checks every version against the chain checksum and the block of its `Updated` event. The index is per chain: regenerate it after every seed, and after the Shadownet seed (A9) commit that one for the hosted site.

## Mock mode

With `NEXT_PUBLIC_API_MOCK=1`, every route under `web/app/api` answers from `web/lib/api/mock/*.json` (synthetic demo data, made-up TAR ids and block numbers, nothing on a chain). Writes (issue, revoke, correct, status, bulk check) change an in-memory copy until the dev server restarts. Without the flag, routes not built yet answer `501 not_implemented`.

The UI calls the same `/api/*` routes in both modes, through `api` in `web/lib/api/client.ts`.

Mock logins, password `demo1234` (the same accounts as Flutura's login page):

| Email | Role | Org |
|---|---|---|
| `accreditor@demo.ura` | accreditor | Demo Accreditation Agency |
| `admin@college-a.demo` | issuer_admin | Demo College A |
| `staff@college-a.demo` | issuer_staff | Demo College A |
| `admin@college-b.demo` | issuer_admin | Demo College B (suspended since 2026-12-12) |
| `staff@college-b.demo` | issuer_staff | Demo College B |
| `hr@employer.demo` | verifier | Demo Employer Ltd |

`POST /api/auth/demo {"role": "..."}` logs in as the first account with that role (on with `DEMO_MODE=1`, and always in mock mode).

A holder name containing `fail` makes `POST /api/certs` answer `502 read_back_failed` (Registry 201, chain write not confirmed: the UI must never say "issued").

Mock certificates: `URA-7K2M-9QXD` (valid), `URA-2NHS-7CUG` (valid), `URA-3F8P-2LWA` (revoked), `URA-9TQR-5HNC` (corrected), `URA-4JXV-8MZE` (College B, before suspension), `URA-6WDK-1RBY` (College B, issued while suspended). Codes also resolve in lowercase or with spaces (`ura 7k2m 9qxd`).

To change the mock data, edit `scripts/gen-mocks.mjs` and run `node scripts/gen-mocks.mjs`.

## Using the API from the UI

```ts
import { api, ApiError, MOCK } from "@/lib/api/client";
import type { CertSummary } from "@/lib/api/types";

const me = await api.login("staff@college-a.demo", "demo1234");
const certs: CertSummary[] = await api.listCerts();
const href = await api.pdfHref(certs[0]);
// errors throw ApiError { status, code, message }
```

Every §2.1 endpoint has a function: `login`, `logout`, `me`, `demoLogin`, `listCerts`, `issueCert`, `updateCert`, `certPdf`, `pdfHref`, `listIssuers`, `setIssuerStatus`, `publicRecord`, `bundle`, `bulkCheck`, `listChecks`, `getCheck`, `audit`.

## Who owns what

Nobody edits another person's files; to change one, open an issue for its owner.

- **Flutura:** `web/app/(auth)`, `web/app/issuer`, `web/app/accreditor`, `web/lib/pdf`
- **Tringa:** `web/app/v`, `web/app/employer`, `web/components/verdict`, `web/lib/verify` (her `VerifyResult` mocks in `web/lib/verify/mock/`), `web/lib/i18n`, `web/lib/tar`
- **Arianit:** `web/app/api`, `web/lib/{api,registry,chain,auth,db}`, `db/`, `scripts/`, compose, CI, and the shared files `web/package.json`, `web/app/layout.tsx`, `web/app/globals.css`, `web/middleware.ts`, `.env.example`

## Rules

- No secrets in the repo: the Shadownet key goes in `.env` (gitignored).
- Demo data is synthetic. No real names, birth dates or grades on chain.
