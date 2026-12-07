# K: Incident-deadline and ledger-evidence tools vs OraZero (researched 6 Dec 2026)

Marks: ✅ read on page / ⚠️ search snippet only / ❓ not found. All "accessed 6 Dec 2026" unless a page date is given. No personal names, nothing about [excluded topic]/pricing/invoices used in searches.

## 0. The Kosovo rule itself (primary source, confirms the 4h/72h/30d premise)
- ✅ Art. 31(10): FI must report to CBK "no later than 4 hours after its discovery"; interim in 72 h; final in 30 days. Applies to banks, MFIs, non-bank FIs. Board approved 29 Aug 2025, in force 15 Sep 2025, compliance from 1 Jun 2026. [CBK Regulation on Information Systems and Cyber Risk Management (EN)](https://bqk-kos.org/wp-content/uploads/2025/09/ENG-Rregullore-per-sistemet-e-informacionit-1-1.pdf) (read via local PDF text).
- ✅ Annex 1 notes: report goes by **email** to dmsi@bqk-kos.org (Information Systems Supervision Division), preceded by a phone call, **signed by the CISO**. Fields "time of incident / time of discovery" and "date and time of reporting" are self-declared. Same PDF.
- ✅ Art. 31(4) and 32(1): bank must keep an incident log and "detailed records" of actions. No rule says the log must be tamper-proof. Same PDF.
- ✅ Separate rule for payment service providers (not banks): 24 h to classify, 3 working days interim, 20 working days final. [CBK B17, 29 Jun 2026](https://bqk-kos.org/wp-content/uploads/2026/07/B17.-RREG-PER-NJOFTIM-NCIDENTE-OPERACIONALE-SIGURISE-29-06.pdf)

## 1. Incident / breach deadline tools
| Tool | Deadline clock? | Tamper-evident? | Price | Named customers |
|---|---|---|---|---|
| RadarFirst (Radar) | Reportability + timelines per law ✅; DORA/NIS2 not mentioned ✅ | "Audit-ready system of record" only; no immutability claim ✅ | Not public (demo) ✅ | Aetna, BNY, Raymond James, USAA, Zurich Insurance (logos) ✅ |
| OneTrust Incident & Breach | "Trackable reporting deadlines", reminders, region law engine ✅ (2018 release) | "Audit trails", not claimed immutable ✅ | Not public ❓ | None named; "1,700 customers" ✅ |
| ServiceNow DRIR (DORA) | Generates initial/interim/final reports; page gives **no timers/SLA** and no regulator submission ✅ | Not stated ✅ | Not public ❓ | None on page ✅ |
| incident.io | Config workflows for DORA 4h; no built-in timer ✅ | "Immutable timeline", export CSV/JSON; enforcement not explained ✅ | Free; Team $15-19, Pro $25 per user/mo; Enterprise custom ✅ | Vanta, Fin, Bud Financial ✅ |
| BreachRx | "Deadline ledger", obligation map ⚠️ | Not stated ❓ | "from $167/mo" (aggregator, unreliable) ⚠️ | None found ❓ |
| Archer, MetricStream, Jira SM, PagerDuty | Archer DORA page is generic, no clock detail ⚠️; MetricStream and PagerDuty: nothing found ❓ | ❓ | ❓ | ❓ |

Links: [RadarFirst](https://www.radarfirst.com/) · [OneTrust 28 Nov 2018](https://www.onetrust.com/news/onetrust-enhances-incident-breach-response) · [ServiceNow DRIR notes, updated Sep 2026](https://www.servicenow.com/docs/r/store-release-notes/store-grc-rn-digital-resilience-incident-reporting.html) · [incident.io DORA post, 22 Jul 2026](https://incident.io/blog/dora-compliance-incident-management) · [incident.io pricing](https://incident.io/pricing) · [BreachRx, Jul 2026](https://www.nasdaq.com/press-release/breachrx-research-modern-cyberattacks-create-hundreds-simultaneous-reporting) · [Archer DORA](https://www.archerirm.com/post/the-digital-operational-resilience-act) · [Jira DORA thread (title only)](https://community.atlassian.com/forums/discussion/3286562/dora-incident-reporting-in-jira-how-to-track-the-4h-24h-72h-and-1-month-deadlines)

- ✅ incident.io itself says it does not set DORA retention and archiving may be needed. Immutability is a claim, not a proof a third party can check.
- ⚠️ Clock logic is easy to get wrong: ServiceNow docs showed 24 h initial (vs DORA 4 h) in search snippet. [ServiceNow DRIR doc](https://www.servicenow.com/docs/r/Fh_8fL03pu2DUFUbNbQAvw/pQ0TB6KZtBy9Vm3Jr31CiA) (page 404 on fetch now, snippet only).
- ⚠️ DORA anchors: initial 4h from classification, 24h from awareness; interim 72h from previous submission; final one month. [ESAs JC 2024-33](https://eba.europa.eu/sites/default/files/2024-07/6d341d14-0c54-44ff-a849-21561baee157/JC%202024-33%20-%20Final%20report%20on%20the%20draft%20RTS%20and%20ITS%20on%20incident%20reporting.pdf)
- Verdict: every tool above is a workflow in the **bank's own database**. None found with an externally checkable seal. ❓ for Archer/MetricStream/Jira/PagerDuty specifics (not fully checked).

## 2. Blockchain / ledger evidence products
| Product | What it is | Status | Named users |
|---|---|---|---|
| Azure Confidential Ledger | Customer-managed append-only ledger in TEEs, Merkle receipts, "selectively share with auditors" ✅ | Live, doc updated 24 Nov 2026 ✅ | RTGS.global (shows regulators/central banks ledgers are immutable) ✅ 19 Jul 2022 |
| Amazon QLDB | Ledger DB | **Ended 31 Jul 2025**, AWS says migrate to Aurora PostgreSQL ⚠️ | n/a |
| Guardtime KSI / TrueTrail | Hash-only signing of logs on KSI chain | Alive (NATO range contract), eIDAS-accredited 2020 per e-Estonia ⚠️ | Estonia gov ✅ (2016 article); SEB bank only a vendor-affiliated claim ⚠️ |
| OriginStamp | Anchors hashes on Bitcoin/Ethereum, API into SIEM/core banking | Live ✅ | Only IPBee (not finance) ✅; mentions FINMA, BaFin as targets, no endorsement ✅ |
| Chainlink Proof of Reserve | Reserve attestation for tokens | Live; not incident evidence ⚠️ | Not relevant to incident logs |

Links: [Azure CL overview](https://learn.microsoft.com/azure/confidential-ledger/overview) · [ACL GA post](https://techcommunity.microsoft.com/blog/azureconfidentialcomputingblog/azure-confidential-ledger-is-now-generally-available/3573336) · [QLDB EOS (AWS blog snippet)](https://aws.amazon.com/blogs/database/migrate-an-amazon-qldb-ledger-to-amazon-aurora-postgresql/) · [InfoQ Jul 2024](https://www.infoq.com/news/2024/07/aws-kill-qldb) · [Guardtime in IBTimes, 4 Jan 2016](https://ibtimes.co.uk/security-firm-guardtime-courting-governments-banks-keyless-blockchain-1535835) · [e-Estonia KSI](https://digiexpo.e-estonia.com/cyber-security/ksi-blockchain-stack-zero-trust-applications/) · [OriginStamp finance](https://originstamp.com/en/timestamp/industries/finance) · [Chainlink PoR](https://chain.link/solutions/proof-of-reserve)

- ✅ ACL price: page only says "per ledger, per duration"; "about $3/day/ledger" is a snippet (older) ⚠️.
- ✅ ACL deletion is a "hard delete"; ledger is created **in the customer's own subscription**. So the bank's admin controls the instance. Verified by receipts, but the bank owns it.
- ⚠️ No product found that ties a ledger seal to a **regulatory incident clock**. G2 thread mentions "Doxreporter" (IPFS) as promo only ⚠️ [G2](https://www.g2.com/discussions/what-makes-immutable-blockchain-records-the-future-of-cyber-incident-reporting).
- ⚠️ Regulators: FCA Digital Regulatory Reporting pilot built a DLT prototype (2017-18) but I could not read the report; no sign of production use. [FCA pilot](https://www.fca.org.uk/publication/discussion/digital-regulatory-reporting-pilot-phase-1-report.pdf) (❓ fetch unreadable).

## 3. How regulators receive reports, and any proof of time
- ✅ DORA: bank reports to its **national** authority "using the reporting channels, templates and format established at the national level"; authorities then forward to ESAs. [ESAs operational instructions, 16 Sep 2026](https://www.esma.europa.eu/sites/default/files/2026-09/DORA_Incident_reporting_-_Operational_instructions.pdf)
- ⚠️ Examples: Sweden FI portal with JSON zip ([FI](https://fi.se/en/reporting-to-fi/fidac/reporting-according-to-dora), snippet, page 404 now); Latvia XLSX templates by email ([Latvijas Banka](https://www.bank.lv/en/operational-areas/supervision/ict-security-and-cyber-risks/incident-reporting)); Austria FMA portal ([FMA](https://www.fma.gv.at/en/dora-ict-related-incidents/), 403 on fetch).
- ⚠️ NIS2: national CSIRT/authority portals (NL MijnNCSC, DK Virk.dk, BE CCB, HU portal/email/phone). [ENISA](https://www.enisa.europa.eu/topics/national-cyber-security-strategies/ncss-map/national-cyber-security-strategies-interactive-map/national-implementation/incident-reporting-mechanisms)
- ✅ Kosovo CBK: **email + phone + CISO signature** (see section 0). No portal, no XBRL.
- ❓ No regulator found that uses a ledger or qualified timestamp as proof of submission time. Proof today = the regulator's own mailbox/portal log, which the bank cannot check and the regulator controls.
- ✅ Kosovo law 08/L-022 (eIDAS-aligned) covers e-time-stamps, but the Ministry list (2 Oct 2025) names only signature/seal/web-auth providers (PBC rTrust, Evrotrust/IT Vision), no time-stamp. [Ministry list](https://me.rks-gov.net/?p=18917) · [law note](https://bogalaw.com/library/newsletter_kosovo-aug21.html) ⚠️
- ⚠️ EU: qualified e-timestamp has legal presumption of accurate date/time (eIDAS Art. 41). [Art. 41](https://www.legislation.gov.uk/eur/2014/910/article/41/data.htm)

## 4. Kosovo / Western Balkans bank tooling
- ✅ CBK (the regulator) buys SIEM **Wazuh**: RFQ BQK 24 013 234 asks for authorisation from Wazuh, dated 26 Feb 2024; cancelled; new SIEM service contract BQK25037234 awarded Jul 2025 for 12,840 EUR. [RFQ](https://bqk-kos.org/wp-content/uploads/2024/11/Ftese-per-kuotim-BQK-24-013-234.pdf) · [award](https://bqk-kos.org/wp-content/uploads/2025/07/DPK_NjoftimDhenieKontrate_Sherbim_SIEM_BQK25037234.pdf). Winner "Source Sh.p.k." is from a snippet ⚠️.
- ⚠️ CBK other tenders: IAM (2026), internal audit software (2025), security systems testing (2025). Listed at [CBK procurement search](https://bqk-kos.org/wp-content/uploads/2026/07/DPK_NjoftimKontrate_VersionZgjeruar_Furnizim_Implementim_IAM_BQK26061111.pdf).
- ❓ Commercial banks (Raiffeisen, NLB, ProCredit, TEB, BKT, Banka Ekonomike): no ServiceNow/Archer/QRadar/Splunk tender or job ad found. Tenders seen were unrelated (brand signs, alarms, AI credit risk). [NLB tender](https://www.nlb-kos.com/sq/per-banken/publikime/ftese-per-ofertim/ai-powered-risk-calculation-and-credit-monitoring-system) ⚠️
- ⚠️ Nearby: Raiffeisen Bulgaria and Romania run ServiceNow (not Western Balkans) [Bulgaria](https://www.casestudies.com/company/servicenow/case-study/digital-transformation-creates-leadership-position-in-the-eastern-european-banking-sector). Group tooling may reach Raiffeisen Kosovo, unconfirmed.
- Takeaway: tooling is **unknown**. Ask 2-3 banks' CISOs directly before building integrations. Wazuh at CBK hints at open-source-friendly stack.

## 5. Verdict
**Already solved**
- Workflow/deadline tracking inside the bank (ServiceNow, OneTrust, RadarFirst, Jira, incident.io), mostly for GDPR/DORA/US law. Cheap tiers exist (incident.io $15-25/user/mo).
- Generic tamper-evident storage: Azure Confidential Ledger, Guardtime KSI, OriginStamp, qualified timestamps (EU).

**Not solved (gap for OraZero)**
1. A **third-party-verifiable** chain of the whole clock: alarm time, classification time, submission time. Existing tools keep these in the bank's own DB or in a ledger the bank owns.
2. The **start** of the clock. "Discovery" is self-declared in the CBK form. An external threat-intel alarm sealed at the time it was issued shows when the bank could have known. No product found doing this.
3. Kosovo specifics: no portal, email-only reporting, no Kosovo time-stamp provider listed (as of 2 Oct 2025), CBK rules built for 4h/72h/30d.
4. Regulator-side check without access to bank systems (public verifier page).
- Caveat: a timestamp proves a hash existed, not that CBK received the email. Need a CBK-side receipt, or hash the sent mail plus delivery receipt.

**Top objections**
1. "Just use ServiceNow/Jira + a log." Answer: they are the bank's own DB, admin can edit, regulator cannot verify; DRIR docs show report generation, no external seal ✅. Also needs a licence the CBK does not require.
2. "Use a qualified eIDAS timestamp or Azure Confidential Ledger / S3 Object Lock." Best objection. Answer: timestamps cover one document, not a chained clock with a third-party trigger; ACL lives in the bank's subscription; Kosovo has no listed time-stamp provider; we seal hashes only, so no data leaves. Concede: if the bank buys a qualified TSA, OraZero could anchor to it too.
3. "Regulators won't accept blockchain." Answer: no regulator endorses any ledger ❓ (true), so we sell it as **supplementary evidence** that is cheap to verify, not a replacement for the CISO-signed email. Do a pilot with CBK's dmsi team before claiming acceptance.
