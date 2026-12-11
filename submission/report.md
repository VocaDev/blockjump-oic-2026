# Ura: PoC report skeleton (F4, owner: Flutura)

> Skeleton for the official **BlockJump PoC Report Template v1.2** (DOCX). F8 moves this text into the template and exports PDF.
> Rules (Z16 rows 13, 18-23, 29, 32): **4 pages or fewer**, exported to PDF, delete the template's grey box,
> **every claim in §1 must be visible in the repo or the video**. Section titles below follow the template's questions as
> quoted in Z16; copy the exact headings from the DOCX when filling it in. `Ura` is a working name (find-replace once #41 decides).

## Header table

| Field | Value |
|---|---|
| Challenge | C1: Certifications anyone can verify |
| Team name | BlockChainers (as registered at UMIB's BlockJump sign-up sheet; product name TBD in #41) |
| Members | Gentian Voca (admin), Flutura Hyseni, Tringa Hyseni, Arianit Xhafa |
| Contact email | _one address the organisers can write to (TBD)_ |
| Repository | _link to the `ura` repo; if private, Compellio access granted (Z16 row 14)_ |
| Video | _unlisted URL, ≤2 min, filmed on Shadownet (T8)_ |

## 1. What we built and how it uses the Registry API (Scope and functionality, 70%)

_Template asks: does it work, does it use the Registry API properly, does it match this report, what is still partial or planned?_

- **Problem in one line:** employers, tender committees and embassies check diplomas and course certificates by hand (KEK: 471 checked by hand), and a QR on a certificate can say "valid" while the issuer's accreditation was suspended (Suharekë, 1-23 Oct). _(sources: Z9 §1, Z8)_
- **What Ura does:** an accredited issuer issues a certificate → a deterministic PDF with a QR → registered as a **CERT TAR** via `POST`; anyone checks it with the QR, the code or by dropping the PDF, with no login.
- **Registry use (Z16 rows 6-10):**
  - two profile TARs (`ura-issuer-profile`, `ura-certificate-profile`); every record points to one with `@context`;
  - one **ISSUER TAR** per issuer, each accreditation status change = `PUT` (new version);
  - one **CERT TAR** per certificate; revoke and correct = `PUT` with a reason; v1 stays readable via `GET /version/<id>:<n>`;
  - canonical JSON, one write at a time, and after **every** write we read `totalVersions()` and `getChecksum(n-1)` from the chain (a 201 alone is never success).
- **Verification runs in the browser:** SHA-256 of the exact TAR bytes compared with `getChecksum(v)` read straight from the chain; it trusts neither us nor Compellio.
- **Five verdicts:** `valid` (green), `changed` (amber), `revoked`, `forged`, `not_accredited_on_day` (red).
- **The sharp difference ("valid on the day"):** the same PDF with the same hash is red if the issuer was not accredited on the block day of v1; a certificate recorded before a suspension stays green with "issuer suspended since …". No public C1 rival documents this (Z9 §4, COMPETITORS-6-DEC, our inference).
- **Demo story (matches the video and `scripts/story.test.mjs`):** issue → QR scan → valid → forged / revoked / changed → valid on the day → _(bulk check, only if A8/T6 ship)_.
- **Works / Mocked / Not built:** _copy the table from the README for judges (A10)._
- **Stated limits (Z9 §3, Z16 row 7):** one Registry wallet signs all writes (who issued is enforced by our login, not the chain); the demo accreditor is us; per-issuer keys and key rotation not built; `DELETE` and `/sd` not used (broken in v0.0.9); the Registry `find` is substring only, so we keep our own index; local block times prove nothing, so the video is on Shadownet.
- **How to run it:** `docker compose up` (Registry v0.0.9 pinned, local chain, Postgres, app, seed); judges' steps in the repo README.

## 2. Who uses it, who pays, and how big it is (Plan to adoption, 30%, part 1)

_Template asks: who would use it and who would pay; how large is the opportunity and what do people use today instead?_

- **Users:** graduates who carry the QR; first: nursing graduates heading to Germany (100-150 a year at a Heimerer-type college) and UMIB/UIBM students. _(Z9 §2)_
- **Verifiers (free):** HR, recruiters, tender committees, embassies; single check needs no login; employer bulk check with login.
- **Buyer:** issuers pay (universities, private colleges, training centres, language schools); verifying is free.
- **Evidence:** UMIB coordinator email of 26 Nov; **UIBM email of interest, 8 Dec 2026** (Erzen Isufi, Senior Career Development Officer) (non-binding): after the contest UIBM wants to examine Ura and its integration into its systems as a service for its graduates; "an initiative with value and potential" (`submission/evidence/uibm-email-8-dec-2026.pdf`). It is an email, not a signed letter: say "email".
- **Market size, each with a source:** _Kosovo course certificates (Z17), Prizren ~1,679 diplomas (Z9), BlockJump's own 200+ training certifications (Z16 row 22); add a price line._
- **What people use today:** manual phone/email checks, notarised copies, state portals that are offline. _(source per fact)_

## 3. How we reach users, what is new, and how we measure impact (Plan to adoption, 30%, part 2)

_Template asks: how would you reach your first users and what would a pilot need? What is new, who benefits, how is impact measured?_

- **Three dated reach steps:** _e.g. (1) UMIB pilot on one programme, Jan 2027; (2) one training centre via Kutia/BlockJump, Feb 2027; (3) one nursing college + German recruiter, Mar 2027 (all TBD)._
- **What a pilot needs:** issuer account + logo/colour, a hosted verify page (sq/en/de), the issuer's existing PDFs or CSV, one accreditor contact.
- **What is new:** "valid on the day" (accreditation joined by block time), history anyone can read (v1 stays readable after revoke/correct), evidence bundle that still verifies if we shut down.
- **Who benefits:** graduates (faster hiring abroad), employers/tender committees (minutes instead of days), honest issuers (forgeries of their name are caught).
- **One impact metric:** _minutes per check (manual vs Ura), or checks replaced per month._
- **Data protection (Z16 row 29):** salted holder hashes, names, birth dates and grades never on chain (the PDF hash binds the grade), demo data is synthetic (`Demo College A`, `Arta K.`); no legal review done.
- **Licence (Z16 row 28):** we call the GPL-3.0 Registry over HTTP only; our licence + third-party list in the repo.

---
**Before you submit (template checklist):** ≤4 pages · PDF · repo link works / access granted · video ≤2 min · header table filled · Genti's review passed (Sun 17:00-19:00).
