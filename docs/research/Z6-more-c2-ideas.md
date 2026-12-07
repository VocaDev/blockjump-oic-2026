# Z6: five more C2 (Digital Product Passport) ideas, 7 Dec 2026

Marks: ✅ checked (I read the page) · ⚠️ secondary (search snippet or a law-firm summary; page blocked, PDF would not open, or not opened) · ❓ unverified.
Scores are 1-5. Rules honoured: nothing on the barred topics (energy, prices, billing documents); no batteries, wood or laptops.

## Brief (read first)
[C2 brief v1.2](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_2_-_Digital_Product_Passports_v1.2.pdf) ⚠️ (the checker could not open the PDF, so the quotes below are not confirmed; re-read it by hand):
- Scope: "creates and manages Digital Product Passports through the Compellio Registry API, recording a product's origin, composition, lifecycle or compliance data."
- Roles: "how a manufacturer creates the passport and how a buyer, regulator or recycler reads and trusts the information."
- Freedom: "The examples are starting points, not requirements." Judged: scope and functionality 70%; plan to adoption 30% ("a real user and buyer, and a way to reach them").

## Excluded and checked against
ALL-IDEAS, TOP-5, PROMISING-IDEAS, Flutura's 7 (Patenta, Mostra, Embargo, Thesari, the EmpCo eco-claims idea, Pika e Pastër, Zëri), meat/milk cold chain, batteries, ReLoop, wood, CertPass, construction products, MediPass, Kilometrazhi.
Closest overlap I found: idea 2 reuses the "kg in vs units out" trick of Pastër (milk). Different product and law; flagged so the lead can drop it.

