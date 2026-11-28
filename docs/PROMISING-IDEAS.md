# Promising ideas

The serious shortlist: ideas the team promoted from [ALL-IDEAS.md](ALL-IDEAS.md). Rules and tools: [REGISTRY.md](REGISTRY.md) and the [README](../README.md). Full research: [RESEARCH.md](RESEARCH.md).

Status: list open, nothing locked.

| # | Idea | Track | Score |
|---|---|---|---|
| 1 | Certificate SaaS (+ German pack, CPD add-ons) | C1 | 79-86 |
| 2 | Publiko: private, tamper-evident results lists | C3 · UIBM | 85 |
| 3 | Zarfi: sealed exam papers, traceable leaks | C3 · UIBM | 83 |
| 4 | Pastër: fresh-milk passport | C2 | 82 |
| 5 | NotaGjurmë: signed grade history | C3 · UIBM | 82 |
| 6 | StafiKyç: engineer signs, not the bidder | C1 | 78 |

Scores come from different research rounds (24-26 Nov), so treat them as rough.

**Teammate review:** it recommends **Pastër first**, with the **tender file check** (C1: "valid on that date" + CertPass + StafiKyç in one tool for tender committees) as the backup. See PR #1. The table above is the research score order, not a decision.

## 1. Certificate SaaS for course providers (C1)

