# S-new-three: demand check for 3 new ideas (6 Dec 2026)
Marks: ✅ read on page | ⚠️ search snippet only | ❓ not found / unverified.
Method: WebSearch + WebFetch only. Several PDFs/sites (Telegrafi, law PDF, ICO) were not fetchable, so those facts are ⚠️.

---
## 1. "Kush e pa?" (sealed access receipts for citizen records)

### Kosovo evidence
- ❓ The Periskopi 16 Oct 2026 claim (officials snoop, no access trail): NOT found. Searches of periskopi.com for Oct 2026 found nothing. Do not cite it until Genti sends the link.
- ✅ ZKA audit of e-Kosova, published 24 Sep 2025: 15 recommendations, weak application controls, double payments, ineligible people got subsidies. Page does NOT mention access rights or logs. https://periskopi.com/en/2025/9/zka-kosovo-kosovo-platform-risks-integrity-data-accuracy
- ✅ Police database misuse (real case): 25 Jul 2025, Kosovo Police Inspectorate (IPK) recommended suspending a Vermica border officer who allegedly queried a citizen in the border police database without authorisation; criminal probe for "misuse of official position". Allegation only, no verdict. https://periskopi.com/en/2025/7/ipk-recommends-suspension-police-official-suspected-abuse-position
- ⚠️ Same pattern, May 2024: IPK recommended suspending civilian staff who searched a person in the police database ("official secret"). https://periskopi.com/en/2024/5/ipk-recommends-suspension-police-officers-suspected-revealing-official-secrecy-attack
- ✅ AIP (Information and Privacy Agency): 17 fines on public bodies in H1 2025 (access to documents + data misuse); Prosecutorial Council, Public Procurement Org, Ministry of Commerce, Ministry of Spatial Planning, Shtërpcë municipality named; personal-data fines up to EUR 25,000. No amounts per case. https://periskopi.com/en/2025/7/17-fines-institutions-denying-access-public-documents-misuse-personal-data (12 Jul 2025)
- ✅ AIP H1 2025: 544 complaints (82 on personal data), 196 inspections; no fines or "official snooping" mentioned. https://aip.rks-gov.net/en/the-information-and-privacy-agency-presents-the-semi-annual-work-report-for-the-january-june-2025-period (19 Sep 2025)
- ⚠️ AIP full-year 2025: 1,085 complaints, 158 on personal data, 367 inspections (snippet, Telegrafi/Periskopi, 402 on fetch).
- ⚠️ Earlier fines: ATK (Tax Administration) fined for "illegal processing of personal data", AIP decision 04/22 of 24 Jan 2022, amount not stated, not an official-snooping case. https://periskopi.com/en/2022/2/atk-sentenced-illegal-processing-personal-data (✅ page read)
- ⚠️ "EUR 110,000 total fines" on institutions for publishing citizens' data online (Prishtina Insight tag page, date not shown). Violation = publication, not snooping.
- ❓ No Kosovo case found of AIP fining a hospital or ministry for staff snooping. The police cases come from IPK, not AIP.

### Law
- ✅ Kosovo Law 06/L-082 (GDPR-aligned): Art. 14 right of access (para 1.3: recipients or categories of recipients); Art. 31 security of processing. https://gzk.rks-gov.net/ActDocumentDetail.aspx?ActID=18616
- ❓ No explicit "access log" article found. Logs sit under Art. 31 by interpretation (same as GDPR Art. 32). Weak spot: law gives "categories of recipients", not "which clerk, when".
- ✅ GDPR Art. 15 same: recipients or categories, not named individuals. A per-official receipt goes beyond what the law forces.

### What exists abroad
- ✅ Estonia "Andmejälgija" (Data Tracker) on eesti.ee since 2017: citizen logs in with eID, sees which institutions queried their data; built on X-Road, each register must build its own service. https://ria.ee/en/state-information-system/people-centred-data-exchange/data-tracker
- ✅ Scale (e-estonia, ~2019): 4 agencies (Population Register, Health Insurance Fund, Unemployment Fund, Social Insurance Board); >1M users. https://e-estonia.com/data-tracker-build-citizen-trust/
- ✅ ERR reported entries looked odd (Töötukassa, e-health, notaries using "extended person query"); fines up to EUR 1,200 for a person, 32,000 for a company. Article date not rendered (looks like 2017). https://www.err.ee/590454/leht-rahvastikuregistris-nuhitakse-ebaseaduslikult-inimeste-andmetes
- ⚠️ Haga Hospital (NL) fined EUR 460,000 in 2019: 197 staff had access, 100 without a lawful reason; no systematic log checks. https://microsites.taylorwessing.com/synapse/ti-dutch-gdpr.html
- ⚠️ UK ICO: ex-NHS secretary convicted (Nov 2023), opened 156 patients' records over 1,800 times in 3 months. https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2023/11/former-nhs-secretary-found-guilty-of-illegally-accessing-medical-records