---
## 1. Barna: passport for every lot of pesticide and farm chemicals (agro-input lots)
- **Pitch:** each imported lot of pesticide/biocide is a record; when the state bans or reclassifies it, every farm that bought that lot turns red.
- **Demand:**
  - ⚠️ Feb 2026 (search snippets only; the Kosovo Online and Telegrafi pages were blocked, so this case is not confirmed): the acting environment minister said some operators "presented pesticides as biocides", including banned substances; 100+ cases reviewed, import, distribution and use banned, permits revoked, joint inspection with the agriculture and trade ministries ([Kosovo Online, 6 Feb 2026](https://www.kosovo-online.com/vesti/drustvo/durmisi-pokrenuta-istrada-u-vezi-sa-uvozom-i-upotrebom-biocida-i-pesticida-6-2-2026), [Telegrafi EN](https://telegrafi.com/en/Institutions-launch-comprehensive-inspection-after-chemical-misuse/)). Both pages blocked my fetch (403/402); wording is from search snippets.
  - ⚠️ Customs stopped undeclared insecticides from Serbia at Brnjak, 27 Jun 2025 ([Periskopi](https://periskopi.com/en/2025/7/attempted-smuggling-brnjak-undeclared-insecticides-originating-serbia)).
  - ❓ EU residue limits (MRL) for Kosovo fruit/vegetable exports: general knowledge, not checked. No EU deadline here; the push is Kosovo enforcement now.
- **Buyers (non-bank):** agro-dealers and importers; farmer cooperatives and berry/vegetable exporters (need clean input records for EU buyers); Food and Veterinary Agency, market inspectorate and customs; donor agri programmes; retailers who buy local produce.
- **Registry design:**
  - TAR "product" (importer, authorisation number, class, active substance), TAR "lot" (lot no., quantity, dealer), TAR "farm-use" (lot no. referenced when sprayed).
  - Versions = status: authorised v1, suspended v2, banned v3 (written by the authority role); dealer sale and farm use are new versions.
  - Off-chain: lab PDFs, farm identities (hash only).
- **30-second WOW:** dealer scans a bottle: green. Authority clicks "reclassified: contains banned substance". The same scan is red, and a list shows the 14 farms and 2 export lots that used that lot. Version history shows it was green until the minute it changed.
- **Honest limit:** a fake bottle can carry a copied QR; the Registry proves the lot record, not the liquid. Authority and dealer are demo roles (one wallet signs; the app adds per-person signing).
- **Scores:** WOW 4 · demand 4 · ease 4

## 2. Hardhia: wine passport with grape-to-bottle balance
- **Pitch:** growers, winery and lab each sign their own step; a winery cannot seal more labels than the grapes delivered allow.
- **Demand:**
  - ✅ 22 May 2023: customs seized 32,850 L of wine and 2,350 L of grapes "produced without the necessary authorization" in Novak, Prizren ([Periskopi](https://periskopi.com/en/2023/5/5-000-liters-alcoholic-beverages-produced-authorization)).
  - ⚠️ EU wine e-label: ingredient and nutrition data may sit behind a QR code on the label, applying from 8 Dec 2023; the page must be factual, not marketing ([EU notice](https://eur-lex.europa.eu/eli/C/2023/1190/oj), [Scantrust summary](https://www.scantrust.com/eu-wine-label-requirements-2021-2117/)). Snippet only; "placed on market" vs "produced" wording differs between sources.
  - ✅ Rahovec winery Biopak said it exports ~80% of its output; Kosovo ships farm goods to the EU duty-free ([EEAS, 26 Apr 2019](https://www.eeas.europa.eu/delegations/kosovo/rahovec-winemakers-enter-eu-market_en)). Old, but the export route is real.
- **Buyers (non-bank):** wineries and bottlers; grape growers and cooperatives (get a signed delivery receipt); EU importers and restaurants/hotels; customs and the tax side (excise); tourists and duty-free shops.
- **Registry design:**
  - TAR "vineyard parcel" (owner, area, vintage), TAR "grape delivery" (grower signs kg), TAR "bottling lot" (litres, bottles, label range), one TAR per lot with a running label count (no TAR per bottle).
  - Versions: harvest v1 → crush v2 → lab v3 → bottled v4; every new label batch is a version that must pass the balance check.
  - Off-chain: lab PDFs, photos, the e-label web page (its hash goes in the record).
- **30-second WOW:** scan a bottle: parcel on a map, grower, lab result, "e-label valid". Then the winery tries to seal 40,000 extra labels: the balance bar overflows and the lot turns red, with the grower's signed kg beside it.
- **Honest limit:** only catches over-labelling against declared grapes; bought-in wine hidden as grapes needs the grower co-signing, which is the whole point. Same "kg in vs units out" trick as Pastër (milk), so the lead may see it as a variant. Does not detect a refilled genuine bottle.
- **Scores:** WOW 4 · demand 3 · ease 4

## 3. Goma: tyre passport from import to scrapping
- **Pitch:** a tyre's record follows it from importer to workshop to recycler; a tyre already scrapped cannot come back as "new".
- **Demand:**
  - ✅ 17 Sep 2026: GIZ says a year-long process designing producer-responsibility (EPR) models for packaging waste and tyres has concluded, with a roadmap; it expects less accumulated waste "such as old tires" ([GIZ](https://www.giz.de/en/regions/europe/kosovo/news/preparing-ground-extended-producer-responsibility-kosovo)). No law date given there.
  - ⚠️ BIRN/Prishtina Insight: Kosovo has "no official data on what happens to obsolete tires" and burning continues; the tyre protocol wants an information system for tracking ([Prishtina Insight](https://prishtinainsight.com/?p=23081)). Snippet; article date unknown.
  - ⚠️ EU: tyres are on the ecodesign (ESPR) 2025-2030 priority list, rules expected 2027 ([Sidley](https://www.sidley.com/en/insights/newsupdates/2025/04/european-commission-releases-list-of-priority-products)). Passport dates not confirmed.
  - ❓ Used-tyre rules or fraud cases in Kosovo: searched, none found.
- **Buyers (non-bank):** tyre importers and dealers; workshops/vulcanizers; bus, truck and taxi fleets; recyclers and cement kilns; Ministry of Environment (EPR) and municipalities (dumps); insurers (accident claims).
- **Registry design:**
  - TAR "tyre batch" (importer, brand, EU label class, DOT week), TAR "tyre" (serial/DOT), TAR "actor" (importer, workshop, recycler with public key).
  - Versions: imported v1 → sold v2 → fitted v3 → retreaded v4 → scrapped v5 (recycler signs, weight).
  - Off-chain: photos of the sidewall, EU label PDF.
- **30-second WOW:** a workshop scans a "new" tyre: red, "scrapped at recycler X, v5". Then EPR view: tonnes imported vs tonnes recycled this quarter, and the gap is the burning.
- **Honest limit:** a tyre with no sticker is invisible; the sealed DOT week is cross-checked by hand. EPR law not yet in force, so the buyer is a plan, not a duty.
- **Scores:** WOW 3 · demand 3 · ease 5

## 4. Lodra: toy passport with live recall
- **Pitch:** each toy model has a passport the importer fills; the inspectorate can flip a lot to "recalled", and every shop and kindergarten sees it.
- **Demand:**
  - ⚠️ EU Toy Safety Regulation 2025/2509: a digital product passport per toy model replaces the declaration of conformity, kept 10 years, reachable through a data carrier; applies from 1 Aug 2030, older stock may stay on sale ([Bureau Veritas summary](https://www.cps.bureauveritas.com/newsroom/eu-toy-safety-regulation-20252509-published)). I did not open the Official Journal.
  - ⚠️ Kosovo: the market inspectorate ordered 5,000+ "slime" toys removed after an EU alert; this recall is from 2018, not a recent case ([Telegrafi](https://telegrafi.com/mti-urdheron-largimin-e-lodres-slime-nga-tregu-kosoves/)); another report says 6 of 10 toys tested in a Dutch lab were dangerous and importers were not fined ([Telegrafi](https://telegrafi.com/nuk-ndeshkohen-kompanite-qe-sollen-lodra-te-rrezikshme-ne-kosove/)). Both blocked; snippets only, the other report's date is unclear.
  - ⚠️ New Law 08/L-279 creating one market-surveillance inspectorate (IQMT), Jan 2026 (search snippet).
- **Buyers (non-bank):** toy importers and wholesalers; retailers and online shops; kindergartens and schools (public purchases); the inspectorate and customs; parents' groups; test labs.
- **Registry design:**
  - TAR "toy model" (importer, test-report hash, age grade, chemicals result), TAR "lot" (shipment, shops).
  - Versions: declared v1 → lab result v2 → recalled v3 (inspectorate) → fixed v4.
  - Off-chain: test PDFs; only hashes in the record.
- **30-second WOW:** a parent scans the toy on the shelf: green, "tested by lab Y". Inspectorate presses "recall lot 7": the same scan turns red with the reason, and a kindergarten's bulk list of 60 toy codes shows 6 red.
- **Honest limit:** the EU date is 2030, so "soon" is weak; the only Kosovo recall found is from 2018, so the local pull is thin. A copied QR on a fake toy still shows green.
- **Scores:** WOW 3 · demand 3 · ease 5

## 5. Mbledhësi: passport for wild-harvested herbs, mushrooms and berries
- **Pitch:** a lot of wild herbs or mushrooms carries the collector's zone, date and weight from the picking point to the export jar.
- **Demand:**
  - ✅ Wild collection of forest products and medicinal/aromatic plants dominates Kosovo's organic sector, 300+ species collected, 67 with commercial value; the EU takes 95% of these exports, 83% of that forest products; collectors are mostly women with low education ([ETF, Dec 2023](https://openspace.etf.europa.eu/system/files/2023-12/Kosovo_organic%20summaryUNEDITED.pdf), text extracted from the PDF).
  - ⚠️ One exporter lists 370 contracted collectors in five certified zones ([FairWild](https://www.fairwild.org/all-fairwild-participants/agroproduct)); a case study lists "lack of registered operators and collectors" as a problem ([TRAFFIC](https://www.traffic.org/site/assets/files/8523/case-study-9-egp-maps-national-nwfps-strategy-kosovo.pdf)); older material.
  - ❓ A dated EU deadline or a Kosovo collection-permit rule: searched, not found. Demand is certification and buyer audits, not a new law.
- **Buyers (non-bank):** exporters and processors (herb, mushroom, tea, jam); control bodies (organic/FairWild); EU importers; collector cooperatives; the Forest Agency; donor value-chain programmes (GIZ-type).
- **Registry design:**
  - TAR "collector group" (certified, zone), TAR "harvest lot" (species, kg, zone code, date), TAR "export lot" (links to harvest lots by `urn:tar`).
  - Versions: picked v1 → weighed at collection point v2 → dried v3 → lab v4 → shipped v5; certificate expiry is a version.
  - Off-chain: photos, exact GPS (zone code only on-chain).
- **30-second WOW:** scan a jar of mountain tea: map of five zones, number of pickers, lab result. The control body suspends one zone's certificate; the jar flips red and shows which of the 12 lots it touched.
- **Honest limit:** the Registry cannot prove the weight or the zone were true at the weighing table; it freezes them. Rural users, so the demo uses a collection-point tablet, not a collector's phone.
- **Scores:** WOW 4 · demand 3 · ease 3

---
## Ranking
| Rank | Idea | WOW | Demand | Ease |
|---|---|---|---|---|
| 1 | Barna (agro-input lots) | 4 | 4 | 4 |
| 2 | Hardhia (wine balance) | 4 | 3 | 4 |
| 3 | Goma (tyres) | 3 | 3 | 5 |
| 4 | Lodra (toys + recall) | 3 | 3 | 5 |
| 5 | Mbledhësi (wild harvest) | 4 | 3 | 3 |

**My pick: Barna.** It has a Kosovo case from this year (pesticides sold as biocides, 100+ cases; ⚠️ search snippets only), a demo where one authority click turns farms and export lots red, and a build that is just three TAR types plus a status version. Buyer to reach first: an agro-dealer or berry cooperative for the letter, then the Food and Veterinary Agency.

Also considered and dropped: fireworks (thin evidence, only 2017-18 reports), dental implant card (no Kosovo numbers found, health data risk), right-to-repair warranty (EU rule live since 31 Jul 2026 but overlaps ReLoop), used tyres import (no Kosovo cases found).
