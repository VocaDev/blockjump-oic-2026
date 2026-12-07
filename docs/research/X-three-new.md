# Three new ideas, 7 Dec 2026

Marks: ✅ page opened and read · ⚠️ search snippet only · ❓ not confirmed / my inference. Fraud cases are allegations. Dropped/benched ideas, [excluded topic], prices and invoices are not touched. No public BlockJump repo does any of the three (COMPETITORS-6-DEC.md, all 11 repos: diplomas, batteries, timber, audit logs, file hashes, hotel).

## Ranking (my scores, 1-5)

| # | Idea | Track | WOW | Demand | Ease |
|---|---|---|---|---|---|
| 1 | **Numërimi** (sealed vote-count sheets) | C3 | 5 | 5 | 4 |
| 2 | **Kilometrazhi** (car odometer passport) | C2 | 4 | 4 | 5 |
| 3 | **Konkursi i Vulosur** (hiring competition freeze) | C3 | 3 | 4 | 4 |

---

## 1. Numërimi: every count sheet, every version, sealed

**What:** each ballot box gets one Registry record. Every stage of its count (table count, entry into the results system, recount, certified result) is a new version. Anyone can diff v1 against the final.

**WOW (2 min):** open box "PS-0457". v1 (sealed at the counting table, co-signed by 3 party observers): candidate A = 38. v3 (entered centrally): A = 438. Diff goes red, "+400 after sealing, block time 02:14". Then the verifier page shows the same check for a whole municipality.