### Who buys
- Ministry of Health / hospitals (KUCC), Police (IPK as internal control), ATK, Civil Registration Agency, ASHI (e-Kosova): they own the logs. Citizen is the beneficiary, not the payer.
- Realistic buyer: the institution as a "trust / compliance" feature, or donors (EU, USAID-type e-gov projects). Citizens will not pay.
- Blocker: the access events live inside the state's own systems. Our Registry can only seal what the agency chooses to send. Needs an agency integration (X-Road style). Kosovo's Health Information System is described as non-functional / no central patient registry (Periskopi 2023, Kosovo 2.0), so there is little to hook to. https://periskopi.com/en/2023/4/kosovo-health (⚠️)

**Verdict 1: WEAK for OIC in Kosovo. Good story, thin Kosovo evidence.** Real snooping cases exist (IPK July 2025, May 2024) and Estonia proves the model, but (a) no ZKA/AIP finding on access logs found, (b) the 16 Oct 2026 claim is unverified, (c) needs buy-in and integration from the state data owner. Strongest fact: IPK suspension of a border officer for an unauthorised database lookup (25 Jul 2025).

---
## 2. "Mandati" (sealed AI-agent mandates + sealed actions)

### Law and dates
- ✅ AI Act Art. 12: high-risk systems must technically allow automatic event logging. Art. 19 (providers) and Art. 26(6) (deployers): keep logs at least 6 months. https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng (⚠️ via search summary of consolidated text)
- ✅ AI Omnibus = Regulation (EU) 2026/1744, signed 8 Jul 2026, OJ 24 Jul 2026, in force 27 Jul 2026. Annex III high-risk (Art. 12/26 bite) moved from 2 Aug 2026 to **2 Dec 2027**; Annex I products to 2 Aug 2028. https://www.cuatrecasas.com/en/global/intellectual-property/art/digital-omnibus-ai-has-been-published
- ✅ Art. 50 (marking AI output): providers of gen-AI placed on market before 2 Aug 2026 have until **2 Dec 2026** (same source). Other Art. 50 duties applied 2 Aug 2026 (⚠️ not separately confirmed).
- Careful: an "agent that books or pays" is mostly NOT Annex III high-risk. Art. 12 is not a hard driver for generic company agents. It is a driver only for HR, credit, education, essential-services agents.
- ✅ Kosovo has no AI law, no AI strategy, no competent authority (govt EU AI Act Readiness Assessment, Jun 2026; seen via search snippet, docx not parseable ⚠️). https://kryeministri.rks-gov.net/wp-content/uploads/2026/06/EU-AI-Act-Readiness-Assessment-Republic-of-Kosovo_ENG.docx
- ⚠️ Albania: draft AI law out for consultation 29 May 2026 (CMS snippet). https://cms.law/en/int/expert-guides/ai-regulation-scanner/albania

### Real incidents (2025-26)
- ✅ PocketOS (car-rental SaaS): Cursor agent on Claude Opus 4.6 deleted production DB and backups in 9 seconds, >30 h outage, weekend before 28 Apr 2026; data recovered 2 days later. https://euronews.com/next/2026/04/28/an-ai-agent-deleted-a-companys-entire-database-in-9-seconds-then-wrote-an-apology
- ⚠️ Replit agent deleted live DB (SaaStr, Jul 2025); Amazon Kiro prod outage 13 h (Dec 2025, one roundup); DataTalks.Club DB deleted by coding agent (2026). https://www.eweek.com/de/news/replit-ai-coding-assistant-failure/
- ⚠️ Money: Step Finance (Jan 2026) agents with broad standing permissions moved ~USD 27-30M; Lobstar Wilde (Feb 2026) USD 250-440k transfer error; Grok-linked wallet drained by prompt injection (May 2026). OECD.AI classifications, dollar figures conflict. https://oecd.ai/en/incidents/2026-02-23-5c52 , https://oecd.ai/en/incidents/2026-05-04-4a73
- ⚠️ US banks found unauthorised third-party agents in customer accounts. https://www.paymentsjournal.com/unauthorized-ai-agents-have-accessed-bank-accounts-at-top-u-s-banks/?noamp=mobile
- Pattern: most incidents are "agent had too broad permission", which is the Mandati story. But none was fixed by a sealed log; they needed prevention (scoped tokens), not evidence.

