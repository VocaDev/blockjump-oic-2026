# Research per track

✅ = page or file read. ⚠️ = search summary only. Fraud cases are allegations unless stated. Research only: nobody contacted, no code written.
Related: [ORAZERO.md](ORAZERO.md) · [PROMISING-IDEAS.md](PROMISING-IDEAS.md) · [REGISTRY.md](REGISTRY.md) · [README](../README.md)

> **Answer first**
> - **Top 3:** 1A "Valid on that date" (C1) · 3A OraZero (C3) · 2A CertPass (C2).
> - **Recommendation:** 1A. It is a close call with OraZero. See [Recommendation](#recommendation).
> - **Big change:** no API key is needed, but the local Registry lacks some features older plans relied on.

## Read first: what changed

### 1. No API key needed. The Registry runs on our laptop

- ✅ [Getting Started guide v1.1](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf): Docker Desktop, `docker compose up -d`, API on `localhost:8080`, free local test chain. Etherlink testnet is optional.
- Words: a **TAR** is one record (one smart contract each). A **version** is a new saved copy. Only the version's **checksum** (fingerprint) goes on the chain.

### 2. The local Registry does less than the online docs

Read in the [source](https://github.com/compellio/DCAP.Web), release v0.0.7 ✅. **Not run**: confirm all of it on day 1. Full detail in [REGISTRY.md](REGISTRY.md).

| Feature | Online docs ([link](https://docs.compellio.com/registry/)) | Local code |
|---|---|---|
| Create, new version, read old version | yes | yes |
| Hidden fields (`sd`) | works | input ignored, record returned as is |
| `DELETE` | archives | answers OK, does nothing |
| `find` | match by field path | ignores field names; any value, as a substring, in any version |
| Login | API key | none |

- **Do instead:** hide fields in our own app (put salted fingerprints in the record, keep the values). Use `find` with unique tags, then filter in the app. Never demo `DELETE`.
- **Checksum:** the guide says SHA-256 of the JCS-normalised JSON ✅; the code hashes the JSON exactly as sent ✅ source. Send JCS-normalised JSON and both match.
- **Check without the Registry:** the contract has `getChecksum`, `totalVersions`, `hasChecksum` and an `Updated` event ✅ source. Chain versions start at 0 (Registry version 1 = chain 0). The event's block time gives "recorded no later than".
- "Parallel registrations are not supported" ✅ guide. Queue writes.
- **Film the demo on the Etherlink Shadownet testnet.** On the local chain the block times come from our own laptop, so they prove nothing to an outsider. The guide shows the switch: three settings, a new wallet, free test coins ✅ guide. Not tested with v0.0.7. The wallet key never goes in the repo.
- One local wallet signs everything, so "who issued this" is enforced by our app unless each issuer has its own key. Say this in the report.
- BCBCTI (challenge 3 add-on) turns threat reports into TARs and has no login ✅ guide.

### 3. Rules, from the official pages

- ✅ [Official page](https://kutia.net/block-jump-kosovo/open-innovation-challenges): eligibility = BlockJump graduates and **university students in Kosovo**; teams of 2-5 or solo; deadline Sun 13 Dec 23:59 CET.
- ✅ The briefs ([C1](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_1_-_Certifications_v1.2.pdf), [C2](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_2_-_Digital_Product_Passports_v1.2.pdf), [C3](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_3_-_Cybersecurity_v1.2.pdf)) name "University of Prishtina students". The page wording covers UMIB; still ask.
- ✅ Briefs: 70% "Does it work, use the Registry API properly and match the report?", 30% "real user and buyer, and a way to reach them".
- ✅ Brief labels: C1 "Public sector and academia" · C2 "Industry" · C3 "IT companies: corporates, startups and SMEs".
- **UMIB:** nothing found that UMIB must provide for entry. Its useful role is a contact for letters.

---

## C1: Verifiable digital diplomas

The brief also covers course certificates, professional accreditations and licences ✅.

### Local pain

- **Biggest, newest:** Prizren, Aug 2026. Prosecutors allege a centre **not accredited** by the National Qualifications Authority (AKK) issued about **1,679 vocational diplomas** since 2019 at about €300 each (about €500,000), used for jobs at home and abroad and **to meet tender criteria** ✅ [Lajmi](https://lajmi.net/leshohen-rreth-1679-diploma-per-aftesim-profesional-pa-trajnime-perfitimi-dyshohet-500-mije-euro-arrestohet-pronari-i-qendres-ne-prizren/).
- AKK's way to verify is to check that the **institution** is accredited ✅ [guide](https://akkks.rks-gov.net/guides/si-te-verifikoni-nje-institucion-te-akredituar/). Its registers list [institutions](https://akkks.rks-gov.net/sigurimi-i-cilesise/akreditimi/institucionet-e-akredituara/) and [qualifications](https://akkks.rks-gov.net/korniza/rkk-regjistri/) ✅. We saw no register of issued certificates. The institutions register showed 0 records with default filters on 25 Nov, probably just a filter default.
- **Tenders:** Prizren University excluded a bidder from a €650,000 tender over a forged ISO 45001 certificate ✅ [Indeksonline, 19 Mar 2026](https://indeksonline.net/ne-nje-tender-ne-universitetin-e-prizrenit-kompania-dorezoi-dokument-te-falsifikuar/).
- **"Valid today" is not "valid then":** in a €490,000 Suharekë municipal tender the winner was recommended on 16 Oct. The certification body told journalists the certificate was suspended from 1 Oct and restored on 23 Oct. The municipality says its QR check showed "Valid". Appeal pending ✅ [Rajoni](https://rajoni.org/tenderi-gjysme-milionesh-te-suharekes-komuna-e-rekomandon-per-kontrate-kompanine-me-certifikata-te-suspenduar-dyshohet-edhe-per-falsifkim-te-dokumenteve/) (its own dates are partly inconsistent). If the QR check ran after 23 Oct, this shows a timing gap, not a broken QR.
- Another tender indictment over an expired ISO certificate with a changed date, over €500,000 ⚠️ [Indeksonline](https://indeksonline.net/aktakuze-per-masshtrim-ne-prokurim-publik-dyshohet-se-u-falsifikua-certifikata-per-tendere-mbi-500-mije-euro/).
- **Foreign diploma recognition:** the Ministry's online platform (about €200,000) went offline in Mar 2025 after security flaws exposed applicant data ✅ [Prishtina Insight](https://prishtinainsight.com/kosovos-diploma-recognition-platform-offline-for-months-after-personal-data-breaches-mag/). On 25 Nov 2026 `naric-ks.online` returned error 526 and `naric.rks-gov.net` redirected elsewhere. Current process: not confirmed. NARIC states 4 months for a complete file ⚠️ [MASHTI](https://masht.rks-gov.net/naric-kosova-qendra-per-njohje-te-diplomave/).
- **Diaspora / Germany:** police listed fake German-language certificates first among the most forged visa documents ✅ [Periskopi 2023](https://periskopi.com/en/2023/3/kosovars-counterfeiting-documents-visa-application-languages-frequent-banking-mirrors). Two Kosovo brothers were tried in Germany over forged documents including exam passes ✅ [Periskopi 2024](https://periskopi.com/en/2024/6/germany-kosovo-brothers-court-allegedly-1m-euro-counterfeiting-language-tests-customers). German degree checks run through anabin ⚠️ [Make it in Germany](https://www.make-it-in-germany.com/en/visa-recognition/recognition/evaluation-academic-degrees).
- **UMIB:** its student system (SMU) already prints and verifies a QR on documents. Thesis buying in Kosovo is reported, mostly older and Prishtina ⚠️ [Klan Kosova](https://klankosova.tv/pazari-me-tema-te-diplomes/), [RFE/RL](https://www.evropaelire.org/a/shitja-e-temave-te-diplomes/31871544.html).

### International precedents

| What | Lesson for us |
|---|---|
| EU Digital Credentials | Signed diplomas without blockchain |
| Croatia e-diplomas | State register + QR works when one register exists |
| EBSI | EU blockchain route for cross-border diplomas |
| MIT / Blockcerts | Key and wallet trouble; employer use unclear |
| AlmaMint (Compellio) | The organiser already does course certificates |
| IAF CertSearch | Accredited ISO certificates already searchable |

- EDC: sealed with an e-seal, covers diplomas and training certificates ✅ [Europass](https://europass.europa.eu/en/european-digital-credentials-learning).
- Croatia: university diplomas in a state register since 2024 (304,088 stored by Jul 2025) ✅ [SRCE](https://www.srce.unizg.hr/en/news/isevo-digital-diploma-register-integrated-e-citizens-platform/1359); school diplomas as PDF + QR from end of 2025/26 ✅ [Croatia Week](https://www.croatiaweek.com/croatia-digital-school-certificates-diplomas-egradani/).
- EBSI university pilots ⚠️ [EBSI](https://ec.europa.eu/digital-building-blocks/sites/display/EBSI/University+Alliances). MIT doubts ⚠️ [Slashdot](https://news.slashdot.org/story/18/06/02/0116224/mit-issued-blockchain-diplomas-but-doesnt-know-if-employers-actually-use-them).
- AlmaMint: launched Jun 2024, tokens go to the student's own wallet ✅ [Chronicle.lu](https://chronicle.lu/category/ict-services/50090-almamint-launches-enabling-issuance-of-blockchain-verified-digital-certificates). A team member's AlmaMint certificates could not be claimed because the wallet check failed.
- IAF CertSearch: millions of accredited ISO certificates; upload required for accredited bodies ⚠️ [IAF](https://iaf.news/2025/01/28/iaf-mandatory-document-28-drives-upload-of-over-2-5-million-certifications/), [CertSearch](https://member.iafcertsearch.org/). It shows suspended, withdrawn and expired status; we found no dated log of status changes ⚠️ [help page](https://support.iafcertsearch.org/verifiers/getting-started/certificate-verification-guide/understand-the-certification-status). **Don't build an ISO lookup.**
- Hackathons: credential verifiers win and are common, e.g. "Certify" ⚠️ [Techpoint](https://techpoint.africa/?p=267973).
- **Gap left:** a check that answers "was this certificate **and its issuer** valid **on that day**?" for Kosovo training certificates.

### Idea 1A: "Valid on that date" (new)

- **What:** training certificates plus the provider's accreditation history.
- **User:** employers and public buyers. **Payer:** training providers per certificate, or AKK / a donor. Checking is free.
- **Why blockchain:** many private issuers, no shared register of certificates. The untrusted parties are a rogue centre, a provider that backdates, and anyone who can edit a database later.
- **Registry:** `ISSUER` record per provider (granted → suspended → restored). `CERT` record per certificate (issued → corrected → revoked). Each holds the issuer's TAR id, the PDF fingerprint, the claimed date, and salted fingerprints of name, ID number and grade. Search: unique issuer tag, filtered in the app (e.g. 40 certificates in one day).
- **Core trick:** for a chosen date, walk both version histories and compare the **claimed** date with the **on-chain** time. A late "backdated" entry shows.
- **2-min demo:** an accredited centre issues, the scan is green → an unaccredited look-alike is red → the centre is suspended, later restored → "valid on the 16th?" red although today is green → a backdated certificate turns amber → the employer sees the name only.
- **Letter by 10 Dec:** 10 asks to private accredited trainers (ICT, language, vocational), 2-3 to buyers who check certificates (a university or municipal procurement or HR office; the UMIB career office as the door), 1 to AKK (info.akk@rks-gov.net ✅). Aim: one provider letter + one verifier quote.
- **Honest limit:** an accredited centre can still certify someone who never trained. In the demo the team plays AKK.
- **Juror:** "just check AKK's list." **Answer:** the list can't show whether *this paper* came from that centre, or whether the centre was accredited *that day*.

### Idea 1B: Gati, Germany-ready nurse dossier

- **What:** diploma + clinical hours → Chamber licence → language certificate, one link.
- **User:** German employer or agency. **Payer:** college or placement agency.
- **Why blockchain:** several issuers in two countries, no shared system. Untrusted: applicant and middlemen.
- **Registry:** one record per dossier part; licence suspension = new version; grades hidden; find by dossier tag.
- **Demo:** three issuers add their part → German view → licence suspended → link turns red.
- **Letter:** Kolegji Heimerer first (about 200 nursing students a year; a Kosovo work licence is needed before German recognition ✅ [iMOVE](https://www.imove-germany.de/en/Nursing-Training-in-Kosovo.htm)), then one agency.
- **Weak points:** no case of forged nurse papers found; three issuers must join; Germany still runs its own recognition. Germany plans to halve the Western Balkans work quota to 25,000 from Jan 2027 ✅ [BA](https://www.arbeitsagentur.de/en/press/2026-40-high-level-of-labour-market-integration-under-the-western-balkans-scheme-the-federal-employment-agency-calls-for-the-quota-to-remain-unchanged); that is a different route from nurse recognition.

### Idea 1C: TezaLog, UMIB thesis record

- **User / payer:** UMIB. **Untrusted:** student, supervisor, admin.
- **Registry:** one record per thesis, versions topic → drafts → similarity report → defence; text hidden.
- **Demo:** try to insert an earlier draft date; the chain time exposes it.
- **Letter:** easiest contact (UMIB), small budget.
- **Weak point:** a bought thesis is false from version 1, so the clock does not catch the real problem. No backdating case found.

---

## C2: Digital product passport

### Local pain

- Exports 2025: €942.1M. Plastics about 12%, furniture/mattresses/lighting 9.8%, textiles 6.6%; Germany 11.4%, Switzerland 10.5% (not EU) ✅ [Chamber report via Gazeta Express](https://www.gazetaexpress.com/en/raporti-i-oek-shqiperia-partneri-kryesor-i-eksporteve-te-kosoves-deficiti-tregtar-mbi-6-mld-euro/).
- EU imports from Kosovo 2025: €315M. Plastics and rubber 66, base metals 51, misc. goods including furniture 39, food and drink 37, textiles 17, **wood only 5** ✅ [EU factsheet](https://webgate.ec.europa.eu/isdb_results/factsheets/country/details_kosovo_en.pdf). In that PDF "Exports" means EU → Kosovo; one search summary had it backwards.
- **EU deforestation law (EUDR):** applies 30 Dec 2026 (large/medium, and small firms in timber); the May 2026 review added no delay ✅ [EUSTAFOR](https://eustafor.eu/eudr-what-the-commissions-4-may-2026-simplification-package-means-for-wood-state-forests-and-non-eu-operators/), [EU](https://trade.ec.europa.eu/access-to-markets/en/news/delay-until-december-2026-and-other-developments-implementation-eudr-regulation). Wooden furniture is covered ✅ [Finnish Food Authority](https://www.ruokavirasto.fi/en/themes/deforestation-regulation/products-covered-by-the-deforestation-regulation/). No direct duty on producer countries; the first EU seller carries it ✅ EUSTAFOR.
- **Illegal logging:** a 2026 report of heavy damage, no official volume ✅ [Zërat e fshatrave](https://zeratefshatrave.org/2026/09/04/kriza-e-prerjeve-ilegale-te-pyjeve-ne-qyqavice-dhe-malet-e-drenices/); 734 m³ seized ⚠️ [source](https://www.pacensure.com/policia-pyjore-ka-konfiskuar-734-metra-kub-dru-te-prera-ilegalisht/).
- **Fake product paperwork:** the Italian certification body ECM published a Kosovo-titled warning about fake documents in its name (4 Nov 2025); it has its own online certificate search ✅ [ECM](https://www.entecerma.it/en/warning-circulation-of-false-documents-bearing-the-ecm-name-in-kosovo/). In the Suharekë case a complainant also alleges an altered manufacturer certificate ✅ (C1 link).
- We found no Kosovo guidance or readiness data on product passports ⚠️. No Kosovo passport system found.

### International precedents

- EU passport registry live since 20 Jul 2026; batteries need passports from 18 Feb 2027; textiles, furniture, mattresses, metals are named product groups ✅ [Wikipedia](https://en.wikipedia.org/wiki/EU_Digital_Product_Passport) (page is flagged for possible AI text).
- Expected acts: iron/steel first, textiles about 2027, furniture about 2028, mattresses about 2029, then about 18 months to apply ⚠️ [timeline](https://passportcraft.com/insights/dpp-timeline-2026-2030-every-deadline).
- Construction products: new rules apply from 2026; the passport waits for a further act with no date ⚠️ [Belgian ministry](https://economie.fgov.be/en/themes/enterprises/specific-sectors/construction/construction-products/regulation-eu-20243110/digital-product-passport).
- EU pilots CIRPASS-2 run to 2027 ⚠️ [Fraunhofer](https://www.izm.fraunhofer.de/en/institut/projects/cirpass-2.html).
- **Failure:** IBM + Maersk's TradeLens closed because not enough of the market joined ⚠️ [Supply Chain Dive](https://www.supplychaindive.com/news/Maersk-IBM-shut-down-TradeLens/637580/).
- Compellio already has a passport product (2023) ⚠️ [Corporate News](https://corporatenews.lu/en/archives-shortcut/archives/article/2023/04/compellio-drives-blockchain-innovation-with-a-new-digital-product-passport-solution-for-the-circular-economy).
- Hackathons: a product-claim + QR project took 2nd at a Hedera event ⚠️ [Hedera](https://hedera.com/blog/these-are-the-winners-of-the-hello-future-origins-hackathon).
- **Gap left:** small non-EU suppliers handing verifiable data to EU buyers. **Weak for us:** most legal duties are years away, EUDR aside.

### Idea 2A: CertPass, passport with checkable certificates (new)

- **User:** EU buyer or public buyer. **Payer:** the manufacturer. **Untrusted:** a manufacturer or reseller who edits a certificate PDF.
- **Registry:** the certifier writes a `REPORT` record (issued → amended → withdrawn); the maker's `PASSPORT` record links reports, materials and origin; supplier and test values hidden; find by batch tag.
- **Demo:** scan the product → all green → someone adds a company name to a certificate → red → the certifier withdraws it → "valid on shipping day?" answered.
- **Letter:** a plastics, window/door or furniture maker; a public buyer as verifier.
- **Weak points:** certifiers are mostly foreign and must join; they have their own lookups; overlaps 1A.

### Idea 2B: Trungu, timber passport for EUDR

- **User:** EU furniture importer. **Payer:** exporter. **Untrusted:** logger, sawmill, trader ("laundering" extra wood into a legal permit).
- **Registry:** `PERMIT` (plot, max m³; versions as volume is used) → sawmill `LOT` records → furniture `PASSPORT`; plot owner hidden; find by permit tag, the app adds the volumes.
- **Demo:** permit 50 m³ → intakes reach 55, red → passport from clean lots → a German importer scans.
- **Letter:** the wood processors' association (targets Germany, Austria, Switzerland ⚠️ [AWPK slides](https://www.clustercollaboration.eu/sites/default/files/event_calendar/7-Pannel-03-1-BURGAS_AWPK%20Kosovo%20wood%20industry%20ppt%20(2).pdf)), then 5 exporters.
- **Weak points:** wood is only €5M of EU imports; the forest office must join; the first logged volume can be false; imported timber share unknown; the EU has its own filing system.

### Idea 2C: Furniture / mattress passport, ready early

- **User:** EU buyer. **Payer:** exporter. **Untrusted:** supplier claims.
- **Registry:** model and batch records, new version per material change or repair; supplier list hidden; find by model tag.
- **Demo:** scan a chair, see materials, change a supplier, the old version is still readable.
- **Letter:** same association and exporters.
- **Weak points:** no urgency before about 2028-2030; the "why blockchain" is thin.

---

## C3: Cybersecurity

### Local pain

- **Central Bank (CBK) cyber rule**, read in full ✅ [Albanian PDF](https://bqk-kos.org/wp-content/uploads/2025/09/Rregullore-per-sistemet-e-informacionit-.pdf):
  - adopted 29 Aug 2025; comply from **1 Jun 2026** (Art. 67); all CBK-supervised firms except FX-only ones and insurance brokers (Art. 1);
  - **Art. 31.10:** report within **4 h of discovery**, interim 72 h, final 30 days;
  - Annex 1: signed by the security chief (CISO), states time of incident **and** discovery, emailed to dmsi@bqk-kos.org after a phone call;
  - incident register (31.4), detailed action records (32.1), logs protected (40.3), chain of custody and evidence (Annex 2, Q16-17);
  - threat-intel process incl. sharing networks (39); penetration tests yearly for banks, every 2 years for others (49.2); AI in critical functions needs prior approval (61.13).
  - It does **not** require blockchain or trusted timestamps.
- Cyber Security Law 08/L-173: essential-service operators report within 24 h ✅ [commercial summary](https://d-p3.com/law-08-l-173-cybersecurity-kosovo/), not the Gazette text. Whether banks count: not confirmed.
- Market size: about 10 banks, 9 microfinance firms, 23 other non-bank firms, 12 insurers ⚠️ [CBK Sep 2025](https://bqk-kos.org/wp-content/uploads/2025/10/CBK_FS_September-2025.pdf), [Oct 2025](https://bqk-kos.org/wp-content/uploads/2025/12/ENG-Final_Financial-System_October-2025.pdf).
- The Banking Association has a cyber committee, which **agreed to join MISP** for threat sharing (Feb 2025; whether it is in daily use: not checked) ✅ [KBA](https://bankassoc-kos.com/kosovo-banking-association-joins-the-international-cybersecurity-platform-misp-%F0%9F%8C%8D%F0%9F%92%BB/).
- DDoS attacks on government sites in 2024 ⚠️ [Balkan Insight](https://balkaninsight.com/2024/05/08/russian-hackers-accused-of-cyberattacks-on-kosovo-institutions-websites/bi/). **No case of a changed incident timeline or log found.**
- **Elections (checked, rejected):** in the 28 Dec 2025 vote, candidate preference votes were manipulated at municipal counting centres; 109 were detained in Prizren, about 68,000 candidate votes affected ✅ [BIRN](https://balkaninsight.com/2026/01/23/kosovo-detains-109-suspected-of-election-vote-tampering/bi/), [OBCT](https://www.balcanicaucaso.org/en/cp_article/kosovo-elections-heavy-suspicions-over-final-results/). The cheaters made the first record, so sealing it would freeze the false number. **No tally-sheet idea.**

### International precedents

- Estonia protects government logs with Guardtime's KSI hash chain; critics say it is not a real blockchain ⚠️ [critique](https://davidgerard.co.uk/blockchain/2017/09/06/estonias-smartcard-security-problem-is-probably-not-blockchain-related-but-what-is-estonias-blockchain), [paper](https://arxiv.org/pdf/1905.08517).
- EU DORA: first notice 4 h after an incident is classed major, at most 24 h after awareness ⚠️ [EU law](https://eur-lex.europa.eu/eli/reg_del/2025/301/oj).
- EU Cyber Resilience Act (CRA): since **11 Sep 2026** product makers report exploited flaws and severe incidents: 24 h warning, 72 h notice ✅ [Commission](https://digital-strategy.ec.europa.eu/en/policies/cra-reporting). Most other duties from Dec 2027 ⚠️.
- Software records already have a public tamper-evident log, Sigstore **Rekor** ✅ [docs](https://docs.sigstore.dev/logging/overview/).
- A juror may also say: a normal trusted timestamp (RFC 3161) or write-once storage is enough. Answer it in the report.
- Hackathons: a media "chain of custody" project won a cheqd event ⚠️ [cheqd](https://cheqd.io/?p=18763). No log-integrity winner found.
- **Gap left:** one checkable record of **when** each incident step was recorded, that the supervisor can verify without seeing customer data. We found no such tool in Kosovo.

### Idea 3A: OraZero, incident clock (includes SAGE Clock / SAGE Seal)

Full plan: [ORAZERO.md](ORAZERO.md).

- **User:** the firm's CISO; CBK as verifier. **Payer:** the financial firm. **Untrusted:** the firm and its admins under deadline pressure.
- **Registry:** `INC` record (detected → classified → 2 approvals → 4 h → 72 h → 30 d → closed), `LOG` record with hourly batch fingerprints, `EVD` records (each handover = new version). Sensitive fields hidden **by our app**. "Open past 72 h" = tag search + app filter.
- **Demo:** 4-hour rule → SAGE alert → two approvals → "4 h met" → a rogue admin edits the database and deletes a log line → the verifier reads the chain and turns red → CBK view shows only form fields → evidence handover.
- **Letter:** microfinance firms, insurers and the pension trust first, then banks, the Banking Association, a UMIB information-security professor (plan in [ORAZERO.md](ORAZERO.md)).
- **Fix before building:** drop the `DELETE`-as-archive step, built-in hidden fields and exact `find`.
- **Weak points:** discovery time is self-declared (the chain only proves "recorded no later than"; log seals help); the rule does not ask for this; no local abuse case; finance firms answer students slowly.

### Idea 3B: ReleaseSeal, release evidence for software exporters (new)

- **User:** Kosovo software firm and its EU client. **Payer:** the firm. **Untrusted:** an attacker on the build server, or the vendor rewriting history after a flaw.
- **Registry:** `RELEASE` record per build (file and ingredient-list fingerprints; list hidden), `FLAW` record (aware → 24 h → 72 h → fixed).
- **Demo:** drop the real installer, green → a poisoned one, red → the flaw clock.
- **Letter:** best odds of all for CS students: 10 software firms + STIKK. Three quarters of surveyed ICT firms exported in 2025 ⚠️ [STIKK](https://stikk.org/wp-content/uploads/2026/10/Kosovo-IT-Barometer-2025.pdf).
- **Weak points:** Rekor already does the core; outsourcers may not be the legal "maker"; no local incident found.

### Idea 3C: Bank threat-sharing ledger on BCBCTI (new)

- **User / payer:** banks, via the association. **Untrusted:** peers (who shared first, silent edits).
- **Registry:** BCBCTI makes one record per threat object; an update = new version.
- **Demo:** bank A shares a bad link, bank B verifies author and time.
- **Letter:** the Banking Association.
- **Weak points:** they already use MISP ✅; little of our own work to show; BCBCTI has no login.

---

## Ideas already on the table: verdicts

| Idea | Track | Verdict | Why |
|---|---|---|---|
| OraZero | C3 | **Keep, fix** | Rule checked; demo must change |
| SAGE Clock / Seal | C3 | Merge into OraZero | Same product, weaker hook |
| Gati | C1 | Backup | Real route, 3 issuers |
| TezaLog | C1 | **Kill** | Bought thesis passes |
| Trungu | C2 | Backup for C2 only | Real law, €5M wood, state must join |
| FitSeal | C1 | **Kill** | Can't prove presence |
| Kaska | C1 | **Kill** | Backdating unproven |
| PentestProof | C3 | Fold into OraZero | Rule hook, no abuse case |
| BugNotary | C3 | **Kill** | No payer |

- FitSeal source: Prizren clinic arrests, Jan 2024 ✅ [Periskopi](https://periskopi.com/en/2024/1/people-arrested-medical-clinic-prizren-collaborated-autoschools-certificates).
- Kaska source: 19 vs 32 workplace deaths in 2025; the article says nothing about training certificates ✅ [Prishtina Insight](https://prishtinainsight.com/fatal-workplace-accidents-expose-gaps-in-kosovos-labour-inspection-system-mag/).
- Still dead: plain UMIB diploma verifier, used-car mileage passport. CBAM steel: out of scope. New dead: election tally seal.

---

## Ranking

Scores are our own judgement on this evidence, not facts. Build = the 70% (works, uses the Registry properly). Adopt = the 30%.

| Idea | Build /70 | Adopt /30 | Total | Main risk |
|---|---|---|---|---|
| 1A Valid on date | 58 | 21 | **79** | Crowded, AlmaMint turf |
| 3A OraZero | 57 | 17 | **74** | No abuse case |
| 2A CertPass | 54 | 18 | **72** | Certifiers must join |
| 2B Trungu | 50 | 18 | 68 | Imported timber |
| 3B ReleaseSeal | 50 | 16 | 66 | Rekor exists |
| 1B Gati | 46 | 17 | 63 | 3 issuers, 2 countries |
| 1C TezaLog | 44 | 17 | 61 | False first record |
| 2C Furniture | 48 | 10 | 58 | Years too early |
| PentestProof | 46 | 11 | 57 | No abuse case |
| Kaska | 44 | 8 | 52 | Problem unproven |
| FitSeal | 40 | 10 | 50 | Can't prove presence |
| 3C Threat ledger | 40 | 10 | 50 | MISP exists |
| BugNotary | 44 | 6 | 50 | No payer |

Key evidence for the top 3:

- 1A: [Prizren case](https://lajmi.net/leshohen-rreth-1679-diploma-per-aftesim-profesional-pa-trajnime-perfitimi-dyshohet-500-mije-euro-arrestohet-pronari-i-qendres-ne-prizren/) · [AKK check guide](https://akkks.rks-gov.net/guides/si-te-verifikoni-nje-institucion-te-akredituar/) · [Suharekë tender](https://rajoni.org/tenderi-gjysme-milionesh-te-suharekes-komuna-e-rekomandon-per-kontrate-kompanine-me-certifikata-te-suspenduar-dyshohet-edhe-per-falsifkim-te-dokumenteve/)
- OraZero: [CBK regulation](https://bqk-kos.org/wp-content/uploads/2025/09/Rregullore-per-sistemet-e-informacionit-.pdf)
- CertPass: [Suharekë tender](https://rajoni.org/tenderi-gjysme-milionesh-te-suharekes-komuna-e-rekomandon-per-kontrate-kompanine-me-certifikata-te-suspenduar-dyshohet-edhe-per-falsifkim-te-dokumenteve/) · [ECM warning](https://www.entecerma.it/en/warning-circulation-of-false-documents-bearing-the-ecm-name-in-kosovo/)

## Recommendation

**Build 1A, "Valid on that date" (C1).**

- **Evidence:** a recent local abuse case (Prizren, alleged) that fits the C1 brief. OraZero has a strong rule but no local abuse case.
- **Registry:** the version history *is* the product. It answers "valid on that day?", not only "valid today?".
- **Build:** our view is that it is the smallest of the top 3 to make work: two record types and one verifier.
- **Adoption:** a private trainer is an easier ask than a bank (a guess, untested).
- **Say it right:** lead with the date check and the issuer's accreditation, not "diplomas on blockchain".

**Strongest argument against:** C1 is Compellio's AlmaMint ground, and one local wallet makes the issuer roles look fake. The prize is per challenge: our guess at a top-3 place is 35-45% for 1A, 40-50% for OraZero, about 40% for CertPass. The gap rests mostly on "C1 is the most crowded", which is **a guess with no data**. Also, the suspension story comes from a company ISO certificate; the Prizren story from training diplomas.

- **Fix to try:** a second Registry instance with its own key for the AKK role (not tested).

**Switch rule, check on 3 Dec:**

- **To OraZero** if no trainer or AKK-side contact has committed to a letter, or a CBK-supervised firm or the Banking Association's cyber committee says it will sign.
- **To CertPass** if a Kosovo exporter says it will sign. It uses the same engine as 1A.
- The application form asks for the challenge ✅. Whether it can change later: unknown, so ask first.

**Next step if we pick 1A:** send the letter asks by Fri 27 Nov, and run the day-1 Registry test.

## Still to check

- [ ] **Day 1:** run the local Registry and test `find`, `sd`, `DELETE`, checksum, chain version numbers, the Shadownet switch and a second instance with its own key.
- [ ] Ask in Discord: does UMIB count; do judges test the local Registry or Compellio's hosted one; can a team change challenge after applying; may we reuse earlier hackathon code.
- [ ] AKK: list of accredited trainers (register showed 0), and whether AKK keeps an internal list of issued certificates.
- [ ] A real verifier's view: does any employer or buyer say checking training certificates is a problem?
- [ ] IAF CertSearch: open one certificate page and see whether dated status history shows.
- [ ] CBK: any reporting guidance or portal since Jun 2026; are banks "essential operators" under the cyber law.
- [ ] EUDR: Kosovo's risk class and the exact furniture codes.
- [ ] Code-reuse and IP terms from the earlier hackathon; written OK from its teammates.