**Demand (Kosovo, fresh):**
- Election of 28 Dec 2025: CEC ordered a full recount on 20 Jan 2026 over "a high degree of inaccuracies" in candidate tallies. Party totals mostly matched; candidate tallies did not. A criminal probe was opened. ✅ [Türkiye Today, 20 Jan 2026](https://www.turkiyetoday.com/region/kosovo-orders-full-recount-of-election-results-amid-probe-into-vote-tallies-3213221)
- 109 people detained, 68,017 ballots in Prizren alone, charges "falsifying election results". ✅ [Yahoo/AP, 23 Jan 2026](https://www.yahoo.com/news/articles/kosovo-authorities-arrest-over-100-165256638.html)
- Mechanism: party votes are counted at polling stations, but candidate votes are counted in 38 Municipal Counting Centers (practice since 2023, questioned by civil society). Discrepancies were found by reviewing camera video. ✅ [Balcani Caucaso, 2 Feb 2026](https://www.balcanicaucaso.org/en/cp_article/kosovo-elections-heavy-suspicions-over-final-results/)
- Size of the correction: 36,007 votes subtracted, 20,978 added after recount (CEC chair). ⚠️ [Telegrafi snippet, Jan 2026](https://telegrafi.com/si-i-verejti-kqz-manipulimet-me-vota/) (page behind paywall, not read)
- Final results out by 1 Feb 2026 ✅ [Türkiye Today](https://www.turkiyetoday.com/region/kosovo-election-results-finalized-kurti-wins-over-51-after-recount-3213871). The article says over 100 election staff were arrested.
- EU: nothing gathered. ❓ (EU observer mission report 2025 PDF would not open as text.)

**Who solves it today / gap:**
- CEC results platform with polling-station level results and a recount section ⚠️ [IDEA entry](https://www.idea.int/answer/ans9366204547173). The CEC holds and edits its own record.
- Camera video at counting tables ✅ (above). Observer parallel counts exist (Democracy in Action, 2019) ⚠️ [slides](https://www.slideshare.net/LeonMalazogu/d4delectionskacanikferizajeng).
- Gap: no outside, block-timed, versioned copy of the count sheet that parties, observers and courts can check themselves. ❓ I did not confirm whether the CEC publishes scans of the sheets.

**Buyers (not banks):** CEC and municipal election commissions · every parliamentary party (their observers) · civil-society observers (DiA, KDI) · media fact-checkers · EU/OSCE missions · election complaints panel, courts, prosecutors (chain of evidence). Beyond elections: student councils, unions, housing assemblies, shareholder meetings, chamber-of-commerce boards (any vote with counted ballots) ❓.

**Build: S-M (3-4 days).** One TAR per box, id = "PS-0457" (exact-text search fits). PUT per stage. Each version holds counts, photo hash, signer keys (one per observer). Verifier page = GET versions + `getChecksum(n-1)` check + diff. Synthetic data only. BCBCTI (optional, +1 day): a mismatch is published as a STIX `observed-data`/`report` object to a TAXII collection that observers and media subscribe to.

**Why not:**
1. Politically hot. The Prizren case names parties and candidates: use synthetic names and say "allegations". The jury or organisers may shy away. The CEC will not integrate in 5 days, so we seal copies.
2. First-entry limit: if every observer signs a false v1, the Registry proves it unchanged, not true. Answer: three independent signers per sheet, and mismatch between them is itself the alarm.

---

## 2. Kilometrazhi: the car's odometer history, sealed

**What:** one Registry record per VIN. Each event (import entry, technical inspection, service, insurance claim, sale) adds a version with km and source. A reading lower than the previous one is flagged.

**WOW (2 min):** scan the VIN of an imported car. Timeline: Germany inspection 142,000 km (2023) → Kosovo inspection 61,000 km (2026). Red banner "rollback of 81,000 km, contradicted by sealed v2". Then try to PUT a lower reading at the dealer screen: it is stored but flagged, and the old version stays.

**Demand:**
- Kosovo imported 44,207 vehicles in 2025 (37,954 in 2024), about 90% used. ⚠️ [Telegrafi, customs data via AutoNet](https://telegrafi.com/en/over-44-thousand-cars-were-imported-in-2025--the-most-popular-used/) (page behind paywall). About 80% of imports came from Germany (customs, 2017). ⚠️ [Periskopi, Oct 2017](https://periskopi.com/en/2017/10/time-left-import-cars-kosovo)
- Kosovo law on vehicles: inspection bodies must read the odometer, fines up to €10,000 for tampering ✅ [Periskopi, 10 Jul 2017](https://periskopi.com/en/2017/7/automobile-law-contrary-technical-norms-video) (the law PDF would not open as text; article numbers ❓).
- Police case, Ferizaj, Aug 2021: altered mileage to pay less customs duty, nine criminal complaints. ⚠️ [Kosovo Online](https://www.kosovo-online.com/vesti/hronika/policija-u-urosevcu-falsifikovali-kilometrazu-da-bi-manje-platili-carinu-14-8-2021) (page blocked). Only Kosovo case I found: Kosovo-specific evidence is thin ❓.
- EU: Commission estimate 5-12% of used-car sales affected, "several billions" a year (13 Jul 2012) ✅ [FIA](https://www.fia.com/news/region-i-true-cost-mileage-fraud-billions); 30-50% for cross-border sales, same estimate ⚠️ (FIA paper, snippet). Old figure, no 2025 update found.
- EU law is moving: April 2025 package proposes national odometer databases with cross-border exchange ✅ [Commission, 24 Apr 2025](https://transport.ec.europa.eu/news-events/news/updated-rules-safer-roads-less-air-pollution-and-digital-vehicle-documents-2025-04-24_en). Parliament committee report 8 May 2026 backs garages recording readings ⚠️, adoption not confirmed ❓.

**Who solves it / gap:**
- Belgium Car-Pass: legal duty since 2004 law, non-profit since 2006, sellers must hand over the odometer history ✅ [Car-Pass](https://www.car-pass.be/en/about-car-pass). Netherlands NAP, UK MOT history, vendors (carVertical, Cebia) ⚠️.
- Kosovo: I found no public odometer-history service or shared database ❓. A German reading does not travel with the car.
- Gap: a history anyone can verify that crosses the border and is not owned by the seller.

**Buyers (not banks):** used-car importers and dealers (trust badge) · private buyers and diaspora · technical-inspection centres · insurers · leasing and banks (collateral) · customs (duty depends on car data) · police · marketplace sites ❓ (no contact yet).

**Build: S (2-3 days).** TAR per VIN, PUT per event, GET version for the timeline, QR on the car. Rollback rule is a 10-line check. Easiest of the three. Fits C2 as a "vehicle passport"; no battery/timber rival.

**Why not:**
1. Cold start and first entry: a dishonest dealer can enter a low first reading. Fix: first reading comes from an inspection centre or the German report, signed by that organisation. Without a real inspection-centre partner it stays a demo.
2. Kosovo-specific proof of rollback is one 2021 case; the big numbers are EU and from 2012 or from vendors. The 30% (real buyer) needs one dealer or inspection centre call this week.

---

## 3. Konkursi i Vulosur: the job competition that cannot be edited afterwards

**What:** for each public job competition the Registry holds: the ad (version per change), the applicant list frozen at the deadline (hashed, candidate codes only), committee scores per stage, and the final ranking. Each applicant gets a receipt.

**WOW (2 min):** competition "KEK-2026/17": 4,668 codes frozen at 23:59. A code appears at 02:10 and turns red "added after deadline". A score changes after the interview round and the final ranking flips; the diff shows which version did it. The candidate scans their receipt and sees their own line unchanged.

**Demand:**
- KEK 2022: about 4,668 applicants, 128 hired, about 230 complaints; an independent panel recommended annulling the test and interview results; competition cancelled; prosecutor investigation. Allegations of hiring relatives and party members. ✅ [Periskopi, 25 Oct 2022](https://periskopi.com/en/2022/10/bronzes-keks-famous-competition-chief-takes-entire-employment-commission)
- KEK 2024-25: 220 hires, 150 reportedly from one village, 47 allegedly with false diplomas (source: a news site, "well-informed sources"). ✅ [Periskopi, 6 Jan 2025](https://periskopi.com/en/2025/1/150-directors-village-47-false-diplomas-accession-220-employees-kek)
- Scale: 1,638 civil-service competitions announced in 2024 (1,379 in 2023); 2,980 vacancies; average procedure 116.2 days; legal violations led to cancelled procedures; acting officials hold 72% of senior posts. ✅ [GLPS, 10 Nov 2025](https://legalpoliticalstudies.org/a-long-awaited-look-insidekosovos-public-administrationan-overview-of-the-2024-humanresource-management-report/)
- Rule: Regulation 07/2025 on civil-service admission, government decision 5 Jun 2025 ⚠️ [Government PDF](https://kryeministri.rks-gov.net/wp-content/uploads/2026/01/REGULATION-NO.-072025-ON-ADMISSION-PROCEDURE-IN-THE-CIVIL-SERVICE.pdf) (not opened).
- EU: merit-based recruitment is part of accession (public-administration reform) ❓ not sourced.

**Who solves it / gap:** government HR system (HRMIS) and the Independent Oversight Board for Civil Service, which hears appeals after the fact on paper decisions ⚠️ [Board](https://kpmshc.rks-gov.net) (decisions seen as headers only). Gap: no tamper-evident freeze of the applicant list and scores that a candidate can check. ❓ I did not confirm what HRMIS publishes.

**Buyers (not banks):** public enterprises (KEK and others) and their boards · ministries and municipalities · the oversight board and the anti-corruption agency · universities · donor-funded projects and NGOs that hire · candidate groups and unions · private employers who want a clean process.

**Build: S-M (3 days).** TAR per competition, PUT per stage; list hash = Merkle root of candidate codes; receipt page by exact code search.

**Why not:**
1. Adoption: the ones who rig a competition will not volunteer. It needs a board, the oversight body or a donor as the buyer, and I found no contact.
2. WOW is quieter than Numërimi, and the KEK forged-diploma story may make the jury think "Ura again". We do not verify diplomas; say it up front.

---

## Rejected (5)

- **Procurement contract-annex trail:** annex growth cases I found are old (highway +€8.5M, signed Dec 2015, article 2018 ⚠️) and nothing fresh from the Auditor General on annexes; the state e-procurement platform already publishes contracts.
- **Whistleblower channel with a legal clock:** same engine as OraZero (receipt, deadlines, sealed steps); best kept as an OraZero rule pack, not a second project. Law and deadlines not sourced here ❓.
- **Hospital waiting-list ledger:** real pain (over 10,000 on lists, waits of 4+ years at one clinic ⚠️ [Periskopi/RFE](https://periskopi.com/en/2024/9/ckuk-patients-waiting-lists-2020)) but no proof of list manipulation found, and the hospital owns the data.
- **Charity and donation trail:** fraud cases exist but small (June 2025 donation fraud arrests ⚠️ [Periskopi](https://periskopi.com/en/2025/6/arrested-fraud-fushe-kosovo-received-women-45-euros)); no law, no buyer, depends on the charity entering its own receipts.
- **Labour contracts and timesheets:** tax authority crackdown on unregistered construction workers, July 2025 ⚠️ [Prishtina Insight](https://prishtinainsight.com/unregistered-workers-and-deadly-worksites-the-cost-of-building-without-oversight-mag/), but the state already registers workers electronically with automatic fines, and the history is not the core of the problem.

(Also dropped before research: university grade ledger, too close to Ura; livestock/subsidy passport, evidence from 2018-19 and a state registry exists.)

## Notes for the team
- Evidence gaps: Numërimi has no EU source; Kilometrazhi has one Kosovo police case; Konkursi has no oversight-board numbers. Ask the organiser/mentors for a contact before building.
- Pick order if only one: Numërimi (strongest recent evidence, open lane, BCBCTI fits). Kilometrazhi is the safest build.
- Use synthetic data in all three demos; label every real case "alleged".