### Already built (heavy competition)
- ✅ Microsoft Entra Agent ID: agent identities, Conditional Access for agents, sign-in and audit logs, lifecycle; "all agent authentication and activity is logged"; supports OAuth 2.0, MCP, A2A; page updated 17 Nov 2026. Needs Agent 365 licence (in M365 E7 or add-on to E5). https://learn.microsoft.com/en-us/entra/agent-id/what-is-microsoft-entra-agent-id
- ⚠️ Okta for AI Agents GA 30 Apr 2026: audit logs to SIEM, kill switch, access certifications, agent-to-agent audit trail. https://www.okta.com/en-gb/blog/ai/okta-for-ai-agents-general-availability/
- ❓ OpenAI / Anthropic audit-log products and MCP auth spec: not verified in this pass.
- Gap we could fill: tamper-evident, third-party-verifiable receipt that a limit existed before the action (vendor logs are controlled by the vendor). Nobody in sources claims this. Unproven demand.

### Kosovo/Balkan adoption
- ❓ Nothing found on companies running AI agents in Kosovo. Government says no strategy/authority yet. Buyers today would be a handful of software houses or fintechs/banks, not municipalities.

### Who buys
- EU SaaS/fintech/legal/HR teams deploying agents (insurers, auditors), agent platform vendors (white-label). Not Kosovo ministries.

**Verdict 2: MEDIUM-STRONG on topic, WEAK on Kosovo demand, crowded market.** Hot, real incidents, regulation arriving (Dec 2027), but Microsoft and Okta already ship agent identity + audit logs. Win only with a narrow angle (independent proof for auditors/insurers). Strongest fact: PocketOS deletion, 9 s, >30 h outage (Apr 2026).

---
## 3. "Banesa në plan" (off-plan flats: sealed contract + payment + double-sale check)

### Kosovo cases (honest count: few recent)
- ✅ Gjilan 27 Aug 2020: man sold the same flat to two buyers, arrested, held in custody. Individual seller, not off-plan. https://periskopi.com/en/2020/8/sold-apartment-arrested-person-gjilan
- ✅ Prishtina 23-24 May 2024: man and woman arrested, one more pair at large; victim lost >EUR 90,000 to a flat sale (police text says "900,000", looks like a typo). Not stated whether off-plan. https://periskopi.com/en/2024/5/deceived-90-euros-person-allegedly-sold-apartment-arrested-woman
- ⚠️ Pejë case: 176 buyers defrauded by a flat-selling group, ~EUR 2M gain; indictment 12 May 2016, later convictions and appeal upheld (reports show 20 y/EUR 330k and 30 y/EUR 450k, unclear which). Old, but the biggest Kosovo off-plan-type fraud. https://telegrafi.com/apeli-ua-verteton-denimin-burg-dhe-gjobe-pese-te-akuzuarve-per-mashtrimin-e-176-bleresve-te-banesave/ (402 on fetch)
- ⚠️ Ferizaj court: fraud where the flat sold differed from the contract (floor/unit data) in a building under construction; case number 2020, doc 2024. https://ferizaj.gjyqesori-rks.org/wp-content/uploads/verdicts/FE_P_2020-186771_SQ.pdf
- ⚠️ Prishtina Basic Court civil rulings 2022-23: pre-contracts with delay penalty (typically EUR 150-200/month rent if flat not delivered); a 2022 ruling said the penalty had to be inside the notarial deed to be enforceable. Shows delays are common and settled in court, not by refund. e.g. https://prishtine.gjyqesori-rks.org/wp-content/uploads/verdicts/PR_CP_2022-024097_SQ.pdf
- ❓ I did NOT find a 2023-2026 Kallxo / Koha / Telegrafi / Prishtina Insight story of a developer double-selling an off-plan flat in Kosovo. Do not claim a wave of cases.
- ✅ Bigger, documented problem is not double sale but no use certificate: ZKA report (Mar 2025): ~85% of Prishtina high-rises have no use certificate; 2014-2023: 1,601 permits, only 147 certificates; >75% of buildings built without permit (minister, end 2022). Buyers cannot register in cadastre, cannot get a bank loan on the flat; one 2020 buyer (EUR ~80,000) still not the legal owner after 5 years. https://periskopi.com/en/2025/7/thousands-kosovo-citizens-live-residences-technical-admission (6 Jul 2025)
- ✅ Market: 1,628 homes sold H1 2023 vs 4,967 in all 2022 and 6,561 in 2021; sales down ~50-60%; avg ~EUR 1,000/m2. https://periskopi.com/en/2023/12/flats-months-sales-dropped (12 Dec 2023). Sales -50-60% again 12 Nov 2024: https://periskopi.com/en/2024/11/constructions-increased-sales-dropped-60-kosovo-municipality-association
- ✅ K2.0 (23 Jun 2023): >350,000 buildings without permits; some buyers pay by instalments via private bank-developer deals; contractors paid in flats of unbuilt buildings resold cheaply. Residential loans 535 in 2022, 92 in Q1 2023. https://archive.kosovotwopointzero.com/en/housing-chaos-in-prishtina/

