# POC REPORT

# Ura

> **Draft for F8 (13 Dec).** Text for the official **BlockJump PoC Report Template v1.2** (DOCX): copy each section under the
> matching heading, delete the template's "How to use this template" box and all grey prompt text, export to PDF (≤ 4 pages).
> Headings and header fields follow the template word for word (Flutura's alignment in #51, included here).
> Every claim in §1 is in the repo, in CI (`.github/workflows/smoke.yml`, `scripts/story.test.mjs`) or in the video.
> **Still to fill or confirm before export:** items marked ⟨…⟩. `Ura` is a working name (one find-replace if #41 picks another).

## Header table

| Field | Value |
|---|---|
| Challenge | 1 Certifications |
| Team or applicant | BlockChainers ⟨name on the UMIB BlockJump sign-up sheet; confirm⟩ |
| Members and roles | Gentian Voca (team admin, backend integration, review and testing), Flutura Hyseni (issuer and accreditor UI, certificate PDF, report), Tringa Hyseni (verify page, verdict engine, translations, cloud setup and video), Arianit Xhafa (Registry client, certificate API and database groundwork) |
| Contact email | ⟨one address the organisers can write to⟩ |
| Code repository | https://github.com/VocaDev/blockjump-oic-2026 ⟨confirm judge access and the reviewed revision before submission⟩ |
| Demo video | ⟨unlisted URL, ≤ 2 min, filmed on Shadownet⟩ |

## 1. Scope and features

**Problem.** In Kosovo a diploma or course certificate is a PDF or a sheet of paper with a stamp. No course provider we checked
shows a verification link or QR; the check is a phone call, a letter or a paid stamp (our survey of providers and AKK, 11 Dec 2026).
When the state energy company hired in 2024–25, HR sent a list of 471 candidates to every school to confirm their diplomas by hand
(Periskopi). In August 2026 a centre in Prizren that was never accredited allegedly issued 1,679 vocational diplomas (press reports).
An employer checking a diploma needs answers to two questions. Does this file match the issued version? What accreditation
status had been recorded for the college when it registered that diploma?

**What Ura does.** An accredited issuer (a college or training centre) issues a certificate in Ura. Ura renders a deterministic PDF
with a QR code and records the certificate on the Compellio Registry. Anyone (an employer, recruiter, tender committee or embassy)
scans the QR or types the code and gets one of five answers, with no account and in Albanian, English or German:

| Verdict | When |
|---|---|
| **Valid** (green) | the record matches the chain and the issuer was accredited when it was recorded |
| **Changed** (amber) | the issuer corrected it; the earlier version is still readable |
| **Revoked** (red) | the issuer withdrew it, with a reason and the time |
| **Not valid** (red) | unknown code, a record that does not match the chain, or a dropped PDF that matches no version |
| **Issuer not accredited on the day** (red) | the hash matches, but the issuer was suspended or withdrawn when it was recorded |

Dropping the original digital PDF checks its exact bytes. Editing the grade changes its hash. Scanning a printed QR alone checks
the linked record. An exact copy of the original PDF verifies successfully. Each issuance has a unique code, and an issuer can
currently register the same underlying award twice. Employers can upload a
CSV list and get a verdict and a holder-name match per row, saved with an audit log. An accreditor can suspend or re-accredit an issuer.

**How it uses the Compellio Registry API.**
- Two **profile TARs** (issuer, certificate) with a JSON-LD `@context`; every record points to its profile.
- One **ISSUER TAR** per institution. Every accreditation change (accredited → suspended → re-accredited) is a `PUT`, i.e. a new version.
- One **CERT TAR** per certificate: issuer, programme, date claimed, a salted holder hash and the SHA-256 of the PDF. Revoke and
  correct are `PUT`s with a reason; version 1 stays readable.
- Canonical JSON (sorted keys, ASCII only), one write at a time, and after **every** write we read `totalVersions()` and
  `getChecksum(n−1)` back from the chain. A `201` alone is never treated as success; if the read-back fails, the UI shows an error.

**Why a verifiable record matters here.** The check runs **in the verifier's browser**. It downloads the exact bytes of every version,
computes SHA-256 itself, and compares them with `getChecksum()` read straight from the chain. It also checks that the `Updated` event
sits in the stated block (that block's time is the recorded time), and that the certificate and the issuer record were written by the
configured Registry wallet. A changed record, missing version or incorrect block number fails verification against the chain.
If the RPC is unavailable, the page reports the failure. The demo accreditor enters the status history.
"Valid on the day" compares the certificate's first block with the issuer record's versions. A certificate recorded before a
suspension stays green with the line "issuer suspended since …"; one recorded after it is red, although its hash matches.

**What works, what is partial.**

| Works (in the repo, tested in CI on every push) | Partial or stated limit |
|---|---|
| Issue, revoke, correct via Registry `POST`/`PUT` with chain read-back | One Registry wallet signs all writes; who issued is enforced by our login, not by a per-issuer key |
| Deterministic PDF with QR; its hash is in the CERT TAR | The demo accreditor is us (no real accreditation body connected) |
| Browser verification, 5 verdicts, PDF drop, Advanced panel (TAR id, versions, checksums, block times, explorer link) | AKK's public register shows no records yet, so accreditation is entered by the accreditor role |
| "Valid on the day" against the versioned ISSUER TAR | Registry `DELETE` and `/sd` not used (not working in v0.0.9); `find` is substring only, so we keep our own index |
| Login with roles, employer bulk check, saved checks, audit log, sq/en/de | Per-issuer signing keys, key rotation, email delivery, SSO: not built |
| Evidence bundle download that verifies again on `/v`; public index for a hosted verify page | Hosted verify page: ⟨URL, or remove this line and the word "abroad"⟩ |

**How to run it.** `docker compose up -d --build` starts the pinned Registry (DCAP.Web v0.0.9), a local chain, Postgres, the web
app and a seed with two demo colleges and six demo certificates (one per verdict). The README gives the demo logins and the test
commands. `scripts/story.test.mjs` replays the six steps of the video against the running stack. The video is filmed on Etherlink
Shadownet (chain 127823) ⟨confirm after the Shadownet run⟩, so its block times are public.

## 2. Market potential

**Who uses it, who pays.** *Holders* (graduates) carry the QR; first: nursing and vocational graduates applying in Germany, and
university graduates (UIBM). *Verifiers* use it free: HR, recruiters, tender committees, embassies. *Issuers* pay: private colleges,
vocational and training centres, language schools and universities, because a checkable certificate makes their name worth more
and saves the staff time spent answering verification calls. Accreditation bodies (AKK, KAA) are a partner, not a buyer.

**How big.** Kosovo's national qualifications law already requires accredited institutions to report every certificate they issue,
and AKK to keep a database of them (Law 03/L-060, Art. 15 and 17); nobody has built the public check. AKK published 82 documents in 2026 alone, many of them accreditation decisions on individual institutions,
and the Ministry certifies hundreds of trainees per round in a single digital-skills
programme (272 in 2023). Abroad, Kosovo's diploma-recognition platform has been offline since March 2025 (Prishtina Insight, Nov 2025),
so diaspora and emigrating graduates fall back to paper. Global credential platforms exist (Accredible from $45 a month, Sertifier
$750 a year for 500 certificates; prices read 26 Nov 2026), but none is local, paper-first, in Albanian, or checks the issuer's
accreditation on the day. ⟨Price line, proposed: verification always free; issuers free up to 50 certificates a year, then a
per-certificate fee well below the global platforms. Team to confirm.⟩

**What people use today instead.** A phone call or letter to the school (KEK's 471-name list), notarised copies, a paid ministry
stamp, or nothing: "accepted on trust" abroad, as a KAA study-visit report puts it.

**Evidence of demand.** UIBM's Senior Career Development Officer wrote on 8 Dec 2026 that after the competition UIBM wants to
examine Ura and its integration into its systems as a service for its graduates, calling it "an initiative with value and potential"
(email, non-binding; `submission/evidence/uibm-email-8-dec-2026.pdf`).

**First users and what a pilot needs.**
1. ⟨Jan 2027⟩ UIBM: one programme's graduating class, existing diplomas re-issued with a QR.
2. ⟨Feb 2027⟩ One accredited training centre (shortlist: Probit Academy, Cacttus Education, Beetroot Academy Kosovo), reached
   through the BlockJump/Kutia network; its next course cohort issued in Ura.
3. ⟨Mar 2027⟩ One nursing or vocational college with graduates going to Germany, plus one German recruiter as a verifier.

A pilot needs an issuer account with its logo and colour, its accreditation decision entered once, its certificate data as a CSV
(bulk issue is built), a hosted verify page in sq/en/de, and on the Registry side a production node and a funded signing wallet.

## 3. Innovation and impact

**What is new.**
- **"Valid on the day."** Accreditation is its own versioned record, joined to each certificate by block order. Two graduates of
  the same programme can receive different verdicts. A certificate registered while the college was accredited stays valid after
  suspension. A second certificate registered during the suspension is flagged, even if the college enters an earlier date.
- **History anyone can read.** A correction or revocation is a new version; version 1 stays readable, with reasons and times.
- **Independent file checks.** With a saved evidence bundle and access to a trusted chain RPC, a verifier can compare the hashes
  after the issuer closes. The verifier needs current record bytes to display any versions added since export.
- **Paper first.** The QR goes on the PDF the issuer already prints, and the PDF hash binds details such as the grade without
  putting them on the chain.

**Who benefits.** Graduates get hired faster, especially abroad. Employers and tender committees get an answer in seconds instead
of letters to every school. Honest issuers are protected, because a forged certificate in their name or an edited grade shows red.
Regulators get the certificate register the law already asks for.

**How we measure impact.** One metric for the pilots: **time from "is this certificate real?" to an answer**, manual (letter or phone
to the school) against an Ura scan, measured on the pilot issuer's real verification requests. We also count the requests answered
by Ura instead of by the issuer's staff, and the share of certificates that are checked at least once.

**Data protection.** Names, birth dates and grades never go on the chain. A certificate record holds only
`SHA-256(salt | name | date of birth)` with a random salt kept in our database, and the PDF's hash. The public index for the hosted
page contains no names (the export refuses otherwise). All demo data is made up. No legal review has been done yet.
**Licence.** Our code is MIT; the Registry (GPL-3.0) is called over HTTP only; third-party licences are listed in the repo.

---

## Before you submit

_The template's own checklist, word for word. Go through it before exporting the PDF._

- [ ] The report is 4 pages or fewer and exported to PDF.
- [ ] The repository link works. If the repository is private, Compellio has access.
- [ ] The video is 2 minutes or shorter and shows the PoC working.
- [ ] The PoC uses the Compellio Registry API.
- [ ] The box above and the grey text are gone.

Team-only checks (not in the template, do not put in the PDF): every ⟨…⟩ filled or removed; `Ura` replaced if #41 picks another
name; the Shadownet and hosted-page lines match what was actually run; Genti's review passed.

Sources for §1–3 (team notes, with links): `docs/research/Z17-kosovo-course-certificates.md` (law, AKK, providers, KEK, Prizren,
NARIC), `docs/LANDSCAPE.md` (platform prices), `docs/research/Z9-ura-certichain-merge.md`, `docs/research/Z16-organiser-criteria-check.md`.
