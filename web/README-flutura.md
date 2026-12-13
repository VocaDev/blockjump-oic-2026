# Flutura's part of the web app (F1, F2, F3, F5, F6, F7)

Built in this docs repo because the `ura` code repo (A1, #9) did not exist yet on 11 Dec. Copy these folders into `ura` as they are:

| Task | Folder |
|---|---|
| F1 login + issuer shell | `web/app/(auth)/login/`, `web/app/issuer/layout.tsx`, `web/app/issuer/page.tsx` |
| F2 PDF + QR | `web/lib/pdf/` |
| F3 issue form + revoke/correct | `web/app/issuer/issue/`, `web/app/issuer/certs/[code]/` |
| F5 real API + accreditor panel | `web/app/accreditor/`, `web/app/issuer/accreditation/`, `web/app/issuer/staff/` (all UI calls go through `api` in `web/lib/api/client.ts`) |
| F6 CSV bulk issue | `web/app/issuer/bulk/` (`csv.ts` + tests) |
| F7 polish | `web/app/issuer/_ui/` (shared components, styles; checked at 375 px) |

**Placeholders owned by Arianit (replace with A1's versions):** `web/package.json`, `web/tsconfig.json`, `web/next.config.mjs`,
`web/app/layout.tsx`, `web/app/globals.css`, `web/app/page.tsx`, `web/lib/api/*` (types copied from the API contract, a fetch client, and an
in-browser mock in `web/lib/api/mock/`). If A1's client exports the same `api` functions, nothing in Flutura's folders changes.

## Run it

```bash
cd web
npm install
NEXT_PUBLIC_API_MOCK=1 npm run dev      # mock API in the browser (localStorage)
npm test                                 # vitest: PDF (8) + CSV (4)
```

Mock accounts (password `demo1234`), also as demo buttons on `/login`:
`admin@college-a.demo` (issuer_admin), `staff@college-a.demo` / `staff@college-b.demo` (issuer_staff), `accreditor@demo.ura`, `hr@employer.demo` (verifier → `/employer`, Tringa's page).
In mock mode a holder name containing "fail" simulates a 502 (Registry 201 but chain read-back failed).

Without `NEXT_PUBLIC_API_MOCK=1` the UI calls the real `/api/*` routes from §2.1. `NEXT_PUBLIC_DEMO_MODE=1` shows the demo buttons against the real `POST /api/auth/demo`.

## Checked on 11 Dec (Playwright, Chromium, 375 px and 1200 px, mock mode)

- staff see only Certifikatat / Lësho / CSV; admin also sees Akreditimi / Stafi; staff opening `/issuer/accreditation` are sent back;
- issue → code + QR + PDF download; revoke button stays disabled until a reason is typed; revoke → v2;
- CSV: 5 rows → 3 issued, 1 skipped (missing name), 1 failed (simulated 502), each with its own reason;
- accreditor suspends Demo College B → B staff see the warning banner on the issue form;
- no console errors, no horizontal scroll at 375 px; `next build` passes.

**UX pass (11 Dec, Genti: focus on UI/UX end to end):** login shows a one-click demo box first, a show/hide password and a "just verifying?" pointer;
dashboard has counters that filter (all / active / revoked), clickable rows, newest first, skeleton loading and a retry on errors;
issuing is 3 steps (fill → check → done) because a Registry write cannot be deleted, missing fields are marked, future dates refused;
the result page has copy buttons for code and link and a "next step" hint; detail page has copy buttons; CSV has a template download and "start over";
the accreditor page explains what each status does to verification; every page sets its tab title; dialogs lock scroll and give focus back;
on phones the header stays on one line and tables become cards.

**UX pass 2 (11 Dec):** small libraries inside Flutura's folders (allowed by the plan): `lucide-react` icons on nav and actions, `sonner` toasts for every result (issue, revoke/correct, status change, CSV, copy, PDF), `pdfjs-dist` for a real preview of the certificate PDF on the check step (canvas, works on phones). Arianit: add these three to `web/package.json` in `ura`.

Not done here: `/api/certs/:code` has no GET in §2.1, so the detail page reads the list and picks the code.
