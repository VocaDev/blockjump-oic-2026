# Promising ideas: Top 3 + honorable mentions (5 Dec 2026)

Status: Leaning Challenge 3 (Cybersecurity). Not locked. Deadline Sun 13 Dec, 23:59 CET.

The team lead's decision: the shortlist is a **Top 3** plus honorable mentions. Everything else: see [ALL-IDEAS.md](ALL-IDEAS.md). Rules and tools: [REGISTRY.md](REGISTRY.md) and the [README](../README.md). Full research: [RESEARCH.md](RESEARCH.md).

## Why C3 now

- A faculty teaching assistant advised the team to go for cybersecurity because the other two challenges are "nothing wow".
- Demand research found the strongest legal push in C3: the EU Cyber Resilience Act (reporting live since 11 Sep 2026), NIS2 supply-chain security, DORA backup testing, and Kosovo's National Audit Office finding that state software changes are approved by email with no standard test report (Sep 2025).
- C1's paying demand is weak: course providers pay mainly for marketing.

## Top 3

| # | Idea | Challenge | Why it can win |
|---|---|---|---|
| 1 | Pranimi | C3 | The strongest demand, the smallest build, and it fits C3's sector, "IT companies" |
| 2 | Ura, the certificate bridge | C1 | The only idea with written user interest (UIBM) |
| 3 | Gjurma e Pronës | C3 | The strongest real cases (€12M); a Mitrovica notary is reachable. From a teammate's analysis, PR #3 |

## 1. Pranimi (C3)

*"Pranimi" means "acceptance" in Albanian.*

- **What:** when a software company delivers a new version, the company and the client both sign the exact build that was tested and accepted; the signatures go into the Registry. A different or poisoned build can't inherit the approval and turns red.
- **Why it can win:**
  - **70% (it works):** build size S, the smallest of the three. The red "swapped build" moment is easy to show in two minutes.
  - **30% (real user and buyer):** the EU CRA and NIS2 push suppliers to prove what they delivered. Three quarters of Kosovo IT firms exported in 2025 and a third had a cyber incident (STIKK IT Barometer 2025). The National Audit Office found, in Sep 2025, no standard testing and approval for state software. Free tools like Sigstore prove what was built, not that the client accepted it.
- **Demo:** the client approves build A → an attacker slips in build B carrying A's approval → instantly red → the real build B is approved as a new version, with history visible.
- **Risk:** no company has said yes yet. Letter routes: a STIKK member IT firm, or UIBM as the accepting client.
- **Sources:**
  - ✅ [STIKK IT Barometer 2025](https://stikk.org/wp-content/uploads/2026/10/Kosovo-IT-Barometer-2025.pdf)
  - ✅ [National Audit Office, Sep 2025](https://zka-rks.org/News/NewsArticle/7015)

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

**Origjinali** (C3, PR #2): a register of originals against deepfakes. The most "wow", but nobody pays and the image matching runs outside the Registry.

**Rikthimi** (C3): the client witnesses a backup restore test. DORA Art. 12; the National Audit Office found no plan for restoring emergency services on e-Kosova (Sep 2025). Harder to build.

**IBAN-Roja** (C3, PR #2): a versioned supplier bank account, where the version's age is the fraud signal.

**Dosja e Gjallë e Kandidatit** (C1, PR #3): a driving-licence file that grows version by version; a local driving school is reachable.

**Publiko, Zarfi, Pastër:** off the shortlist (no Kosovo demand evidence found for Publiko and Zarfi; no dairy partner for Pastër).

## How we decide

- Lock the idea this weekend (5–6 Dec).
- Ask the faculty teaching assistant which of the Top 3 is strongest.
- Get one letter of interest: a STIKK member IT firm or UIBM for Pranimi; UIBM for Ura; a Mitrovica notary for Gjurma e Pronës.
- Ask in Discord: is UIBM eligible, and can we change challenge after applying?

Everything else: see [ALL-IDEAS.md](ALL-IDEAS.md). New ideas round in progress.