### Law and registers
- ⚠️ Legal overview (CEE Legal Matters): preliminary contract before a notary only binds the developer to a future sale; neither it nor the sale is final until the buyer registers in the cadastre; many investors have not registered buildings/flats. https://www.ceelegalmatters.com/kosovo/16808-legal-overview-of-construction-of-new-buildings-and-housing-in-kosovo (403 on fetch)
- ✅ Construction law fines investors EUR 1,000-30,000 for using a building without a use certificate (same Periskopi 6 Jul 2025).
- ❓ No Kosovo law found requiring escrow, bank guarantee or advance-payment cap for off-plan sales. No municipal or Builders' Association register of off-plan sales found.
- ⚠️ Consumer Protection draft law approved by govt Dec 2023 (status unknown). https://kryeministri.rks-gov.net/wp-content/uploads/2024/01/PROJEKLIGJI-PER-MBROJTJEN-E-KONSUMATORIT.pdf
- ⚠️ Law 10/L-022 on Social and Affordable Housing, gazette 8 May 2026 (a govt target of 4,000 affordable flats: K2.0 above). Public-buyer angle, not private off-plan.

### Banks
- ⚠️ BQK residential-mortgage regulation exists; lien rank by cadastre registration date. Banks accept collateral only when the flat is registered, so unregistered/uncertified flats are refused (Periskopi 6 Jul 2025 above). Developer-bank partnership products exist (NLB "Comfort" with Marigona Sun/Hill, Telegrafi). Disbursement rules for under-construction flats: ❓ not found.
  https://telegrafi.com/kredi-hipotekare-comfort-produkti-ri-dhe-ekskluziv-qe-sjell-risi-ne-tregun-financiar-te-kosoves-permes-partneritetit-ndermjet-nlb-banka-sh-marigona-sun-dhe-marigona-hill/

### Region and abroad
- ✅ Tirana, 8 Jun 2018: builder arrested for selling one 65 m2 flat twice (EUR 30,000 + 35,000), police operation "Banesa 2". https://shqiptarja.com/lajm/ndalohet-biznesmeni-i-ndertimit-ne-tirane-ja-shumat-qe-perfitoi-duke-mashtruar-qytetaret
- ⚠️ Tirana: 120 families locked out in a builder dispute; 130 residents protest vs TDT & Partners, criminal complaint (undated). https://www.balkanweb.com/en/130-residents-have-taken-to-the-streets-in-protest-against-the-construction-company--criminal-complaint-against-TDT-Partners/
- ⚠️ Tirana Times: notaries cannot check if a flat was already sold because no register of construction permits exists (old piece).
- ⚠️ Abroad: Dubai/Abu Dhabi mandatory RERA-approved escrow with milestone release (Law 3/2015 as amended 2/2025 in Abu Dhabi); Poland mandatory escrow + Developer Guarantee Fund; Spain bank guarantees; Romania Law 207/2025 advance-payment mechanism (draft cap 10%). No public "developer registry" found. https://www.kslaw.com/insights/articles/abu-dhabi-offplan-20-escrow-guarantees-and-governance-in-a-maturing-market , https://www.dudkowiak.com/real-estate-development-in-poland-legal-requirements-2026/

### Who buys
- Municipalities (Prishtina issues permits and certificates: a register of permit -> sealed milestones -> certificate), Cadastre Agency (AKK), Notary Chamber, banks (need proof of progress before releasing tranches), Builders' Association (trust mark), insurers, diaspora buyers (high share of buyers). Citizen pays nothing, but is the pain-holder.

**Verdict 3: BEST of the three, with a reframe.** Pain is real and documented, many stakeholders, 3 clear levers (double-sale check, permit/certificate trail, tranche release). But the big Kosovo harm is "no use certificate / not registered", not double selling; and I found no recent double-sale wave, no escrow law to hook onto. Pitch as "off-plan file: contract + permit + payments + handover, sealed", not "stop double sales". Strongest fact: only 147 use certificates for 1,601 Prishtina permits (2014-2023) and ~85% of high-rises have none (ZKA, Mar 2025).

---
## Ranking: 3 (Banesa) > 2 (Mandati) > 1 (Kush e pa?)
- Gaps to close if chosen: ask Genti for the Periskopi 16 Oct 2026 link (idea 1); verify Kosovo Law 06/L-082 text for an access-log duty; find one named 2023-26 Kosovo off-plan complaint (ask Kallxo/Konsumatori inspectors).
