# EU regulatory hooks 2026-2028 for tamper-evident records (BlockJump OIC 2026, Kosovo team)

Research date: 7 Dec 2026. Scope: EU rules with obligations starting 2026-2028 that force someone to keep a record an outsider must later trust. Not re-proposed (already in ALL-IDEAS / TOP-5): NIS2/DORA/GDPR/CRA incident clocks (OraZero), EUDR timber (Trungu), CBAM, furniture DPP, battery passports, medicines, "AI or real?" content check (#43/Origjinali), Mandati (#32, AI agent mandates), ReleaseSeal (#11), construction-product passport (#42).

Method note: about 17 searches and fetches. Several secondary sources were fetched; primary EUR-Lex texts were not opened, so article numbers marked "(secondary)" should be checked on EUR-Lex before use in the pitch.

## Q1. Kosovo baseline: who exports what to the EU?

### Takeaway
Kosovo's goods exports to the EU are small: €281.6M in 2024. They are concentrated in plastics/rubber, fabricated metal, furniture and food. Textiles are tiny at €5.9M to the EU. Any C2 product-rule hook therefore reaches few firms, and hooks that apply to all products (green claims, forced labour) or to IT services (AI Act) reach more of the economy.

### Cited Findings
- 2024 total exports were €941.5M, of which manufacturing was €739.46M (78.5%). 2,644 of 6,767 manufacturing firms export. Exports to the EU were €281.6M, up about 16% on 2023. — [MINTI Manufacturing Industry Report 2024 (pub. Sept 2025)](https://minti.rks-gov.net/wp-content/uploads/2026/05/8AE085FB-2D18-43CA-8451-722AD2786DC0.pdf)
- Exports to the EU by group in 2024: rubber/plastic €63.9M; fabricated metal €42.8M; furniture €27.8M; food products €23.1M; base metals €16.3M; non-metallic mineral (bricks, etc.) €8.3M; textiles €5.9M. — [same MINTI report](https://minti.rks-gov.net/wp-content/uploads/2026/05/8AE085FB-2D18-43CA-8451-722AD2786DC0.pdf)
- Jan-Nov 2025 Customs data (quantities, units unclear) put beverages first: soft drinks, mineral water, beer. Next come synthetic textile fabrics, ceramic bricks, plastic packaging and red wine. Top EU destinations were Italy, Bulgaria, Germany and Sweden. Albania and North Macedonia take the most overall. — [Telegrafi](https://telegrafi.com/en/Where-and-what-did-Kosovo-export-the-most-during-2025)
- The STIKK IT Barometer 2023-2024 is based on 115 ICT companies. It says many serve clients abroad, but its summary page gives no export share or markets. — [STIKK](https://stikk.org/en/stikk-publishes-the-kosovo-it-barometer-2023-2024/)

### Inferences
- The best-reached Kosovo exporters are packaged food and drink (wine, honey, peppers, water), plastic packaging and products, and metal fabricators. All of them print claims on packs and sell through EU buyers who pass compliance duties down the supply chain.
- IT outsourcing is the sector most exposed to the AI Act, as developers and "providers" for EU clients.

### Gaps
- No 2025 export values by EU destination or by HS chapter were found, only quantities. The 2025 figures should come from ASK/Customs directly.
- No reliable count of Kosovo IT firms exporting to the EU, or their revenue. The full STIKK PDF was not parsed.
- No source was found on which of these EU acts Kosovo must transpose, or by when, under the SAA or the Growth Plan. Kosovo firms are bound anyway when their goods or services reach the EU market, through the EU importer or client.

## Q2. Hook-by-hook: obligation, deadline, record, Kosovo exposure, competitors, product idea

### Takeaway
Three hooks combine a hard legal date, a record that an outsider must verify, and real Kosovo exposure:
1. **EmpCo green-claims ban**, live since 27 Sept 2026.
2. **AI Act high-risk documentation and logs**, delayed to 2 Dec 2027 by the AI Omnibus.
3. **Forced Labour Regulation**, from 14 Dec 2027.

Pay Transparency, Machinery, Toy DPP and textile DPP are real but weaker for Kosovo or too far out.

### Cited Findings

**H1. Empowering Consumers for the Green Transition Directive (EmpCo, Dir. (EU) 2024/825)**
- It applies from **27 Sept 2026**, with no transition period. It also covers products and packaging made or distributed before that date. — [Mayer Brown, Oct 2026](https://www.mayerbrown.com/en/insights/publications/2026/10/the-eu-directive-on-empowering-consumers-for-the-green-transition-two-years-on-what-it-requires-and-where-the-member-states-stand)
- Generic claims such as "green", "eco" or "environmentally friendly" are blacklisted unless the trader can show "recognised excellent environmental performance": the EU Ecolabel, an EN ISO 14024 type I scheme, or top performance under EU law. — [Mayer Brown](https://www.mayerbrown.com/en/insights/publications/2026/10/the-eu-directive-on-empowering-consumers-for-the-green-transition-two-years-on-what-it-requires-and-where-the-member-states-stand)
- Sustainability labels that are not based on a certification scheme or set by a public authority are banned. — [Mayer Brown](https://www.mayerbrown.com/en/insights/publications/2026/10/the-eu-directive-on-empowering-consumers-for-the-green-transition-two-years-on-what-it-requires-and-where-the-member-states-stand)
- Future-performance claims (e.g. "climate neutral by 2030") need a public implementation plan that an independent third-party expert verifies regularly, with the findings available to consumers. — [Mayer Brown](https://www.mayerbrown.com/en/insights/publications/2026/10/the-eu-directive-on-empowering-consumers-for-the-green-transition-two-years-on-what-it-requires-and-where-the-member-states-stand)
- Transposition is uneven. Eight member states had notified no measures, including Spain, Poland and Sweden. — [Mayer Brown](https://www.mayerbrown.com/en/insights/publications/2026/10/the-eu-directive-on-empowering-consumers-for-the-green-transition-two-years-on-what-it-requires-and-where-the-member-states-stand). Luxembourg runs an EmpCo dossier page (useful for the Luxembourg jury). — [gouvernement.lu](https://gouvernement.lu/en/dossiers.gouv2024_mpc+en+dossiers+2025+empco.html)
- **Kosovo exposure:** every Kosovo product sold to EU consumers with a pack claim falls under it, e.g. "eco" water bottles, "recyclable" plastic packaging, "natural/sustainable" honey or wine. Relevant EU exports: food €23.1M, plastics €63.9M ([MINTI](https://minti.rks-gov.net/wp-content/uploads/2026/05/8AE085FB-2D18-43CA-8451-722AD2786DC0.pdf)).
- **Record an outsider must verify:** that the claim on *this* pack/SKU was backed by *this* certificate or verifier report, valid on the date it was sold, and that the verifier's periodic reviews actually happened.
- **Product idea, "Vula e Pretendimit" (Claim Receipt), C2:** every eco claim on a label is a QR linking to a Registry record. The certifier or verifier, not the brand, writes the evidence version. Brand edits create new versions. A withdrawn certificate or an overdue verification turns the claim red.
- **Demo moment:** the jury scans a Kosovo honey jar marked "eco-friendly packaging". It shows green, with the certifier's version 1. The certifier then suspends the certificate, a rescan shows red, and a backdated "re-upload" by the brand shows up as a new version after the suspension.
- **Competitors:** ecolabel registries (EU Ecolabel catalogue), certifiers' own portals, and greenwashing-compliance SaaS. None that ties a claim to a verifier-written, versioned record was found (not exhaustively checked).

**H2. EU AI Act (Reg. (EU) 2024/1689) as amended by the AI Digital Omnibus**
- The Omnibus is reported as **Regulation (EU) 2026/1744**, published in the OJ on 24 July 2026 and in force from 27 July 2026. — [Fontvera](https://fontvera.eu/intelligence/ai-act-omnibus-delay-failed); provisional deal in May 2026 — [Bird & Bird](https://www.twobirds.com/en/insights/2026/digital-omnibus-on-ai-provisional-agreement-reached-at-the-may-trilogue), [Simmons & Simmons](https://www.simmons-simmons.com/en/publications/cmoveo6ke00icuxskpgueb0od/ai-omnibus-update)
- New dates:
  - Annex III standalone high-risk obligations apply from **2 Dec 2027**.
  - Annex I (AI embedded in regulated products) applies from **2 Aug 2028**.
  - Art. 50 transparency was not postponed and has applied since **2 Aug 2026**.
  - Gen-AI systems already on the market have until **2 Dec 2026** for Art. 50(2) marking.
  - New Art. 5 bans (non-consensual intimate imagery, CSAM) apply from 2 Dec 2026.
  - Sources: [Fontvera](https://fontvera.eu/intelligence/ai-act-omnibus-delay-failed); [CSA research note](https://labs.cloudsecurityalliance.org/research/csa-research-note-eu-ai-act-omnibus-vii-deadline-delay-20260/); [Usercentrics](https://usercentrics.com/knowledge-hub/eu-ai-act-high-risk-delay-article-50-transparency-consent/)
  - Caution: the Fontvera page has internal inconsistencies (an old "provisional" text sits alongside the update). The regulation number and OJ date should be confirmed on EUR-Lex.
- Relevant duties, from the AI Act text (secondary; not re-fetched here):
  - Art. 11 and Annex IV: technical documentation.
  - Art. 12: automatic logging over the system's lifetime.
  - Art. 18: keep documentation for 10 years.
  - Art. 19: keep logs for at least 6 months (the six-month retention is noted by [Fontvera](https://fontvera.eu/intelligence/ai-act-omnibus-delay-failed)).
  - Art. 72: post-market monitoring.
  - Art. 73: serious-incident reporting.
  - Annex III covers employment (CV screening, worker evaluation), credit scoring and education, which are typical work for outsourced developers.
- **Kosovo exposure:** IT outsourcers building HR-tech, scoring or ed-tech AI for German, Swiss or Nordic clients. Their client is the "provider" or "deployer" and will demand evidence through the contract. Numbers are a gap (see Q1).
- **Record an outsider must verify:** which model version (weights hash, training-data snapshot hash, evaluation and bias-test results, approved instructions for use) was in production on date X. A notified body, market surveillance authority or plaintiff asks this after a contested decision ("which model rejected my CV on 3 March?").
- **Product idea, "ModelDosja", C3/C1:** an Annex IV dossier as Registry versions. Each release seals the model hash, data card, evaluation results and the human sign-off. The production service seals a daily root of its Art. 12 decision logs. Anyone can check that a logged decision came from a model version that had passed its tests.
- **Demo moment:** a rejected candidate's decision ID resolves to model v3.2, sealed 12 days earlier with its bias-test report. The vendor then "hot-swaps" an untested v3.3, and its decisions show "model not in dossier".
- **Differentiation from existing rows:** Mandati (#32) seals AI-agent mandates and actions. ModelDosja is tied to a hard Annex III date and to the 10-year documentation duty. **Competitors:** AI-governance SaaS (Credo AI, Holistic AI, OneTrust AI Governance; not verified in this research) keep records on the vendor's own side.

**H3. Forced Labour Regulation (Reg. (EU) 2024/3015)**
- It is fully applicable from **14 Dec 2027** (Art. 39). It covers products placed on the market, made available or exported from that date, wherever they were made. — [Morgan Lewis, Nov 2026](https://www.morganlewis.com/pubs/2026/11/new-european-regulation-on-forced-labour-what-companies-need-to-know)
- Authorities can request information in the preliminary phase (Art. 17), with **30 working days** to respond. In a formal investigation (Art. 18), requests carry 30-60 working days. The guidelines list as evidence: supplier lists, supply-chain descriptions, traceability, transaction and logistics records. — [Morgan Lewis](https://www.morganlewis.com/pubs/2026/11/new-european-regulation-on-forced-labour-what-companies-need-to-know)
- The outcome can be a ban, withdrawal or disposal of the product (Arts. 20, 25). Member states had to notify penalties by 14 Dec 2026. The risk-area database (Art. 8) was due 14 June 2026 and was still "under development". Guidelines were published in the OJ on 3 Sept 2026 (C/2026/4637). The Regulation adds no new due-diligence duty in itself. — [Morgan Lewis](https://www.morganlewis.com/pubs/2026/11/new-european-regulation-on-forced-labour-what-companies-need-to-know); [Commission page](https://single-market-economy.ec.europa.eu/single-market/goods/forced-labour-regulation_en)
- **Kosovo exposure:** metal fabricators (€42.8M to the EU), plastics (€63.9M) and textiles (€5.9M) are suppliers to EU firms. Their EU buyers will ask them for supplier and workforce evidence they can hand over within 30 working days.
- **Product idea, "Zinxhiri i Punës" (Labour Chain Pack), C2/C1:** each batch record links supplier attestations, labour-inspection or audit certificates (issued by the auditor into the Registry) and payroll-to-headcount summaries. The EU importer exports a "response bundle" to an Art. 17 request in one click, with every document's version history.
- **Demo moment:** an authority-style request arrives and the 30-working-day timer starts. The bundle is produced in seconds. One supplier audit is expired, and that link shows amber.
- **Competitors:** Sedex/SMETA, EcoVadis, amfori, Sourcemap, TrusTrace (from general knowledge; not re-verified). They are strong, so uniqueness is medium.

**H4. Pay Transparency Directive (Dir. (EU) 2023/970)**
- The transposition deadline was **7 June 2026**. Only 4 member states (Italy, Slovakia, Lithuania, Malta) had transposed on time. The Netherlands, Sweden, Czechia and Denmark target 1 Jan 2027. — [Morgan Lewis, June 2026](https://www.morganlewis.com/pubs/2026/06/eu-pay-transparency-directive-the-deadline-for-transposition-has-passed-what-now)
- First gap reports are due by **7 June 2027** for employers with 150+ staff, and by 7 June 2031 for those with 100-149. A joint pay assessment is required if an unexplained gap of 5% or more persists for 6 months. All employers must answer workers' requests for pay information. — [Morgan Lewis](https://www.morganlewis.com/pubs/2026/06/eu-pay-transparency-directive-the-deadline-for-transposition-has-passed-what-now). The Commission stated it does not intend to delay. — [JD Supra](https://www.jdsupra.com/legalnews/the-eu-commission-does-not-intend-to-9288573/)
- **Record an outsider must verify:** the objective, gender-neutral pay criteria and pay bands that applied when a salary was set. The burden-of-proof shift (Art. 18, from the Directive text, secondary) makes a dated, unaltered criteria record valuable in a dispute.
- **Product idea, "PagaProof":** sealed, versioned pay-structure and criteria records. A worker's information request returns a receipt tied to the version in force.
- **Kosovo relevance is low:** it only affects EU entities, or Kosovo subsidiaries of EU groups that report group-wide. It suits the Luxembourg jury better than the Kosovo buyer.

**H5. Machinery Regulation (Reg. (EU) 2023/1230)**
- It applies from **20 Jan 2027**. Commonly cited points: software with safety functions counts as a "safety component", digital instructions are allowed, and protection against corruption and tampering is an essential requirement. — search results from [EU-OSHA](https://osha.europa.eu/en/legislation/directive/regulation-20231230eu-machinery), [Baker McKenzie](https://www.bakermckenzie.com/en/insight/publications/resources/product-risk-radar-articles/machinery-regulation), [TÜV SÜD](https://www.tuvsud.com/en-us/knowledge-hub/articles/new-eu-machinery-regulation-what-you-need-to-know). Snippets only; article-level details were not fetched.
- **Product idea, "SafeFirmware":** the Declaration of Conformity is linked to the hash of the safety-relevant software version it covers. A field technician scans a machine and sees whether the installed firmware is the conformity-assessed version or a "substantial modification".
- **Kosovo exposure:** a few metal and machine builders (not quantified). It overlaps ReleaseSeal (#11). Medium-low.

**H6. Toy Safety Regulation (Reg. (EU) 2025/2509)**
- Published 12 Dec 2025. The old Directive 2009/48/EC is repealed on **1 Aug 2030**. A mandatory DPP (contents similar to the DoC, plus CE marking, customs code and complaint contact) is uploaded by the manufacturer to an EU registry. **Customs may release a toy only after checking that the data carrier and commodity code match the registry.** — [SGS](https://www.sgs.com/en-be/news/2025/12/safeguards-18725-eu-toy-safety-regulation-2025-2509-published)
- Kosovo relevance is near zero, and the date is too late. The useful part is the demo pattern: a customs officer scans and compares against the registry.

**H7. ESPR textiles DPP and unsold-goods destruction ban (Reg. (EU) 2024/1781)**
- The textiles delegated act is expected in 2027, with DPP duties in about 2028-2030. The ban on destroying unsold textiles applies to large enterprises from mid-2026. The EU DPP Registry has accepted organisation enrolment since 20 July 2026. — [EU Circular Economy Platform (republished PassportCraft summary)](https://circulareconomy.europa.eu/node/10371); [Commission DPP textile page](https://single-market-economy.ec.europa.eu/single-market/digital-product-passport/textile-apparel_en); [SGS on the JRC textile DPP content study, July 2026](https://www.sgs.com/en-id/news/2026/07/safeguards-09126-eu-espr-jrc-study-proposes-dpp-content-requirements-for-textile-apparel)
- Kosovo textiles to the EU are €5.9M, and the rules are not yet binding. This repeats the "rules years away" reason furniture was dropped. Low.

**H8. Others checked briefly (no new verification)**
- **Construction Products Regulation 2024/3110:** a DPP is coming through delegated acts. It overlaps #42 (construction-product passport). Kosovo bricks and mineral products to the EU are €8.3M. Dates were not verified.
- **Data Act:** the design obligation for connected products is reportedly from 12 Sept 2026. Not verified, and Kosovo relevance is unclear.
- **European Accessibility Act:** has applied since 28 June 2025. Its conformity record is a self-declaration and the ledger angle is weak. Not researched further.
- **PSD3/PSR, VoP, MiCA travel rule, F-gas, single-use plastics:** not researched within the budget.

### Inferences
- EmpCo is the strongest *new* hook. It is already in force (no "years away" objection) and touches the largest Kosovo export categories (food, drink, plastic packaging). The verifier writing the record is exactly what the Registry is for: the brand cannot edit the evidence. It also fits C2 without repeating the furniture or battery DPP ideas.
- ModelDosja fits C3, the IT outsourcing sector, and the Luxembourg/EU jury's current AI Act focus. The delay to Dec 2027 is a selling point: firms have one year to build dossiers. Stress that Annex IV and Art. 18 require the history to be kept for 10 years.
- Under the Forced Labour Regulation, EU buyers will push evidence requests down to Western Balkan suppliers by 2027. But the incumbents (Sedex, EcoVadis) make the C2 story harder to win.
- The same "verifier writes, brand cannot edit, outsider scans" engine could serve H1 and H3, and could reuse Ura's issuer/verifier model (#1).

### Gaps
- No EUR-Lex check of the AI Omnibus number (2026/1744) or the exact amended article text. The Fontvera page is internally inconsistent.
- The status of the separate **Green Claims Directive** (pre-approval of claims) was not confirmed. It was reported paused or withdrawn in mid-2025, but no current source was fetched.
- No check of whether the Machinery Regulation or CPR dates were moved by 2025-2026 omnibus packages.
- No primary source on Kosovo's SAA/acquis alignment timetable for these acts.
- No numbers on Kosovo firms making Annex III AI systems for EU clients.
- The competitor scan for EmpCo claim verification was not exhaustive.

## Q3. Ranking: top 3 hooks (legal force + Kosovo relevance + uniqueness)

### Takeaway
1. **EmpCo Claim Receipt (C2):** in force since 27 Sept 2026; reaches the €23M food and €64M plastics exports to the EU; no direct ledger rival found.
2. **AI Act ModelDosja (C3):** Annex III from 2 Dec 2027 plus a 10-year documentation duty; fits Kosovo IT outsourcing and the EU jury's focus.
3. **Forced Labour Chain Pack (C2/C1):** from 14 Dec 2027, with 30-working-day evidence requests; reaches metal, plastic and textile suppliers. It has strong incumbents.

### Cited Findings
| Rank | Hook | Legal force (date) | Kosovo relevance | Uniqueness |
|---|---|---|---|---|
| 1 | EmpCo (Dir. 2024/825) | Applies 27 Sept 2026 — [Mayer Brown](https://www.mayerbrown.com/en/insights/publications/2026/10/the-eu-directive-on-empowering-consumers-for-the-green-transition-two-years-on-what-it-requires-and-where-the-member-states-stand) | Food €23.1M, plastics €63.9M to the EU — [MINTI](https://minti.rks-gov.net/wp-content/uploads/2026/05/8AE085FB-2D18-43CA-8451-722AD2786DC0.pdf) | High (no ledger rival found) |
| 2 | AI Act + Omnibus | Annex III 2 Dec 2027; Art. 50 since 2 Aug 2026 — [Fontvera](https://fontvera.eu/intelligence/ai-act-omnibus-delay-failed), [CSA](https://labs.cloudsecurityalliance.org/research/csa-research-note-eu-ai-act-omnibus-vii-deadline-delay-20260/) | IT outsourcing (size not quantified) | Medium-high (governance SaaS exists, records stay vendor-held) |
| 3 | Forced Labour Reg. 2024/3015 | 14 Dec 2027; Art. 17 requests answered in 30 working days — [Morgan Lewis](https://www.morganlewis.com/pubs/2026/11/new-european-regulation-on-forced-labour-what-companies-need-to-know) | Metal €42.8M, plastics, textiles | Medium (Sedex, EcoVadis) |
| 4 | Pay Transparency 2023/970 | Reports from 7 June 2027 — [Morgan Lewis](https://www.morganlewis.com/pubs/2026/06/eu-pay-transparency-directive-the-deadline-for-transposition-has-passed-what-now) | Low | High |
| 5 | Machinery Reg. 2023/1230 | 20 Jan 2027 — [EU-OSHA](https://osha.europa.eu/en/legislation/directive/regulation-20231230eu-machinery) | Low-medium | Medium (overlaps #11) |
| 6 | Toy Safety Reg. 2025/2509 | DPP by 2030 — [SGS](https://www.sgs.com/en-be/news/2025/12/safeguards-18725-eu-toy-safety-regulation-2025-2509-published) | ~None | Low |

### Inferences
- If the team keeps OraZero (C3), the EmpCo Claim Receipt is the best second idea or C2 pivot: it opens a different challenge with a live law.
- ModelDosja could become an "AI Act rule pack" inside OraZero, since Art. 73 serious-incident reporting is another reporting clock. It also stands alone as the AI Act story the jury will expect.
- Possible buyers to name in the adoption plan: Kosovo certifiers and labs (EmpCo verifiers), the Kosovo Chamber of Commerce export desk, STIKK members (ModelDosja), and EU importers of Kosovo metal and plastics (Labour Chain Pack).

### Gaps
- No interviews or primary-buyer evidence. Willingness to pay is unverified for all three.
