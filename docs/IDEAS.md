# Promising ideas

The serious shortlist. Rules and tools: [REGISTRY.md](REGISTRY.md) and the [README](../README.md). Full research: [RESEARCH.md](RESEARCH.md).

Status: list open, nothing locked.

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
- **More:** full idea card in [IDEA-1-CERTIFICATE-SAAS.md](IDEA-1-CERTIFICATE-SAAS.md); how certificates are protected in Kosovo and abroad, with competitor prices, in [LANDSCAPE.md](LANDSCAPE.md).

## 2. Pastër: fresh-milk passport for Kosovo dairy (C2)

- **What:** proof that a cheese or yogurt was made from fresh Kosovo milk, not milk powder or palm oil. Scan the pack: "1,240 L from 12 farms", or red.
- **User / payer:** honest dairies pay (~€150-300/month, a guess); shoppers, supermarkets and the food agency (AUV) check free. The milk farmers' association is a natural ally.
- **Untrusted party:** the dairy (swaps in powder or palm oil). Farmers, the dairy and the lab write into one record none of them controls; a dairy's own database can be edited after an inspection.
- **Registry:** `FARM` (herd size; new version when it changes) · `INTAKE` per dairy per month (each delivery = new version, signed by the farmer in our app) · `BATCH` (produced → lab result → recalled). The app sums the versions: litres received vs litres needed for the output, and vs what the herds can give. Per-farm figures as salted fingerprints; the public sees totals and pass/fail.
- **Demo:** 12 farms deliver 2,500 L → dairy logs 500 kg cheese (needs ~4,000 L) → red gap → lab version shows vegetable fat → batch recalled → an honest yogurt scans green.
- **Pain ✅:**
  - AUV found label mismatches in 93 of 495 dairy samples, 46 with palm oil; Vita named, paused work temporarily pending lab results (Shqiptarja, 4 Aug 2026).
  - MINTI: coordinated label inspections in supermarkets from 7 Aug 2026; 14 Aug order to withdraw non-compliant products immediately (fines €3-9k for firms that ignore it).
  - Milk subsidy pays per litre delivered to a licensed dairy (€0.07 / €0.04 / €0.02 by class) and needs AUV lab proof (ADA call, Jan 2026). So delivered litres already matter to the state.
  - ❓ A ministerial decision of ~10 May 2026 banning milk powder and palm oil in dairies: snippet only, not confirmed.
- **Our score:** 59/70 · 23/30 = **82**, narrowly above #1.
- **Risks:** dairies treat volumes as secret, and the guilty won't join; yield per kg varies, so it only catches large-scale swaps; a dairy and its farmers could inflate litres together (the herd cap limits it). C2 is probably less crowded (a guess).

## 3. StafiKyç: "the engineer signs, not the bidder" (C1)

- **What:** in public tenders, the engineer (key staff) confirms with his own key that he works for this bidder; past clients sign references. Committees check with one scan. Could also be a "tender file" mode of #1.
- **User / payer:** municipal tender committees check; engineers free; Chamber of Engineers or bidders pay (guesses).
- **Untrusted party:** a bidder forging staff contracts or references; an engineer lending his licence to two bidders.
- **Registry:** `ENGINEER` (licensed → suspended) · `COMMIT` per tender (offered → withdrawn → on site → ended) · `REFERENCE` written by the past client. The app flags double commitments and "valid at the bid deadline?".
- **Pain:**
  - ✅ Prishtina Basic Court, 23 Dec 2024 (PKR 596/22): fictitious contracts used as tender references and a forged bank (BKT) document; one convicted (2 years + €10,000), one acquitted; finality unknown.
  - ⚠️ Drenas tender, Nov 2025: an engineer stated under oath that his signature on a bidder's employment contract was forged. This is **his allegation**, recounted in the bidder's own complaint, which disputes it; outcome unknown.
  - ⚠️ A Chamber of Engineers was set up with LuxDev support (Jan 2025); "over 900 licensed" and its licensing role are unverified.
- **Our score:** 58/70 · 20/30 = **78**.
- **Risks:** same track as #1; voluntary (procurement law doesn't require it); the chamber's licensing power is unconfirmed.

## Maybe (weaker, kept for reference)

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
