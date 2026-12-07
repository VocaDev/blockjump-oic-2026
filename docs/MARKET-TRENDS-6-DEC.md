# Market and trends, 6 Dec 2026

Team doc. Built from three research passes plus a fact check; the check's corrections are applied.
Marks: ✅ page opened and read · ⚠️ search snippet or partly confirmed · ❓ not confirmed or our own reading. "(inf)" = our inference, not a source claim. Fraud cases are allegations.

## 1. Answer first

- **Where blockchain is now:** the chain got boring. It is paid for where money moves or a law forces it (repo settlement, bank rails, tokenised assets). "Blockchain for supply chain" networks nobody had to join closed (TradeLens, 2023). ✅
- **What pays:** a legal duty, a regulator or a payment flow. A hash tree with a legal need survives; the word "blockchain" is optional (Estonia's KSI). ⚠️
- **Best fit for a hash registry:** C3, tamper-evident evidence. It matches the EU's own legal definition of a qualified electronic ledger (Reg. 2025/2531). C2 has the hardest EU date (batteries, 18 Feb 2027) but the weakest Kosovo buyer. ✅
- **Kosovo buyer reality:** real pain, small paying market. A dated duty exists for banks (CBK incident rule, 1 Jun 2026); the state wallet (3 Nov 2026) and Europass narrow C1. Crypto: 1 licensed operator as of 9 Jul 2026. ✅/⚠️
- **Export angle:** Kosovo teams already sell IT services abroad (EUR 347.4M in 2024). Sell as a white-label evidence layer (NIS2/CRA reports), reached through Compellio in Luxembourg, not as a boxed product. ✅/(inf)

## 2. State of the market 2026

- **Repo settlement:** Broadridge DLR averaged $365B a day in July 2026, over $8T for the month; the daily average is +28% year on year. ✅ [The Block, 11 Aug 2026]
- **Bank rails:** Swift said on 9 Jul 2026 its ledger is ready; 17 banks pilot tokenised-deposit payments. ⚠️ JPMorgan Kinexys: over $5B a day (Apr 2026). ⚠️
- **Tokenised assets:** about $37.9B by 6 Aug 2026, from $5.8B on 1 Jan 2025; sources range $23.6B to $37.9B. ⚠️
- **Stablecoins:** supply flat (about $304B, Sep 2026); payment volume up 45% to about $482B; euro stablecoins only about $900M. ⚠️
- **Software supply chain:** Sigstore Rekor v2 generally available Oct 2025; npm and PyPI attach signed provenance. ⚠️
- **Etherlink (the chain under the Registry):** small, about 70M transactions in total (Mar 2026). Fine for anchoring, not a selling point. ⚠️
- **Rule (❓ our reading):** buyers pay when a law, regulator or payment forces it. Without that, no one buys.

## 3. Trends that matter

| Trend | Key date | Why it matters for us | Mark |
|---|---|---|---|
| EU Digital Identity Wallet | Wallets 24 Dec 2026; accepted Dec 2027 | Credentials sit in wallets. We are the status and audit layer, not the wallet. Never claim "wallet-compatible". | ✅ |
| Qualified electronic ledgers | Reg. 2025/2531, in force 6 Jan 2026 | Legal name for what the Registry does: ordered, hash-linked records, change "immediately detectable". We say "same properties", not "qualified". | ✅ |
| Digital Product Passport, CBAM | Registry live 20 Jul 2026; batteries 18 Feb 2027; CBAM declaration 30 Sep 2027 | Passport needs a persistent ID and signed history. No source says a blockchain is required. | ✅/⚠️ |
| AI Act marking and logs | Art. 50 from 2 Aug 2026; high-risk 2 Dec 2027 | AI action logs are something buyers must keep. A Registry can seal them. | ⚠️ |
| CRA, NIS2, DORA evidence | CRA reporting since 11 Sep 2026; CRA main duties 11 Dec 2027 | Incident reports and audit trails. "Immutable logs" is vendor wording, not legal text. We say "supports". | ✅/⚠️ |
| Post-quantum | EU plans end 2026; high-risk 31 Dec 2030 | Quantum hits signatures, not SHA-256. Store hash and signature scheme in each record. | ✅/⚠️ |
| Tokenisation and MiCA | Live now | Chains are normal infrastructure; no role for a student PoC. | ⚠️ |

Sources for the table are in section 8.

## 4. Per challenge

Shared limit of a hash registry (❓): it proves "this record existed in this version and was not changed". It does not prove the first entry was true, hide data, or keep data available. Every card says who signs the first entry.

### C1 Verifiable credentials (diplomas, certificates)
- **Market needs:** employers and public bodies checking diplomas without calling the school; revocation; privacy.
- **Already covered:** Europass European Digital Credentials (sealed, tamper-checkable, wallet storage) ✅; EUDI wallets from Dec 2026; EBSI diploma pilots ⚠️; Compellio's AlmaMint; two student diploma-QR repos already exist ✅.
- **Gap a student PoC can show:** the Education Ministry's diploma recognition platform (cost about EUR 200,000) has been offline since March 2025 after a data exposure ✅. At KEK, 47 of 220 new hires allegedly applied with forged diplomas ✅ [Periskopi, 6 Jan 2025]. Demo the employer flow: HR uploads 200 candidate diplomas, each returns match / revoked / not found, salted hash only on chain. Position as the status layer under Europass and wallets, never a replacement.

### C2 Digital product passport
- **Market needs:** a per-product record, a data carrier, change history, proof that a declaration (test report, origin, emissions) is the one that was signed.
- **Already covered:** EU DPP Registry (IDs only) ✅; GS1 Digital Link ⚠️; vendors Circularise, Kezzler, Circulor, Siemens, SAP, Scantrust ⚠️; cheap entry tools for SMEs (vendor claim) ⚠️; Compellio sold a DPP product in 2023 ✅.
- **Gap a student PoC can show:** one steel or building-material batch; producer, lab and verifier each add a signed version; the importer sees "declared emissions: X, signed by lab Y, unchanged since". Do not compute emissions, do not say "ESPR-compliant". Weakness: the buyer (a Kosovo exporter) may not exist inside a 5-day PoC. Kosovo CBAM-covered exports were about EUR 37.6M in 2025, 72% iron and steel ⚠️.

### C3 Cybersecurity (tamper-evident evidence)
- **Market needs:** proof that logs, incident timelines and approvals were not rewritten; two parties sharing one record; AI agent action trails.
- **Already covered:** Sigstore/Rekor ⚠️; Estonia KSI ⚠️; qualified ledgers as a paid trust service ✅; SIEM "WORM" storage ⚠️. Do not build log sealing for developers or a SIEM.
- **Gap a student PoC can show:** buyer-specific insider cases with a legal clock and no good local answer (OraZero for CBK incident logs, Dosja e Dëmit, Mandati; all ✅ in RESEARCH-6-DEC.md). Demo: record, edit it in the database, verifier shows the old version and red. Add one rule that blocks a step. Say the first-entry limit out loud.

## 5. Markets

### Kosovo
- **Laws and dates:** Cyber Security Law 08/L-173 (2023) exists ⚠️; its Art. 6 asks operators of essential services to report incidents "no later than 24 hours" after awareness ✅ (secondary source); no 2026 Kosovo amendment or NIS2-equivalent draft found ❓ (the June 2026 draft seen earlier is Albania's, Law 25/2024, corrected 7 Dec). Cyber strategy Oct 2023, new one from early 2027 ✅. CBK cyber rule (4 h / 72 h / 30 d) since 1 Jun 2026 ✅. Law 08/L-022 on eID and trust services ⚠️. National eID, wallet and e-seal launched 3 Nov 2026, 330+ services ✅. Crypto Law 08/L-295 (Oct 2024); CBK list of 9 Jul 2026 shows 1 licensed operator ✅ (commercial source).
- **Players:** Ministry of Digitalisation and Public Administration (Feb 2026), CBK, GovCERT, foreign-owned banks (82.2%) ⚠️, Kutia, STIKK, GIZ.
- **Money:** LuxDev ICT Innovation Grant (EUR 1.16M; start-ups EUR 15-25k; priorities AI, cybersecurity, blockchain) looks closed (window to 23 Jul 2026, to confirm); Kosovo citizens and firms founded 2021-2025 only, so we may not qualify. Next round unknown. ⚠️
- **First paying customer:** C1 private training providers and universities (inf); C2 an EU-exporting manufacturer, steel or aluminium first (inf, no DPP demand documented); C3 domestic banks, MFIs and payment firms under the CBK 4-hour rule ✅.

### Luxembourg
- **Laws and dates:** NIS2 Act of 5 May 2026, in force 10 May 2026; ILR main authority, CSSF for finance; reports 24 h / 72 h / 1 month; managers personally liable ✅. Free state wallet promised by 24 Dec 2026 ⚠️. Blockchain laws I-IV (2019-2024) ⚠️. EBSILUX diploma pilot 2021-23 ⚠️. Blockchain Lab mothballed ✅.
- **Players:** Compellio, LuxTrust ⚠️, Luxembourg House of Cybersecurity (20 cyber start-ups, Jul 2026) ✅, LuxDev.
- **First paying customer:** C1 training providers (partner with Compellio, not fight it); C2 none found ❓; C3 CSSF and ILR-supervised firms filing 24 h / 72 h reports (inf).

### Germany
- **Laws and dates:** NIS2 law in force 6 Dec 2025; about 29,000-30,000 firms, estimated ✅. Wallet "d-you" planned 2 Jan 2027 (ID card first); Digital Identity Act not confirmed passed ❓. Acceptance by banks, energy, telecom from end Dec 2027 ✅. Battery law in force since 7 Oct 2025; Catena-X battery passport; Siemens and T-Systems already sell DPP products ⚠️.
- **Players:** BSI, SPRIND, Catena-X, GIZ (Kosovo programmes). No open GIZ call for trust products found ❓.
- **First paying customer:** C1 weakest (state wallet, big vendors); C2 Mittelstand battery-chain suppliers (inf); C3 NIS2 and CRA firms needing timestamped proof, heavy competition (inf).

### Albania and North Macedonia
- **Albania:** Law 51/2026 on eID, trust services and wallet in force 18 Jun 2026 ⚠️. **North Macedonia:** NIS2-style security law applicable from 1 Jan 2026 ⚠️.

## 6. Three bets for 2027-2030

1. **Credentials move into wallets; registries become the status and audit layer.** EUDI acceptance Dec 2027. Ride it: issuer and verifier tools for local issuers (universities, municipalities, banks). Kosovo is still choosing its stack. ✅
2. **Evidence packs become a product.** DPP batteries (Feb 2027), CBAM first declaration (Sep 2027), CRA and AI Act duties (Dec 2027) all end in proof for an auditor. Ride it: a small Kosovo team packages this cheaply for exporters and software firms selling into the EU. (❓ our judgement, no market study found)
3. **Chains disappear into finance; signatures get replaced (post-quantum).** Swift, Canton and tokenised deposits are live; EU high-risk migration by 2030. Ride it: Kosovo's SEPA and instant-payment build-out needs integration and testing talent. Design records with replaceable hash and signature fields from day one. ⚠️

## 7. Wording rules for our report

- Say our product "supports" NIS2, DORA, CRA. Never "required by". The legal text asks for integrity and records, not immutability.
- Keep "allegedly" on the KEK forged-diploma case (47 of 220 hires).
- Kosovo HAS a 2023 Cyber Security Law 08/L-173. Say "no NIS2-equivalent law confirmed", never "no cyber law".
- LuxDev ICT grant looks closed (window to 23 Jul 2026, unconfirmed); do not list it as open money.
- Crypto: "1 licensed operator as of 9 Jul 2026" (commercial source), not "only 1".
- Germany NIS2 firms: "about 29,000-30,000, estimated".
- Broadridge +28% is the daily average, not the monthly total.
- Say "built on the same properties as a qualified ledger", never "qualified", "ESPR-compliant" or "wallet-compatible".
- State the first-entry limit: the Registry proves a record was unchanged, not that it was true at the start.
- Germany's wallet law status may have moved since October; check before quoting.

## 8. Sources

- [The Block, Broadridge, 11 Aug 2026](https://theblock.co/news/business/2026-08-11-broadridge-8-trillion-july-411365) ✅
- [Swift press release, 9 Jul 2026](https://www.swift.com/news-events/migrated-news/press-releases/swifts-blockchain-ledger-ready-use-17-banks-set-pioneer-tokenised-cross-border-payments-trusted-global-infrastructure) ⚠️
- [RWA.xyz via Cointelegraph](https://cointelegraph.com/news/tokenized-rwa-market-cap-spiked-in-the-last-15-months) ⚠️
- [Stablecoin volumes, CoinGeek](https://coingeek.com/stablecoin-transaction-count-volume-up-despite-market-cap-decline/) ⚠️
- [Sigstore Rekor v2](https://blog.sigstore.dev/rekor-v2-ga/) ⚠️
- [e-Estonia KSI](https://e-estonia.com/solutions/cyber-security/ksi-blockchain/) ⚠️
- [Etherlink, blockchain.news](https://blockchain.news/news/etherlink-70m-transactions-tezos-l2-developer-expansion) ⚠️
- [TradeLens closure, Blockworks](https://www.blockworks.co/news/ibm-maersk-snuff-blockchain-tradelens-lack-interest) ⚠️
- [Euronews, EUDI deadline, 16 Sep 2026](https://www.euronews.com/2026/09/16/eu-digital-wallet-24-of-27-members-will-miss-the-deadline) ✅
- [EUR-Lex Reg. 2025/2531](https://eur-lex.europa.eu/eli/reg_impl/2025/2531/oj) ✅
- [Commission DPP page](https://single-market-economy.ec.europa.eu/single-market/digital-product-passport_en) ✅
- [Battery Reg. 2023/1542](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023R1542) ✅
- [Commission post-quantum page](https://digital-strategy.ec.europa.eu/en/policies/post-quantum-cryptography) ✅
- [CBAM guide, IISD](https://www.iisd.org/publications/guide/navigating-eu-carbon-border-adjustment-mechanism) ⚠️
- [CRA reporting, Skadden](https://www.skadden.com/insights/publications/2026/09/get-ready-reporting-faqs-and-checklist) ⚠️
- [AI Act code of practice, IPTC](https://iptc.org/news/eu-ai-transparency-code-of-practice-june-2026/) ⚠️
- [Europass digital credentials](https://europass.europa.eu/en/european-digital-credentials-learning) ✅
- [Prishtina Insight, diploma platform, 13 Nov 2025](https://prishtinainsight.com/kosovos-diploma-recognition-platform-offline-for-months-after-personal-data-breaches-mag/) ✅
- [Periskopi, KEK diplomas, 6 Jan 2025](https://periskopi.com/en/2025/1/150-directors-village-47-false-diplomas-accession-220-employees-kek) ✅
- [GAP Institute, ICT exports](https://www.institutigap.org/news/3433) ✅
- [GAP Institute, CBAM exposure, Jun 2026](https://www.institutigap.org/documents/83055_Green%20industrial%20policies.pdf) ⚠️
- [LuxDev, Kosovo cyber planning, 7 Aug 2026](https://www.luxdev.lu/en/news/kosovo-advances-planning-stronger-cybersecurity-resilience) ✅
- [LuxDev, ICT grant, 3 Jul 2026](https://luxdev.lu/en/news/luxembourg-and-kosovo-launch-ict-innovation-and-clean-energy-grant-schemes) ✅
- [Kosovo eID launch, IDTechWire, 4 Nov 2026](https://idtechwire.com/kosovo-launches-national-eid-platform-and-digital-wallet/) ✅
- [Coincub, Kosovo crypto](https://coincub.com/countries/kosovo/) ✅ (commercial)
- [ILR, Luxembourg NIS2](https://www.ilr.lu/en/sectors/niss/nis-2/) ✅
- [Wavestone, Luxembourg cyber start-ups, 20 Jul 2026](https://www.wavestone.com/en/insight/luxembourg-cybersecurity-startup-radar-2026/) ✅
- [Heise, German NIS2](https://heise.de/-11182664) ✅ · [usd.de, in force 6 Dec 2025](https://www.usd.de/en/nis2umsucg-officially-in-force/) ✅
- [Heuking, EUDI wallet Germany](https://www.heuking.de/en/news-events/newsletter-articles/detail/digitale-identitaet-mit-annahmepflicht-eudi-wallet-und-european-business-wallet-im-ueberblick.html) ✅
- [acatech battery passport test environment](https://en.acatech.de/allgemein/batterypass-ready-launches-test-environment-for-digital-battery-passport/) ⚠️
- [Albania Law 51/2026, Boga](https://bogalaw.com/library/04-2026.html) ⚠️ · [North Macedonia cyber law, BDK](https://bdkadvokati.com/comprehensive-cybersecurity-legislation-implemented-in-north-macedonia) ⚠️