- **What:** a SaaS where training centres, academies and course providers issue their certificates of completion. Each certificate is **signed** (not encrypted) with the centre's own key, registered in the Compellio Registry, and printed with a QR + short code; the paper copy keeps the centre's stamp.
- **Flow:** centre joins (we check AKK accreditation) → issues a certificate → signed PDF to the student + printed copy with QR → anyone scans: **green** valid · **red** fake or edited · **amber** dated later than it claims · "was the centre accredited **on that date**?".
- **Registry:** `ISSUER` record per centre (accredited → suspended → restored), `CERT` record per certificate (issued → corrected → revoked). Fingerprint of the PDF, the centre's signature, the claimed date; name and ID only as salted fingerprints. Search by unique tags, filtered in the app (local Registry limits, see [REGISTRY.md](REGISTRY.md)).
- **Why blockchain:** many private issuers, no shared register of issued certificates (AKK checks institutions only ✅), and even **we** can't quietly change a certificate: the fingerprints are on-chain.
- **Pain ✅:**
  - A Prizren centre not accredited by AKK allegedly issued ~1,679 vocational diplomas since 2019 at ~€300 each ([lajmi.net, 18 Aug 2026](https://lajmi.net/leshohen-rreth-1679-diploma-per-aftesim-profesional-pa-trajnime-perfitimi-dyshohet-500-mije-euro-arrestohet-pronari-i-qendres-ne-prizren/)).
  - Suharekë €490k tender: the winner's certificate was suspended 1-23 Oct 2026 while the QR check said "Valid" ([rajoni.org, 10 Nov 2026](https://rajoni.org/tenderi-gjysme-milionesh-te-suharekes-komuna-e-rekomandon-per-kontrate-kompanine-me-certifikata-te-suspenduar-dyshohet-edhe-per-falsifkim-te-dokumenteve/)).
- **Money:** centres pay per certificate or monthly; checking is free. Employers and public buyers do the checking.
- **Compared with AlmaMint (Compellio):** no wallet needed, works on paper, Albanian, tied to AKK. A team member's AlmaMint certificates could not be claimed because the wallet check failed.
- **Limits:** C1 is probably the most crowded track (a guess); a dishonest centre can still certify someone who never attended; the local Registry signs with one wallet, so each centre's identity comes from its own key in our app (say so in the report).
- **Letter targets:** private accredited trainers (ICT, language, vocational), the UMIB career office as a verifier, AKK (info.akk@rks-gov.net).
- **UIBM's reply (26 Nov):** UIBM's coordinator, after consulting the student office, calls Challenge 1 "very relevant and needed". UIBM's SMU verifies by personal number. He invites a more advanced solution that is easier for employers in Kosovo and abroad, and offers to collaborate. C2: no need at UIBM. C3: no system yet, but open to a new solution UIBM could use and share.
- **Add-ons:**
  - **German pack (AnerkennungPack):** the same QR opens a German view ("Echt" / "Manipuliert") plus an EU digital-credential export; hashes of the sworn translation and the accreditation e-confirmation are added as versions. Pain ✅: Germany's ZAB degree evaluation costs €208 and takes up to 3 months; ZAB applications rose from 45,200 (2022) to over 118,000 (2024) and include authenticity checks; the German embassy in Pristina legalises only civil-status documents (2021 leaflet; diplomas not mentioned). Payer: graduates (~€15-25 per pack) or recruitment agencies.
  - **CPD for health chambers (Licenca Live):** providers issue continuing-education certificates through #1; the chamber validates them for relicensing and shows live "good standing". Pain ✅: Nov 2022, the Chamber of Nurses suspended a licence for a year over forged certificates supplied to colleagues (RTK, Dukagjini).
- **Two cautions:** link the Accreditation Agency's free online e-confirmations (verifiable on its site since Aug 2021 ✅) instead of rebuilding them. Never show personal numbers in public views: UIBM was fined €20,000 by the privacy agency in Jun 2025 for a student list with ID numbers ✅. Pitch it as the private way to publish, not as blame.
- **More:** full idea card in [IDEA-1-CERTIFICATE-SAAS.md](IDEA-1-CERTIFICATE-SAAS.md); how certificates are protected in Kosovo and abroad, with competitor prices, in [LANDSCAPE.md](LANDSCAPE.md).

## 2. Publiko: private, tamper-evident results lists (C3, UIBM)

- **What:** exam results, admission, dorm and scholarship lists, and Senate decisions published with a QR. Each student finds their own row with a private code (no personal numbers on show); any silent edit after publishing shows as a new version with or without a reason.
- **User / payer:** rectorate, faculty secretaries, students; UIBM pays first (~€1-2k/year, a guess), then other public bodies.
- **Untrusted party:** the publisher itself (a swapped PDF or a backdated decision leaves no trace on a website).
- **Registry:** one record per list or decision; v1 = file hash + one salted hash per row (personal number + a code given to the student), signed by the secretary; each correction = `PUT` with a reason; the app diffs v1 vs latest.
- **Demo:** list published with codes only → student scans: "grade 8, unchanged since 14:02" → an admin moves one row → public page: "row 41 changed in v2, no reason" in red.
- **Pain:**
  - ✅ The privacy agency (AIP) fined UIBM **€20,000** for publishing a student list with personal ID numbers (Prishtina Insight, 26 Jun 2025; which list isn't said). Pitch Publiko as the private way to publish, not as blame.
  - ✅ UIBM's Senate-decisions page links Google Docs/Drive files and a few PDFs, no QR, signature or hash; nothing newer than 2 Dec 2022.
  - ✅ UP medicine admission, Jul 2025: ~1,800 applicants; those who missed by 0.66-1.6 points disputed the answer key (Periskopi).
- **Score:** 59/70 · 26/30 = **85**.
- **Risks:** small ticket; overlaps ArkivSeal; raise the fine tactfully with UIBM.

## 3. Zarfi: sealed exam papers, traceable leaks (C3, UIBM)

- **What:** seal the exam paper and answer key before the exam; every handover (reviewed, printed, opened in the hall) is signed by whoever receives it; each printed copy carries a variant ID, so a leaked photo points to the copy and the step.
- **User / payer:** exam office and dean; UIBM, then the ministry's matura unit and recruitment boards (guesses: €1.5-3k/year or €50-100 per test).
- **Untrusted party:** insiders (professor, print room) and an exam office that changes the key after seeing results.
- **Registry:** v1 = hashes of paper and key, signed by the professor; each handover = `PUT`; variant IDs as salted hashes; after the exam a reveal must match v1. Only hashes stored, which fits the draft law's 6-month destruction rule.
- **Demo:** a "leaked" photo maps to copy #17 and the print room · a changed answer for question 4 = hash mismatch · a legitimate correction appears as v5 signed by the dean.
- **Pain:**
  - ✅ 20 Jun 2026: an MP demanded the matura be annulled after questions circulated in online groups (Periskopi).
  - ✅ 14 Jul 2022: the Prosecutorial Council cancelled a recruitment test entirely after leaked questions (Prishtina Insight / BIRN).
  - ✅ Draft Law on the State Matura (Apr 2026), Arts 22-23: secrecy rests on signed confidentiality documents and offline storage; papers destroyed after 6 months.
  - ⚠️ QKUK nurse hiring test: alleged leaked questions and raised scores.
- **Score:** 61/70 · 22/30 = **83**. Best "wow" demo.
- **Risks:** traces leaks, doesn't stop phones in the hall; professors may resist per-copy variants.

## 4. Pastër: fresh-milk passport for Kosovo dairy (C2)

- **What:** proof that a cheese or yogurt was made from fresh Kosovo milk, not milk powder or palm oil. Scan the pack: "1,240 L from 12 farms", or red.
- **User / payer:** honest dairies pay (~€150-300/month, a guess); shoppers, supermarkets and the food agency (AUV) check free. The milk farmers' association is a natural ally.
- **Untrusted party:** the dairy (swaps in powder or palm oil). Farmers, the dairy and the lab write into one record none of them controls; a dairy's own database can be edited after an inspection.
- **Registry:** `FARM` (herd size; new version when it changes) · `INTAKE` per dairy per month (each delivery = new version, signed by the farmer in our app) · `BATCH` (produced → lab result → recalled). The app sums the versions: litres received vs litres needed for the output, and vs what the herds can give. Per-farm figures as salted fingerprints; the public sees totals and pass/fail.
- **Demo:** 12 farms deliver 2,500 L → dairy logs 500 kg cheese (needs ~4,000 L) → red gap → lab version shows vegetable fat → batch recalled → an honest yogurt scans green.
- **Pain ✅ (checked):**
  - AUV found label mismatches in 93 of 495 dairy samples, 46 with palm oil; Vita named, paused work temporarily pending lab results (Shqiptarja, 4 Aug 2026).
  - MINTI: coordinated label inspections in supermarkets from 7 Aug 2026; 14 Aug order to withdraw non-compliant products immediately (fines €3-9k for firms that ignore it).
  - Milk subsidy pays per litre delivered to a licensed dairy (€0.07 / €0.04 / €0.02 by class) and needs AUV lab proof (ADA call, Jan 2026). So delivered litres already matter to the state.
  - ❓ A ministerial decision of ~10 May 2026 banning milk powder and palm oil in dairies: snippet only, not confirmed.
- **Score:** 59/70 · 23/30 = **82**, narrowly above #1.
- **Risks:** dairies treat volumes as secret, and the guilty won't join; yield per kg varies, so it only catches large-scale swaps; a dairy and its farmers could inflate litres together (the herd cap limits it). C2 is probably less crowded (a guess).

## 5. NotaGjurmë: signed grade history (C3, UIBM)

- **What:** every grade and every later change is a signed version; the student keeps a receipt; the dean sees each late change. Could be phase 2 of Publiko.
- **Registry:** one record per salted student ID + course + session: v1 professor's grade → v2 student accepts → v3 appeal decision with the committee's 3 signatures; changes after the deadline tagged `late`. A nightly check compares the student system with the Registry.
- **Demo:** an admin changes 6 → 9 directly in the database → the nightly check flags the mismatch.
- **Pain:** ✅ UIBM appeals: 2 working days, then a 3-member committee without the examiner (accreditation report, 2020 assessment). ✅ via a news digest only: Štip, North Macedonia (5 Nov 2026), grades allegedly changed for over €21,000 (primary source ALSAT, not opened).
- **Score:** 62/70 · 20/30 = **82**.
- **Risks:** needs an export or hook from the student system (SMU vendor); politically touchy (implies staff tamper with grades).

## 6. StafiKyç: "the engineer signs, not the bidder" (C1)

- **What:** in public tenders, the engineer (key staff) confirms with his own key that he works for this bidder; past clients sign references. Committees check with one scan. Could also be a "tender file" mode of #1 (see the tender file check in [ALL-IDEAS.md](ALL-IDEAS.md)).
- **User / payer:** municipal tender committees check; engineers free; Chamber of Engineers or bidders pay (guesses).
- **Untrusted party:** a bidder forging staff contracts or references; an engineer lending his licence to two bidders.
- **Registry:** `ENGINEER` (licensed → suspended) · `COMMIT` per tender (offered → withdrawn → on site → ended) · `REFERENCE` written by the past client. The app flags double commitments and "valid at the bid deadline?".
- **Pain:**
  - ✅ Prishtina Basic Court, 23 Dec 2024 (PKR 596/22): fictitious contracts used as tender references and a forged bank (BKT) document; one convicted (2 years + €10,000), one acquitted; finality unknown.
  - ⚠️ Drenas tender, Nov 2025: an engineer stated under oath that his signature on a bidder's employment contract was forged. This is **his allegation**, recounted in the bidder's own complaint, which disputes it; outcome unknown.
  - ⚠️ A Chamber of Engineers was set up with LuxDev support (Jan 2025); "over 900 licensed" and its licensing role are unverified.
- **Score:** 58/70 · 20/30 = **78**.
- **Risks:** same track as #1; voluntary (procurement law doesn't require it); the chamber's licensing power is unconfirmed.

## Maybe (weaker, kept for reference)

- **KutiaZezë (C3, 71):** a "black box" for server and admin logs, anchored every 10-60 minutes (Merkle root per batch). ✅ Luxembourg funds a cybersecurity lab in Kosovo and support for its Cyber Security Agency (May 2026). Judges may say "use standard log monitoring or write-once storage"; needs root access on UIBM servers.
- **AccessTrail (C3, 73):** sealed access grants and hourly log fingerprints for Kosovo IT exporters, so foreign clients can see who could touch their data. ✅ STIKK IT Barometer 2025: 75% of firms export, a third had a cyber incident. No local abuse case; overlaps OraZero.
- **ArkivSeal (C3, 71):** freeze archive boxes (page fingerprints) so "old" forged documents can't appear later. ✅ Veternik: a forged "1960" ruling surfaced in 2021, ~3.92 ha, ~€12M, raids 16 Jul 2025 (Prishtina Insight). Protects only from the sealing day; the buyer is the government.

## Dropped

- **BanderolPass** (medicine price strips): the state owns the strips and plans its own track-and-trace (✅ D+ report, Jul 2026: no public evidence of a working system), so "why blockchain" is weak.
- **Building use-certificate passport and inspector-report seal:** weak "why blockchain", government-only payer.
- **CBAM steel:** out of scope.

## Earlier candidates (full text in [RESEARCH.md](RESEARCH.md))

- **OraZero (C3, 74):** an incident clock for Kosovo banks and financial firms. The incident timeline goes into the Registry, so the Central Bank can check its 4-hour reporting rule itself without seeing customer data. Backed by a rule in force since 1 Jun 2026. Full plan: [ORAZERO.md](ORAZERO.md).
- **CertPass (C2, 72):** a product passport whose test certificates come from the certifier's own record. An edited certificate PDF turns red; "was it valid on shipping day?" is answered. Same engine as "Valid on that date".
- **Trungu (C2, 68):** a timber passport for the EU deforestation rule (applies 30 Dec 2026). Real law, but wood is only €5M of Kosovo's EU exports and the forest office would have to join.

## How we decide

- Research pick: **"Valid on that date" (C1)**, a close call with **OraZero**. OraZero is the more sellable idea (a law plus a budget).
- **Switch rule (3 Dec):** go OraZero if no trainer or AKK contact commits to a letter, or a firm supervised by the Central Bank (or the Banking Association) says it will sign. Go CertPass if a Kosovo exporter will sign.
- The UMIB career office may answer "UMIB needs X": that can tip it to C1.
- The application form asks for the challenge. Whether it can change later is unknown, so ask first.
