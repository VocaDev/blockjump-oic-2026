# Promising ideas: Top 3 + honorable mentions (5 Dec 2026)

Status: Leaning Challenge 3 (Cybersecurity). Not locked. Deadline Sun 13 Dec, 23:59 CET.

**Mockups of the Top 3 (design canvas, open to anyone with the link):** [BlockJump Top 3 mockups](https://claude.ai/artifact/5MZzyMs5G4ssWaTg5h118V#page-dcb81aee8d83). Main screen and a second view for OraZero, Ura and Gjurma e Pronës. Demo data only.

The team lead's decision: the shortlist is a **Top 3** plus honorable mentions. Everything else: see [ALL-IDEAS.md](ALL-IDEAS.md). Rules and tools: [REGISTRY.md](REGISTRY.md) and the [README](../README.md). Full research: [RESEARCH.md](RESEARCH.md).

## Why C3 now

- A faculty teaching assistant advised the team to go for cybersecurity because the other two challenges are "nothing wow".
- Demand research found the strongest legal push in C3. The one Kosovo firms can pay for today is OraZero's: banks, insurers, microfinance and payment firms must report cyber incidents to the Central Bank within 4 hours of discovery (since 1 Jun 2026). Behind it: the EU Cyber Resilience Act (reporting live since 11 Sep 2026), NIS2 supply-chain security, DORA backup testing, and Kosovo's National Audit Office finding that state software changes are approved by email with no standard test report (Sep 2025).
- C1's paying demand is weak: course providers pay mainly for marketing.

## Zinxhiri i Ftohtë: pasaporta e mishit dhe qumështit (C2)

*"Zinxhiri i Ftohtë" means "the cold chain" in Albanian.* New on 7 Dec. It merges our Pastër with Flutura's Mostra (lab sample + drand random sampling) and her signer-per-step pattern. Status: **promising, not locked.** Full research: [research/Z5-cold-chain.md](research/Z5-cold-chain.md).

- **What:**
  - Every batch of milk or meat gets a passport. Each handover (farm or border inspector → hauler → dairy or plant → shop → AUV or lab) is a new version, signed by that party.
  - Rules check the numbers against the law: 6/8/10 °C for milk, kg in against units out (Pastër's trick).
  - A public random draw (drand) picks which batches go to the lab (Mostra).
- **30-second WOW demo, "Relabel at the port":**
  - Scan a QR on frozen beef: v1 was signed by the border inspector (expiry 14 May 2026, label-photo hash), all green.
  - The importer's laptop sends v2 with expiry 14 Nov 2026. The check turns **red**: "expiry changed by importer; origin signer said 14 May". The old v1 stays readable.
  - Edit the truck's temperature file (11.2 °C to 5.8 °C): the hash no longer matches the sealed version.
- **Why now (fresh Kosovo cases):**
  - Sep 2026: customs in Montenegro stopped containers of Brazilian beef bound for a Kosovo company; they say workers removed the use-by dates and applied new ones ([Periskopi, 25 Sep 2026](https://periskopi.com/en/2026/9/apet-scandal-disturbing-details-expired-meat-include-company-employees)). The ~102 t beef total and the minister calling it one of the largest inspections in Kosovo's history come from [Albeu, 22 Oct 2026](https://albeu.com/english/more-than-100-tonnes-of-expired-meat-seized-muja-says-kosovo-is-carrying-out-its-largest-meat-inspection-operation/1067929/).
  - Aug 2026: AUV tested 495 milk-product samples and found 93 non-compliant, 46 of them palm oil or undeclared declarations ([Periskopi, 4 Aug 2026](https://periskopi.com/en/2026/8/milk-products-kosovo-market-undeclared-palm-oil)). On 12 Aug the market inspectorate withdrew 5,278 units ([MINTI](https://minti.rks-gov.net/en/?p=214056)). The company disputes the findings.
- **Honest risks:**
  - **Food is excluded from the EU ESPR** (Art 1(2)(a)). Do not pitch it as "EU DPP". Pitch it as a passport on origin and compliance data, anchored on Reg 178/2002 Art 18 (traceability one step back, one step forward). The C2 brief wording fits, but a jury expecting DPP-style products may see it as off-theme (C2 fit 3).
  - **The chain cannot prove the thermometer or the first record is true.** It proves who sealed which bytes, and no later than when. Defences: two independent probes that must agree, the first value signed by the party with least reason to lie (the border inspector), mass balance, and random lab sampling. Say this in the report.
  - **No buyer contact yet.** Pastër was dropped on 5 Dec for "no dairy partner", Mostra for "no contact". The AUV purchasing route is unknown.
  - Some sources are ⚠️ (AUV 2024 report, Kosovo food law text, the brief PDF could not be opened by the checker). See the marks in research/Z5.
- **Buyers (none are banks):**
  - AUV / Food and Veterinary Agency (regulator, under pressure since Sep-Oct 2026).
  - Retail chains (Viva Fresh and others): inspectors checked dairy labels on their shelves in Aug 2026.
  - Honest dairies and their associations: they lose to powder-based competitors.
  - Farmer cooperatives and donor programmes (farmers want proof of litres collected), and meat or dairy exporters to Albania and North Macedonia.
- **Scores:**

| WOW | Demand | Ease | C2 fit |
|---|---|---|---|
| 4 | 4 | 3 | 3 |

### Ide të tjera C2 (7 Dhjetor)

Five more C2 ideas, one line each. Details, sources and demos: [research/Z6-more-c2-ideas.md](research/Z6-more-c2-ideas.md). Scores are WOW / demand / ease.

- **Barna** (4 / 4 / 4): a passport for each lot of pesticide; when the state bans a lot, every farm that bought it turns red. Case from Feb 2026, but ⚠️ search snippets only. The lead pick of the five.
- **Hardhia** (4 / 3 / 4): wine passport; a winery cannot seal more labels than the grapes delivered allow. Same "kg in, units out" trick as Pastër.
- **Goma** (3 / 3 / 5): tyre passport from import to scrapping; a scrapped tyre cannot come back as "new". The law that would force it is not in force yet.
- **Lodra** (3 / 3 / 5): toy passport with a live recall. The EU date is 2030, and the only Kosovo recall found is from 2018.
- **Mbledhësi** (4 / 3 / 3): passport for wild herbs, mushrooms and berries, from picker zone to export jar. Demand comes from buyer audits, not a new law.

### Çka fitoi në gara të ngjashme

Lessons from past winners. Full table: [research/Z7-past-winners.md](research/Z7-past-winners.md). No winner of a DPP-specific or earlier BlockJump hackathon could be found, and the Infrachain fields were small (4-6 teams), so these are analogues, not proof.

- **Name the authority and the legal duty on slide 1,** then run one scenario live. Every Infrachain winner did this (parking permits, e-prescriptions, a regulator's filing).
- **Put one number next to the pain.** The 2020 winner showed about €150,000 saved a year.
- **Make the Registry do what a database cannot:** the old version stays readable and a tampered record fails the check. Winners leaned on the organiser's own platform.
- **One flow that works beats many features.** Margins were "a few points"; match the report line by line.
- **Show a pilot path with a first user we can reach,** and first outreach already done. Plain certificate checkers won nowhere; a regulator-facing record with an audit trail did.

### Ura: leading candidate (7 Dec), NOT locked, still being tested

Research and sources: [research/Z8-ura-vs-platforms.md](research/Z8-ura-vs-platforms.md).

- **How the big platforms verify, and where they break:** Credly, DataCamp, Coursera and Cisco NetAcad all verify through a vendor-hosted link or page. Platforms die (Mozilla Backpack closed in Aug 2019, Badgr moved to Canvas Credentials, then Parchment ⚠️). The issuer controls its own page, a public change history was not found, and a Credly revoke call is listed only by an aggregator ⚠️. The NetAcad verify page loads but shows little ⚠️.
- **Our angle, "valid on the day":** issuer status (accredited, suspended, withdrawn) is its own Registry record with versions, joined to each certificate by block time. The five public C1 rivals lack this (per their own docs ⚠️).
- **First adopter:** a private nursing college such as Heimerer College in Pristina (about 200 students a year, 100-150 want Germany ✅). **No contact yet.**
- **4-beat demo, 30 seconds:** green certificate; one grade edited in the PDF turns red; the college quietly files a new grade and it shows amber with v1 still readable; a diploma from a centre whose accreditation was withdrawn is red even though its hash matches.
- **Scores:** WOW 4 / demand 3 / ease 4 / C1 fit 5. Honest limit: the regulator signature in the demo is ours, and the chain cannot tell whether the first record is true.
- **Verdict:** Leading candidate, not locked: still being tested against the cold chain (C2). OraZero dropped (a professor called it an over-complicated timestamp).

## Top 3

| # | Idea | Challenge | Why it can win |
|---|---|---|---|
| 1 | OraZero | C3 | Sellable in Kosovo: banks, insurers, microfinance and payment firms must report cyber incidents to the Central Bank within 4 hours of discovery (since 1 Jun 2026); budget + legal reason to pay |
| 2 | Ura, the certificate bridge | C1 | The only idea with written user interest (UIBM) |
| 3 | Gjurma e Pronës | C3 | The strongest real cases (€12M); a Mitrovica notary is reachable. From a teammate's analysis, PR #3 |

## 1. OraZero (C3)

Full plan: [ORAZERO.md](ORAZERO.md).

- **What:** a tamper-proof incident clock. Each incident is one Registry record; every step (detected → classified → approval 1 → approval 2 → 4 h report → 72 h → 30 days → closed) is a new version, signed by whoever did it. An hourly fingerprint of the security logs is sealed as its own record. Evidence handovers are versions too (chain of custody). The Central Bank checks the 4-hour rule itself, against the chain, without seeing customer data.
- **How it meets the C3 brief:**
  - integrity of logs: hourly sealed fingerprints;
  - integrity of documents: the report sent to the Central Bank and the evidence are sealed;
  - tracking access in a tamper-evident way: every step is signed by its actor;
  - deep Registry API use: `POST` then `PUT` per step, versions read back, checksum compared with the record's own contract;
  - optional C3 tool BCBCTI: the attack's indicators (bad IP or file) are shared with other banks.
- **Why it can win:**
  - **70% (it works):** the timeline *is* the Registry version history, so every step of the demo does real work against the Registry.
  - **30% (real user and buyer):** a rule in force, a budget, a named signer (the CISO) and a named checker (the Central Bank). Sellable in Kosovo, unlike ideas whose buyers are abroad.
- **Why blockchain:**
  - The untrusted party is the reporting firm itself under deadline pressure (the easy cheat is "we found it at 04:30", not 02:14), plus an attacker with admin rights deleting log lines.
  - The firm's own database is controlled by the party being checked. A single timestamp service is one company to trust, with no history.
  - The chain is shared: the Central Bank, auditors and insurers check the same history directly.
  - Key trick: the hourly log seal is made before anyone knows it will matter, so the alert at 02:14 is already sealed in the 02:00-03:00 batch.
  - Honest limits:
    - the chain proves "recorded no later than";
    - the local Registry signs with one wallet, so per-person signatures are added by the app;
    - built-in hidden fields and `DELETE` don't work locally, so private fields become salted hashes in the app and there is no delete demo.
- **Demo:** attack detected 02:14 → two people approve → report sealed "4 h met" → a rogue admin changes the time to 04:30 and deletes a log line → the check turns red and shows the original → the Central Bank's view shows only the required fields → the evidence handover is a new version.
- **Risk:** banks are hard to reach in a week; the law doesn't ask for blockchain. Letter routes: a microfinance firm, an insurer, or the Kosovo Banking Association's cyber committee.
- **Sources:**
  - ✅ [Central Bank of Kosovo, Regulation on Information Systems and Cyber Risk Management, Art. 31.10](https://bqk-kos.org/wp-content/uploads/2025/09/ENG-Rregullore-per-sistemet-e-informacionit-1-1.pdf)
  - The full plan: [ORAZERO.md](ORAZERO.md).

## 2. Ura, the certificate bridge (C1)

*"Ura" means "bridge" in Albanian.* Formerly "Certificate SaaS". Full idea card: [IDEA-1-CERTIFICATE-SAAS.md](IDEA-1-CERTIFICATE-SAAS.md).

- **What:** one portal with two sides. Issuers (courses, academies, language schools, training centres, UIBM) register certificates after the portal checks them: required fields, accreditation for that course on that date, no duplicate codes, sensible dates and hours. Verifiers (hiring companies, HR, tender committees, embassies, other schools) check them free by QR, code or bulk list, and get **valid · forged · revoked · backdated**. Each certificate is signed with the issuer's own key and registered in the Registry (one `ISSUER` record per issuer, one `CERT` record per certificate); the paper copy keeps the issuer's stamp.
- **Why it can win:**
  - **70% (it works):** the version history *is* the product.
  - **30% (real user and buyer):** UIBM's coordinator, after consulting the student office, called diplomas "very relevant and needed", invited a more advanced solution that is easier for employers in Kosovo and abroad, and offered to collaborate (26 Nov). KEK checked 471 candidates by hand ✅. No local competitor found. Issuers pay; verifiers check free.
- **Demo:** issue → scan green → edited PDF red → "valid today but not on 16 Oct" → HR bulk check of 30 codes.
- **Risk:**
  - "Not wow": probably the most crowded challenge (a guess).
  - Course providers don't care much, and issuers' willingness to pay isn't proven.
  - UIBM documents already carry a QR.
  - A dishonest issuer can still certify someone who never attended.
- **Sources:**
  - ✅ A Prizren centre not accredited by AKK allegedly issued ~1,679 vocational diplomas since 2019 at ~€300 each ([lajmi.net, 18 Aug 2026](https://lajmi.net/leshohen-rreth-1679-diploma-per-aftesim-profesional-pa-trajnime-perfitimi-dyshohet-500-mije-euro-arrestohet-pronari-i-qendres-ne-prizren/)).
  - ✅ Suharekë €490k tender: the winner's certificate was suspended 1-23 Oct 2026 while the QR check said "Valid" ([rajoni.org, 10 Nov 2026](https://rajoni.org/tenderi-gjysme-milionesh-te-suharekes-komuna-e-rekomandon-per-kontrate-kompanine-me-certifikata-te-suspenduar-dyshohet-edhe-per-falsifkim-te-dokumenteve/)).
  - How certificates are protected in Kosovo and abroad, with competitor prices: [LANDSCAPE.md](LANDSCAPE.md).

## 3. Gjurma e Pronës (C3)

*"Gjurma e Pronës" means "the property trail" in Albanian.* From a teammate's analysis (PR #3). Full card: docs/TRINGA.md in PR #3.

- **What:** every document behind a land plot (court rulings, archive records, sales) is registered when it is issued. Before notarising, the notary checks whether the document really existed at the issuer before that date.
- **Why it can win:**
  - **70% (it works):** the version history is the product: a document that was never registered at the issuer shows red.
  - **30% (real user and buyer):** the strongest real cases of the three, up to €12M. A Mitrovica notary is reachable for a letter of interest.
- **Demo:** an archive box is sealed → months later a "1960 ruling" appears that isn't in the sealed version → the notary's check turns red.
- **Risk:**
  - Protects only from the sealing day.
  - The institutions are under investigation (political).
  - The buyer is government.
- **Sources** (✅ marks as in PR #3):
  - ✅ Veternik: a forged 1960 ruling swapped 3.92 ha of state land worth ~€12M ([Prishtina Insight](https://prishtinainsight.com/fraud-and-institutional-neglect-enabled-12-million-euro-property-heist-in-prishtina-mag/)).
  - ✅ Police, Nov 2025: a forgery network moving state land into private hands; five old typewriters were seized ([Kosovo Police](https://www.kosovopolice.com/en/state-property-forgery-network-busted-evidence-and-weapons-seized/)).
  - ✅ Police, Feb 2026: a fake passport and a fake owner sold a property through a notary; the buyer paid €1,578,180 ([Kosovo Police](https://www.kosovopolice.com/en/four-persons-arrested-under-the-suspicion-of-fraud-forgery-of-documents-and-legalization-of-false-content/)).

## Honorable mentions

**Pranimi** (C3): when a software company delivers a new version, the company and the client both sign the exact build that was tested and accepted; a swapped build turns red. It has the strongest EU legal demand (CRA, NIS2) and the smallest build, but its buyers are mostly abroad, because Kosovo IT firms mostly sell abroad. Sources: ✅ [STIKK IT Barometer 2025](https://stikk.org/wp-content/uploads/2026/10/Kosovo-IT-Barometer-2025.pdf) · ✅ [National Audit Office, Sep 2025](https://zka-rks.org/News/NewsArticle/7015).

**Origjinali** (C3, PR #2): a register of originals against deepfakes. The most "wow", but nobody pays and the image matching runs outside the Registry.

**Rikthimi** (C3): the client witnesses a backup restore test. DORA Art. 12; the National Audit Office found no plan for restoring emergency services on e-Kosova (Sep 2025). Harder to build.

**IBAN-Roja** (C3, PR #2): a versioned supplier bank account, where the version's age is the fraud signal.

**Dosja e Gjallë e Kandidatit** (C1, PR #3): a driving-licence file that grows version by version; a local driving school is reachable.

**Publiko, Zarfi, Pastër:** off the shortlist (no Kosovo demand evidence found for Publiko and Zarfi; no dairy partner for Pastër).

## How we decide

- Lock the idea this weekend (5–6 Dec).
- Ask the faculty teaching assistant which of the Top 3 is strongest.
- Get one letter of interest: a microfinance firm, an insurer or the Kosovo Banking Association's cyber committee for OraZero; UIBM for Ura; a Mitrovica notary for Gjurma e Pronës.
- Ask in Discord: is UIBM eligible, and can we change challenge after applying?

Everything else: see [ALL-IDEAS.md](ALL-IDEAS.md). New ideas round in progress.
