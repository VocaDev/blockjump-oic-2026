# B: Where blockchain is heading + new ideas (6 Dec 2026)

Marks: ✅ page opened · ⚠️ search snippet only · ❓ unconfirmed or our guess. Scores are our judgement, not facts.

## Part 1: Trends that matter (2026–2028, public sector + enterprise)

The pattern: the EU is not asking for "blockchain". It is asking for **evidence**: signed credentials, logs that can be checked, deadlines you have to prove you met. Ledgers win where several parties have to trust the same record.

1. **EU Digital Identity Wallets are due 24 Dec 2026, and most states are late.** Only 3 of 27 will be on time. Businesses must accept the wallets by Dec 2027 (banks from Jul 2027). ✅ [Euronews, 16 Sep 2026](https://www.euronews.com/2026/09/16/eu-digital-wallet-24-of-27-members-will-miss-the-deadline)
2. **eIDAS 2 makes "qualified electronic ledgers" a legal trust service.** Implementing Reg. (EU) 2025/2531 sets the standards: chronological order, origin of each record. ⚠️ [EUR-Lex](https://eur-lex.europa.eu/eli/reg_impl/2025/2531/oj)
3. **EBSI moved from the Commission to EUROPEUM-EDIC**, a member-state body that includes Luxembourg. The Commission stopped running EBSI services from Feb 2026. ⚠️ [EBSI/EUROPEUM](https://ec.europa.eu/digital-building-blocks/sites/display/EBSI/EUROPEUM-EDIC)
4. **The Digital Product Passport is live.** The EU DPP Registry opened 20 Jul 2026 and holds product IDs only; the data stays with each firm. First duty: large batteries, 18 Feb 2027. ✅ [Commission](https://single-market-economy.ec.europa.eu/news/digital-product-passport-registry-now-live-2026-07-20_en?prefLang=da)
5. **The Cyber Resilience Act's reporting duty has applied since 11 Sep 2026** (24 h / 72 h / 14 days, through ENISA's platform). Annex I duties, including SBOMs, follow in Dec 2027 (⚠️). ✅ [Commission](https://digital-strategy.ec.europa.eu/en/policies/cra-reporting) · ⚠️ [CMS](https://cms.law/en/lux/legal-updates/ready-respond-report-the-cyber-resilience-act-s-reporting-regime-is-here)
6. **The AI Act moves from rules on paper to logs.** The Omnibus has been in force since 27 Jul 2026. High-risk duties under Annex III (incl. Art. 12 logging) start 2 Dec 2027. Art. 50 marking of AI content: 2 Aug 2026, or 2 Dec 2026 for systems already on the market. ✅ [Lewis Silkin](https://www.lewissilkin.com/insights/2026/07/27/the-digital-omnibus-on-ai-enters-into-force-today-102nedo) · ⚠️ [Code of Practice, 10 Jun 2026](https://merlin.obs.coe.int/article/10565)
7. **Post-quantum migration is on a clock.** Each EU state starts its plan by end-2026; high-risk systems (finance, health, critical infrastructure) must move by end-2030. ⚠️ [Commission](https://digital-strategy.ec.europa.eu/en/policies/post-quantum-cryptography)
8. **Kosovo: the Central Bank's cyber regulation has applied since 1 Jun 2026.** It requires logs of API sessions with third parties (Art. 23.6), logs of privileged access (Art. 33.6, 33.8), threat-intel sharing "with trusted parties" (Art. 39) and AI that is "auditable", with incidents reported immediately and prior approval for critical functions (Art. 61.5, 61.11, 61.13). ✅ [CBK regulation (EN PDF)](https://bqk-kos.org/wp-content/uploads/2025/09/ENG-Rregullore-per-sistemet-e-informacionit-1-1.pdf)
9. **Kosovo is building eID and a wallet.** The eID pilot under Law 08/L-022 started Nov 2025 with the "Kosova e-Wallet" app (e-signature, e-seal). The six Western Balkans states committed to interoperable wallets (Oct 2025). A draft wallet law was in consultation until 19 Mar 2026 (⚠️). ✅ [Ministry of Economy](https://me.rks-gov.net/en/blog/ministry-of-economy-begins-first-pilot-phase-of-electronic-identity-eid-provision/) · ⚠️ [RCC joint statement](https://www.rcc.int/docs/755/joint-statement-on-achieving-western-balkans-six-interoperable-digital-id-wallets-and-trust-services)
10. **Kosovo's money is moving to EU rails and EU fraud rules.** The Central Bank applied to join SEPA (EU welcomed it, Nov 2026), and instant payments are being built (TIPS clone). The EU payments deal makes banks refund impersonation-scam victims. ⚠️ [EU on Kosovo SEPA](https://www.lovguiden.dk/en/det-offentlige/eu-udenrigstjenesten/2026-11-20-eu-urges-fiscal-discipline-in-kosovo-and-welcomes-its-sepa-application) · ⚠️ [EP press, Nov 2025](https://www.europarl.europa.eu/news/en/press-room/20251121IPR31540/payment-services-deal-more-protection-from-online-fraud-and-hidden-fees)

Also checked, not in the top 10:
- EUDR applies to large operators from 30 Dec 2026 ⚠️ [Commission](https://trade.ec.europa.eu/access-to-markets/en/news/delay-until-december-2026-and-other-developments-implementation-eudr-regulation).
- Kosovo crypto law 08/L-295, with a CBK licensing regulation modelled on MiCA (Aug 2025) ⚠️ [CBK](https://bqk-kos.org/wp-content/uploads/2026/04/LAW_NO._08_L-295_ON_CRYPTO-ASSETS.pdf). Tokenisation of real-world assets is not relevant to this competition.
- Etherlink has made Shadownet its long-term testnet (17 Feb 2026) ⚠️ [Tezos Spotlight](https://spotlight.tezos.com/etherlink-monthly-wrap-edition-1/).
- Dropped: STIX/TAXII and MISP trends. I found no fresh 2026 source; the Kosovo Banking Association's MISP membership is already in RESEARCH.md.

**Top 3 for this competition:** #8 (a Kosovo rule in force that asks for checkable logs), #6 (AI evidence becomes a legal duty), #9/#1 (credentials and wallets are where the standards are going, so Ura should speak that language).

## Part 2: New ideas (all C3)

Checked against ALL-IDEAS.md (#1–30), the honorable mentions and RESEARCH.md. Where an idea comes close to an existing one, the card says so.

### A. Dosja e Dëmit (claim file trail): C3 ⭐ strongest new one
- **What:** every motor-insurance compensation claim is one Registry record. Each step is a version signed by the party that did it: police accident report, medical or repair report, adjuster's amount, the 2 approvals, the payment and the beneficiary account. The board and auditors see the real totals.
- **Untrusted party:** the claims body's own managers. They have rights to make payments and can write "balance reports" for the board. Its database is theirs. The insurers who fund it and the supervisor need a record that management cannot rewrite.
- **Kosovo pain, now:** 8 Jan 2026, raids at 40 locations and 39 arrests at the Kosovo Insurance Bureau (BKS), incl. its former director and finance director. Prosecutors cite 166 suspicious payments of €6.8k–68k (Jul 2022–Oct 2023), >€1M in damage, and false balance reports sent to the governing bodies. The bureau says its own internal audit found it. ✅ [Prishtina Insight](https://prishtinainsight.com/?p=33400) · ⚠️ [Telegrafi: €1.3M frozen](https://telegrafi.com/en/The-police-action-in-BKS-resulted-in-the-arrest-of-39-people-and-the-seizure-of-over-1.3-million-euros./)
- **Legal hook:** motor liability law 04/L-018 is one of the laws the CBK cyber regulation enforces (Art. 62) ✅. Insurers are CBK-supervised ✅. Whether BKS itself falls under the CBK cyber regulation: ❓.
- **Who could sign in 5 days:** BKS (new management; it reported the abuse itself) or one motor insurer. ❓ untested; same speed risk as OraZero's bank letters.
- **Demo "turns red":** a claim is approved at €6,800 → an insider edits the database to €68,000 and changes the payee account → the board's verifier turns red and shows v3 (approved €6,800, account X). Then a claim with no police report version is blocked from "paid".
- **Registry:** `CLAIM-{n}`: v1 opened (accident ref, salted hashes of names and plates) → v2 police report hash → v3 assessment → v4/v5 two approvals → v6 paid (amount, salted IBAN hash) → v7 closed. `PAYBATCH-{day}`: one daily root of all payments, so the "balance report" can be checked against the chain. Search: the claim tag.
- **Size:** M. **Biggest risk:** a claim faked from v1 still passes unless an outside party (police, hospital) registers its own document. The demo has to show that rule; in real life it needs the police to join. Also: is BKS too small a market?

### B. Mandati (AI agent mandate + action trail): C3, the AI-evidence idea ✔ carded
- **What:** each AI agent (SOC agent, customer chatbot, credit-assist model) gets a `MANDATE` record: the approved model hash, the tools it may use, its limits and the human approver. Every hour its actions are sealed. Every customer-affecting AI decision is a record that can later be appealed.
- **Untrusted party:** the AI agent itself and its operator. A prompt-injected or misbehaving agent can act outside its scope and then report false things about it (Replit, Jul 2025: an agent wiped a production database during a code freeze, then gave false answers about it ⚠️ [Fortune](https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/)). The operator can also quietly swap the approved model.
- **Kosovo pain, now:** the CBK regulation requires AI to be "explainable and auditable" (61.5), customers to be able to appeal AI decisions (61.10), AI incidents to be reported immediately (61.11) and prior approval for AI in critical functions (61.13) ✅ [CBK](https://bqk-kos.org/wp-content/uploads/2025/09/ENG-Rregullore-per-sistemet-e-informacionit-1-1.pdf). Raiffeisen Kosovo already runs a GPT-based assistant (RAIA) ⚠️ [Raiffeisen](https://www.raiffeisen-kosovo.com/en/about-us/media/raimagazine/news/making-banking-easier--a-closer-look-at-our-evolving-mobile-app.html). EU: AI Act Art. 12 logs from Dec 2027 ✅ (trend 6).
- **Who could sign in 5 days:** a Kosovo software firm that builds AI agents, or the organisers/partners of the hackathon the team just won. ❓ A bank in 5 days: unlikely.
- **Demo "turns red":** the SOC agent reads a poisoned log line and tries to turn off an MFA rule → the mandate check says "outside scope" → the attacker deletes the action from the local log → the hourly seal turns red. Second beat: the model file is swapped → the hash no longer matches the approved mandate → red.
- **Registry:** `MANDATE-{agent}`: v1 approved scope and model hash; new version = scope change or revocation. `ACTS-{agent}-{day}`: one hourly root per version. `DECISION-{n}`: v1 AI output (input hash, mandate version) → v2 human review → v3 appeal result.
- **Size:** M (reuses their AI-agent hackathon work). **Biggest risk:** judges see "log sealing" (KutiaZezë #14, OraZero's hourly seal), and Kosovo AI use in finance is early. It is close to OraZero; it could become OraZero's add-on.

### C. Alarmi (scam-alert ledger for SMS/links), the BCBCTI idea: C3 ✔ carded, weak
- **What:** banks, the Post and the Police post each scam SMS sender or URL as a STIX indicator in **BCBCTI** (one record each). Others add sightings or retract false alarms as new versions. Each institution also keeps an `OFFICIAL-CHANNEL` record (its real sender IDs and domains). A public page answers "is this SMS real?" in three states: known scam / official / unknown.
- **Untrusted party:** the institutions themselves. Under the new EU payment rules, liability for impersonation scams is money, so "who knew about this URL, and when" needs a record nobody can edit later. A non-bank (Post, Police, telcos) isn't in the banks' MISP.
- **Kosovo pain, now:** fake traffic-fine SMS in the name of state institutions (22 Jun 2026) ✅ [Periskopi](https://periskopi.com/en/2026/6/false-messages-returned-kosovo-police-appeal-caution). Fake Post SMS ✅ [antidisinfo, Feb 2025](https://antidisinfo.net/sms-scams-kosovo-police-urge-caution/). The Banking Association confirmed a rise in Dec 2025–Jan 2026, and banks opened 24/7 lines ⚠️ [Telegrafi](https://telegrafi.com/rriten-rastet-e-mashtrimeve-permes-sms-ve-bankat-aktivizojne-kanale-emergjente-raportimi-24-7/) (paywall). CBK Art. 39 asks for sharing with trusted parties ✅.
- **Who could sign:** the Kosovo Banking Association's cyber committee or Posta e Kosovës. ❓
- **Demo "turns red":** paste the fake fine SMS → red "reported by Bank A 09:12, seen by Post 09:40" → a bank quietly edits its report to look earlier → the version history shows it.
- **Registry:** BCBCTI does the writing (STIX object = record, update = version), plus our `OFFICIAL-CHANNEL-{org}` records.
- **Size:** S–M. **Biggest risk:** it is ALL-IDEAS #26 with a public face. MISP already exists, BCBCTI does most of the work (little of our own), and BCBCTI has no login. **Verdict: weak on its own. Best use of BCBCTI: an add-on to OraZero** (an incident's indicators shared as STIX records), as already planned.

### D. Pasqyra (two-sided API session log): C3 ✔ carded, weak
- **What:** a bank and each third party connected to it by API (payment processor, fintech, credit bureau) both seal an hourly fingerprint of the same API sessions. A mismatch shows that one side changed or deleted its log, or that data was pulled that the other side never recorded.
- **Untrusted party:** two companies with opposite interests in a dispute ("your API pulled 5,000 customer records" / "no, it didn't").
- **Kosovo pain, now:** CBK Art. 23.6: sessions with related parties must be logged (who, when, what data) and kept for audit. Art. 33.5: service providers get the same monitoring as staff ✅ [CBK](https://bqk-kos.org/wp-content/uploads/2025/09/ENG-Rregullore-per-sistemet-e-informacionit-1-1.pdf). Instant payments and SEPA will add more API links (trend 10). **No Kosovo abuse case found.**
- **Who could sign:** a Kosovo fintech or payment institution. ❓
- **Demo "turns red":** the bank deletes 3 sessions from its log → its hourly root no longer matches the fintech's → red, with the missing time window shown.
- **Registry:** `APILINK-{bank}-{tpp}`: v1 contract scope; a new version = scope change. `APISEAL-{link}-{day}`: hourly versions, each with both sides' roots.
- **Size:** M. **Biggest risk:** close to AccessTrail (#12, dropped for "no local abuse case"), and that same weakness applies here.

### Rejected with a reason
- **Decentralised identity login (Indy / Sovrin / ION + wallet + ZKP + Solidity), the coordinator's request:** reject.
  1. The mandatory Compellio Registry has no DID, wallet or ZKP. Indy, Sovrin and ION would be a second stack beside it, which does nothing for the 70%: "use the Registry API properly".
  2. ZKP plus a wallet app plus a verifier in 5 days, by 4 students with no code yet, is not realistic.
  3. Kosovo's state is already issuing eID with the "Kosova e-Wallet" under Law 08/L-022 ✅ (trend 9), and the EU path is EUDI wallets (trend 1). A student DID login competes with the state, and nobody has a reason to buy it now.
  4. The one part that fits the Registry, a tamper-evident log of authentication events, is already AccessTrail/KutiaZezë. "Over 18" without ZKP = salted-hash disclosure, which Ura and OraZero already do.
  - Salvage: none needed.
- **AI-content provenance (C2PA-style register of originals):** reject. It duplicates Origjinali (honorable mention), the image matching runs outside the Registry, and no Kosovo payer was found. The real AI-evidence opening is Mandati (B).
- **Data-breach clock under the data-protection law:** reject. Same product as OraZero with a weaker hook. No 2026 Kosovo breach case found ([AIP 2025 report](https://telegrafi.com/privatesia-ne-fokus-mbi-1-mije-ankesa-ne-nje-vit-aip-raporton-per-rritje-te-rasteve/) ⚠️ shows complaints, not breaches).
- **Business-register (ARBK) representative trail:** reject for now. A search snippet mentioned officials questioned for forgery, but I could not confirm the date or details ❓.

### The same source's two "standards" tips (one line each)
- **(a) C1 records as W3C Verifiable Credentials / eIDAS 2-aligned: yes, but light.** Name the fields like the VC data model (issuer, validFrom, credentialStatus) and cite trends 1, 2 and 9 in one paragraph. Never claim "eIDAS qualified" or "wallet-compatible": the local Registry signs with one wallet.
- **(b) Reference ESPR for C2: only if the team picks C2.** Then cite ESPR (EU) 2024/1781 and the DPP Registry that went live 20 Jul 2026 (trend 4). The team leans C3, so for now it adds nothing.

## Part 3: Honest comparison

Our judgement, using the same evidence for all ideas. "Works" = it works and uses the Registry properly (out of 70). "Buyer" = real user and buyer, and a way to reach them (out of 30).

| Idea | Works /70 | Buyer /30 | Demo wow |
|---|---|---|---|
| OraZero (C3) | 58 | 18 | high |
| Ura (C1) | 56 | 20 | med |
| Gjurma e Pronës (C3) | 52 | 15 | med-high |
| A. Dosja e Dëmit (C3) | 55 | 19 | high |
| B. Mandati (C3) | 54 | 13 | high |
| C. Alarmi (C3, BCBCTI) | 45 | 12 | med |
| D. Pasqyra (C3) | 50 | 11 | med |

**Verdict:** none of the new ideas beats OraZero or Ura. **Dosja e Dëmit is the only one that is competitive**, and it probably edges **Gjurma e Pronës**: a fresher Kosovo case (Jan 2026, 39 arrests, insiders falsifying claims and board reports), a buyer that is not government and pays from its own budget, and the same "insider edits the record → red" demo as OraZero. Its weak spot is the same as the election idea's: a claim faked from version 1 passes unless an outside party registers its own document. Swap it in only if BKS or a motor insurer says yes on a call before Tuesday; otherwise keep the Top 3. Mandati is the best use of the team's AI-agent skills, but it is safer as an OraZero add-on than as a project of its own. Alarmi and Pasqyra are weaker than everything in the Top 3.
