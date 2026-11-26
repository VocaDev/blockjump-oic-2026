# C3 Cybersecurity (integrity, tamper-evident logs/assets/access): Kosovo research for BlockJump OIC 2026

Research date: 26 Nov 2026. About 20 tool calls. Read-status legend: **[FULL]** means the document was fetched and read (for long PDFs, the full text was read in two passes). **[FETCH-PARTIAL]** means it was fetched but the page gave limited content. **[SNIPPET]** means only the search-result title or snippet was seen; telegrafi.com and kosovo-online.com blocked every fetch, so their items are title-only. **[BACKGROUND]** means model background knowledge that was not re-verified in this session. Allegations are labelled as allegations.

## Q1. CBK (BQK) incident-reporting regime, guidance since Jun 2026, and incidents in the financial sector 2024-2026

### Takeaway
The OraZero legal hook is confirmed from the primary text. The BQK regulation applies to banks, MFIs, NBFIs, insurers, pension funds and crypto operators. It requires a phone call, then a CISO-signed written report within 4 hours, a 72h interim report, a 30-day final report, and detailed records of incident handling. It does **not** require log immutability. A second BQK regulation (June 2026) brings payment and e-money institutions under ICT rules and does require privileged-user logs to be protected against modification or deletion. That is a direct hook for a tamper-evident product. No public post-June-2026 BQK portal or circular on incident reporting was found.

### Cited Findings
- **Regulation on Information Systems and Cyber Risk Management (BQK)** [FULL, English PDF read in 2 passes]: — [BQK ENG PDF](https://bqk-kos.org/wp-content/uploads/2025/09/ENG-Rregullore-per-sistemet-e-informacionit-1-1.pdf); Albanian version [SNIPPET](https://bqk-kos.org/wp-content/uploads/2025/09/Rregullore-per-sistemet-e-informacionit-.pdf); Serbian version [SNIPPET](https://bqk-kos.org/wp-content/uploads/2025/09/SRB-Rregullore-per-sistemet-e-informacionit-.pdf)
  - The Board approved it on 29 Aug 2025. Art. 67: "enters into force on 15 September 2025"; "FIs are obliged to comply… from 1 June 2026."
  - Art. 31(10): "The FI must notify and report the incident to the CBK, no later than 4 hours after its discovery. An interim report must be submitted within 72 hours and the final report within 30 days."
  - Annex 1 (template notes): an immediate phone call to CBK officials comes before the written report. The report must be **signed by the CISO** and sent to the **Information Systems Supervision Division**. Note (a) says "within 4 hours of its identification" and puts the second report "within 72 hours of the occurrence". The wording differs from Art 31(10) ("discovery") and is a possible ambiguity that a clock product could make explicit. Affected systems must be labelled critical or non-critical. Annex 2 asks for the severity scale used, without defining it. Art. 64(2): templates are minimum requirements and may be supplemented or replaced by CBK instructions.
  - Art. 32(1): the FI "must maintain detailed records of the incident handling process, including actions taken and decisions made."
  - Art. 33(8): "comprehensive logs of access events to support monitoring, auditing and compliance". Art. 33(6): privileged account activity must be recorded and reviewed. Art. 40(3): "A process for collecting, processing, reviewing, and storing system logs… These logs should be protected from unauthorized access." Art. 23(6): API session logs available for audit.
  - **No explicit log-retention period and no explicit integrity or immutability requirement** for logs was found in the text. Protection is framed as protection against *access*, not against *modification*.
  - Scope, Art. 1(2) and 2(1.11): banks, microfinance institutions, NBFIs, insurance companies, Kosovo Insurance Bureau, pension savings funds, cryptocurrency operators. Art. 1(3) excludes FX-only NBFIs and insurance intermediaries. Art. 3: banks comply in full; others proportionately.
- **Regulation on ICT and Security Risk Management (BQK, B18)** [FULL]: — [BQK PDF](https://bqk-kos.org/wp-content/uploads/2026/07/B18.-RREG-PER-TIK-DHE-MENAXHIMIN-E-RREZKUT-TE-SIGURISE-29-06.pdf)
  - Approved by the BQK Board on 29 June 2026 (signed by Bashkim Nurboja, Chair of the Board). Art. 34: in force 15 days after approval (about mid-July 2026). Art. 32: 12 months to align, so about July 2027.
  - Art. 2(2.2) covers banks, MFIs, NBFIs, **payment institutions and e-money institutions**. Art. 1(2) covers PSPs under the Law on Payment Services.
  - Art. 14(1.3.4): all privileged-user activities logged and monitored. **Logs must be protected against unauthorized modification or deletion** and retained for a period proportional to critical functions. This is the strongest tamper-evidence hook found.
  - Art. 14(1.3.2): limit shared or generic accounts; users must be identifiable. Art. 12: periodic independent ICT audits with a formal follow-up process for critical findings.
  - Incident deadlines for PSPs are deferred to **Art. 96 of the Law on Payment Services** and a separate BQK notification regulation, which was not found or read.
- A BQK speech "Siguria kibernetike në industrinë bankare" (Nov 2024) exists [SNIPPET] — [BQK PDF](https://bqk-kos.org/wp-content/uploads/2024/11/Fjalimi_Siguria-kibernetike-ne-industrine-bankare.pdf). A Telegrafi headline says Governor Ismaili: "BQK committed to preserving financial-system stability related to cybersecurity" [SNIPPET, undated] — [Telegrafi](https://telegrafi.com/ismaili-bqk-ja-e-angazhuar-per-te-ruajtur-stabilitetin-e-sistemit-financiar-qe-lidhet-sigurine-kibernetike/)
- Telegrafi headline: "SMS fraud cases rising, banks activate 24/7 emergency reporting channels" [SNIPPET, date unknown, fetch blocked] — [Telegrafi](https://telegrafi.com/rriten-rastet-e-mashtrimeve-permes-sms-ve-bankat-aktivizojne-kanale-emergjente-raportimi-24-7/)
- **Incidents in the financial sector:**
  - Kosovo Insurance Bureau (BKS). Headline: "Cyber attacks at the Kosovo Insurance Bureau, Hoxhaj: clients' data are at risk" [SNIPPET; date and details unknown, fetch blocked]. BKS is explicitly in scope of the BQK regulation. — [Telegrafi](https://telegrafi.com/sulmet-kibernetike-ne-byrone-kosovare-te-sigurimit-hoxhaj-te-dhenat-e-klienteve-jane-te-rrezikuara/)
  - Banka Ekonomike, 2020. Cyble reported an alleged DoppelPaymer ransomware breach [SNIPPET] — [Cyble](https://cyble.com/blog/dopplepaymer-ransomware-breached-a-large-bank-banka-ekonomike/). BQK publicly assured clients that their funds were safe [SNIPPET] — [Periskopi 2020](https://periskopi.com/en/2020/4/bqk-economic-bank-clients-tools-uncondicted-secure). This is older than 2024 but is the best-known Kosovo bank case.
  - Kosovo Police arrested a suspect for compromising more than 300,000 bank cards of an EU country [SNIPPET; the victim was foreign, not a Kosovo bank] — [Kosovo Police](https://www.kosovopolice.com/en/kosovo-police-arrested-a-suspect-who-compromised-over-300000-bank-cards-of-an-eu-country/)
  - No public reports were found of incidents at KPST, specific MFIs, or Kosovo payment providers in 2024-2026.

### Inferences
- OraZero's pitch should be: "BQK Art. 31(10) and Art. 32(1) require proof of *when* you discovered an incident and *what* you did; B18 Art. 14 requires logs protected against modification. OraZero anchors the discovery timestamp, each report version (4h/72h/30d) and log-bundle hashes, so an FI can prove to BQK examiners and auditors that the timeline was not backfilled." The Compellio Registry's version history maps directly onto the 4h, 72h and 30d report versions.
- The 4-hour clock starts at "discovery" or "identification". The moment of discovery is exactly what an FI will later want to evidence, so this is the strongest single argument for an independent anchored timestamp.
- Smaller FIs (MFIs, insurers, the new payment and e-money institutions with a deadline around July 2027) are more likely buyers than the big banks, which run SIEM/GRC stacks under foreign parent groups (e.g. Raiffeisen, ProCredit, NLB, TEB). Art. 3 proportionality means they need lightweight tools.

### Gaps
- No BQK circular, portal, or public statement on incident reporting since 1 Jun 2026 was found. The bqk-kos.org news pages were not searched directly.
- Law on Payment Services Art. 96 and the separate BQK incident-notification regulation for PSPs were not read.
- The date and details of the BKS attack are unknown (Telegrafi blocked). Verify manually.

## Q2. Law 08/L-173 on Cyber Security, the Cyber Security Agency, KOS-CERT, and public-sector incidents

### Takeaway
Law 08/L-173 was passed in Feb 2023 and partially transposes NIS1 (2016/1148), not NIS2. The Cyber Security Agency has an internal-organisation regulation (OPM 05/2024), but by Aug 2026 cybersecurity responsibility was "being transferred" to the Ministry of Digitalisation and Public Administration, so institutional status is in flux. **Naming caution: "AKSK" is Albania's National Cybersecurity Authority, not Kosovo's.** Use "Agjencia për Siguri Kibernetike (Kosovo)". Public-sector incidents are frequent: pro-Russian DDoS and defacements, and the NARIC diploma-platform data exposure in 2025. No public account of how logs or evidence were preserved was found in any case.

### Cited Findings
- Law 08/L-173: passed by the Assembly in February 2023. It sets principles, authorities' responsibilities and creation of a Cyber Security Agency, and partially transposes Directives 2013/40 and 2016/1148 [FETCH-PARTIAL, summary page only] — [CyBil Portal](https://cybilportal.org/publications/kosovo-law-no-08-l-173-on-cyber-security). The draft law is at [OPM 2022 PDF](https://kryeministri.rks-gov.net/wp-content/uploads/2022/09/PROJEKTLIGJI-PER-SIGURINE-KIBERNETIKE.pdf) [SNIPPET].
- Regulation OPM No. 05/2024 on Internal Organisation and Systematisation of Jobs in the Cyber Security Agency (Mar 2024) [SNIPPET] — [OPM EN PDF](https://kryeministri.rks-gov.net/wp-content/uploads/2024/03/REGULATION-OPM-NO-052024-ON-INTERNAL-ORGANIZATION-AND-SYSTEMIZATION-OF-JOBS-IN-THE-CYBER-SECURITY-AGENCY.pdf)
- A Draft Law on Critical Infrastructure was published Nov 2024 [SNIPPET] — [OPM PDF](https://kryeministri.rks-gov.net/wp-content/uploads/2024/11/PROJEKTLIGJI-PER-INFRASTRUKTUREN-KRITIKE.pdf). DCAF says the 2018 Critical Infrastructure Law 06/L-014 still needs alignment with Directive 2022/2557 [FULL] — [DCAF Young Faces 2026, Sara Dumani](https://www.dcaf.ch/sites/default/files/imce/ECA/DCAFYoungFaces2026-SaraDumani.pdf)
- From DCAF 2026 [FULL]:
  - KOS-CERT is designated but has "limited personnel and resources".
  - Kosovo ranks 89th on the National Cyber Security Index 2025 (score 40).
  - **In 2025 the Kosovo Banking Association, through its Cybersecurity Committee, agreed to join the MISP threat-intel platform (Luxembourg).**
  - There is no structured public-private cooperation.
  - It does not define Kosovo essential operators or reporting duties.
  - Source: [DCAF](https://www.dcaf.ch/sites/default/files/imce/ECA/DCAFYoungFaces2026-SaraDumani.pdf)
- LuxDev, 7 Aug 2026 [FULL]: — [LuxDev](https://www.luxdev.lu/en/news/kosovo-advances-planning-stronger-cybersecurity-resilience)
  - The Ministry of Digitalisation and Public Administration (Minister Lulëzon Jagxhiu) ran a cybersecurity planning workshop.
  - About 66% of the activities in the Oct 2023 Cybersecurity Strategy are fully or partially implemented.
  - "Responsibility for cybersecurity is being transferred to the Ministry."
  - Work on a new strategy starts early 2027.
  - An online cyber training programme for about 20,000 civil servants is underway.
- GovCERT-XK has an RFC2350 profile and incident reporting forms [SNIPPET] — [GovCERT RFC2350](https://govcert.rks-gov.net/assets/docs/GovCERT-XK_RFC2350_v1.0.pdf), [GovCERT reporting](https://govcert.rks-gov.net/reporting.php)
- **Public-sector incidents:**
  - Pro-Russian hacker groups targeted Kosovo government sites with DDoS (2024) [SNIPPET] — [Security Affairs](https://securityaffairs.com/163041/hacking/pro-russia-hackers-targeted-kosovo.html), [The Record](https://therecord.media/russian-hackers-kosovo-ddos-pristina), [SC Media](https://scmagazine.com/brief/purported-russian-hackers-targeted-kosovo-government-websites)
  - Periskopi, Apr 2025: a new wave of Russian attacks was warned [SNIPPET] — [Periskopi](https://periskopi.com/en/2025/4/hackers-alert-kosovo-wave-cyber-attacks-russia-warned)
  - Telegrafi, Jul 2026: "How and who attacked Kosovo's government websites" (image dated 7 Jul 2026) [SNIPPET, fetch blocked] — [Telegrafi](https://telegrafi.com/si-dhe-kush-sulmoi-ueb-faqet-qeveritare-te-kosoves/)
  - Kosovo Online, 16 Oct 2026: "Experts: Kosovo's digital security questionable" [SNIPPET, fetch blocked] — [Kosovo Online](https://www.kosovo-online.com/vesti/drustvo/strucnjaci-digitalna-bezbednost-kosova-upitna-16-10-2026)
  - Telegrafi: "Digital chaos behind the elections in Kosovo" [SNIPPET] — [Telegrafi](https://telegrafi.com/kaosi-digjital-prapa-zgjedhjeve-ne-kosove/)
- **NARIC / diploma recognition platform** [FULL]: — [Prishtina Insight / BIRN, 13 Nov 2025](https://prishtinainsight.com/kosovos-diploma-recognition-platform-offline-for-months-after-personal-data-breaches-mag/)
  - The Ministry of Education's nostrification platform (naric-ks.online, about €200k) was offline from March 2025.
  - ASHI found security flaws on 14 Mar 2025 that exposed users' personal data; the Ministry said "application data appeared publicly".
  - The Minister claimed on 3 Aug 2025 that it "works", which BIRN's monitoring contradicted.
  - **No mention of logs, forensics, or a police investigation.**
- Information and Privacy Agency (AIP): an inter-institutional meeting with the Acting Chief State Prosecutor (Besim Kelmendi), the Police Deputy Director (Fehmi Hoti) and the Police Inspectorate (Kushtrim Hodaj) on preventing **personal-data leaks by law-enforcement insiders**. Topics were holding leakers accountable and "strengthening security mechanisms"; audit logs were not mentioned; the meeting is undated [FULL] — [AIP](https://aip.rks-gov.net/en/inter-institutional-meeting-with-law-enforcement-leaders-on-preventing-personal-data-leaks/). AIP reports more than 1,000 complaints in a year [SNIPPET] — [Periskopi](https://www.periskopi.com/en/Privacy-in-focus--over-1-thousand-complaints-in-one-year--AIP-reports-increase-in-cases/)
- EFJ, 13 Mar 2026: call for an investigation into the **leak of the private data** of journalist Ardiana Thaçi Mehmeti [SNIPPET] — [EFJ](https://europeanjournalists.org/blog/2026/03/13/kosovo-efj-and-agk-call-for-swift-investigation-into-leak-of-private-data-and-harassment-of-journalist-ardiana-thaci-mehmeti/)

### Inferences
- In every public case found (NARIC, law-enforcement leaks, the journalist data leak), the question "who accessed or changed what, and when" is unanswered in public. That pattern supports a public-sector "access-log anchoring" idea. However, Kosovo cyber governance is in flux (Agency moving to the Ministry), which makes a government buyer slow for a 2026 proof of concept.
- 08/L-173 is NIS1-based. It probably has a general incident-notification duty for operators of essential services, but the exact timelines were not verified. Do not cite numbers from it without reading the Gazette text.

### Gaps
- The full text of 08/L-173 (essential-operator list, reporting timelines, penalties) was not read. Get it from gzk.rks-gov.net.
- The Cyber Security Agency's director, staffing, website and operational status in 2026 were not found.
- Details of the July 2026 government website attack and the Oct 2026 expert critique are unknown (fetches blocked).

## Q3. Who could sign a letter of interest, and contact routes

### Takeaway
The most credible signatories are: (1) the **Kosovo Banking Association Cybersecurity Committee**, which is confirmed to exist and was active in 2025 through the MISP decision; (2) a microfinance institution or insurer, small, in scope of BQK rules, and short of compliance tooling; (3) BKS, which was itself attacked and is in scope; (4) STIKK or a Kosovo IT exporter for ReleaseSeal. Contact routes are standard (association secretariat, LinkedIn CISO outreach, UMIB faculty links), but no named individuals were verified here.

### Cited Findings
- Kosovo Banking Association Cybersecurity Committee joined MISP in 2025 [FULL] — [DCAF 2026](https://www.dcaf.ch/sites/default/files/imce/ECA/DCAFYoungFaces2026-SaraDumani.pdf)
- BKS (Kosovo Insurance Bureau) suffered cyber attacks; "Hoxhaj" commented that client data were at risk [SNIPPET] — [Telegrafi](https://telegrafi.com/sulmet-kibernetike-ne-byrone-kosovare-te-sigurimit-hoxhaj-te-dhenat-e-klienteve-jane-te-rrezikuara/)
- BQK Financial Stability Committee (KKP) minutes from June 2025 exist and mention cybersecurity [SNIPPET] — [BQK minutes](https://bqk-kos.org/wp-content/uploads/2025/06/Minutat-e-takimit-te-KKP_Final_17062025_ALB-2.pdf)
- For reference, the Albanian Association of Banks runs a "Banking Cybersecurity Forum 2025" [SNIPPET] — [AAB agenda](https://aab.al/wp-content/uploads/2025/10/AGJENDA-Forumi-Banking-Cybersecurity-2025.pdf). A regional event could serve as an outreach venue.
- AIP has met a team that created "a platform for identifying personal data leaks", which shows AIP engages with local tech teams [SNIPPET] — [AIP](https://aip.rks-gov.net/en/the-commissioner-for-information-and-privacy-welcomes-the-team-that-created-the-platform-for-identifying-personal-data-leaks-in-a-meeting)

### Inferences
- Ranked letter-of-interest targets for OraZero:
  1. An MFI CISO or compliance head (e.g. through the Association of Microfinance Institutions of Kosovo, AMIK). This is not verified in this session.
  2. A Banking Association Cybersecurity Committee member bank.
  3. BKS or an insurer.
  4. A new e-money or payment institution facing the B18 deadline around July 2027.
- BQK itself cannot be a "buyer" but could give a non-binding statement. Supervisors rarely endorse vendors, so do not count on it.
- For ReleaseSeal: STIKK members exporting to the EU (outsourcing firms in Prishtina) fit; the EU CRA applies to their EU customers' products.

### Gaps
- No named contacts or emails were verified for KBA, AMIK, STIKK, BKS, or the Kosovo Cyber Security Agency (bankassoc-kos.com and stikk.org were not fetched).

## Q4. Alternative C3 ideas with real Kosovo pain

### Takeaway
The strongest alternative with a documented, recent Kosovo case is **cadastre and archive record integrity**: the July 2025 raids on the Kosovo Cadastral Agency and Kosovo Archives over an alleged forged 1960 court ruling used to transfer about €12m of state land. It is a vivid story, but the buyer is the government (slow), and the forgery was of paper provenance rather than a digital log. OraZero still has the clearest regulation-driven buyer and deadline.

### Cited Findings and brief assessment
- **Cadastre / archives (land fraud):** — [Prishtina Insight 17 Jul 2025](https://prishtinainsight.com/five-arrested-in-kosovo-over-illegal-transfer-of-public-land-after-kallxo-investigation/) [FULL]
  - On 16 Jul 2025, Prishtina Basic Prosecution and Police raided the Kosovo Cadastral Agency and the Kosovo Archives Agency. Five were arrested.
  - Alleged: a **forged 1960 court ruling that surfaced only in 2021** was used to transfer 3.92 ha of RTP state land (Veternik), estimated at €12m, with at least €2m illicit profit. No matching court file or Prizren cadastre record was found.
  - Two lawyers were detained in June 2025.
  - Related: a "€12m property heist" feature [SNIPPET] — [Prishtina Insight](https://prishtinainsight.com/fraud-and-institutional-neglect-enabled-12-million-euro-property-heist-in-prishtina-mag/). Telegrafi reports prosecution estimates of about €15m damage [SNIPPET] — [Telegrafi](https://telegrafi.com/demi-rreth-15-milione-euro-dosja-e-prokurorise-ndaj-zyrtareve-te-arrestuar-ne-agjencine-kadastrale-dhe-agjencine-e-arkivave/). There is also a "state property forgery network busted" item [SNIPPET] — [Kosovo Police](https://www.kosovopolice.com/en/state-property-forgery-network-busted-evidence-and-weapons-seized/). Mitrovica officials were indicted over a property swap after a Kallxo investigation (local to UMIB) [SNIPPET] — [Prishtina Insight](https://prishtinainsight.com/former-mitrovica-officials-indicted-for-corruption-following-kallxo-com-investigation/)
  - Assessment: strong story. A proof of concept would anchor scanned-archive hashes and cadastral-change events. The buyer is the cadastral agency, municipalities, or notaries; the Chamber of Notaries is a possibly faster buyer.
- **Public registries and law-enforcement access logs (data leaks):**
  - The AIP plus prosecution plus police meeting on insider leaks [FULL] — [AIP](https://aip.rks-gov.net/en/inter-institutional-meeting-with-law-enforcement-leaders-on-preventing-personal-data-leaks/)
  - The journalist data leak, Mar 2026 [SNIPPET] — [EFJ](https://europeanjournalists.org/blog/2026/03/13/kosovo-efj-and-agk-call-for-swift-investigation-into-leak-of-private-data-and-harassment-of-journalist-ardiana-thaci-mehmeti/)
  - Assessment: real pain. A proof of concept would anchor access-log digests per query. The buyer is government or AIP; slow and politically sensitive.
- **Diploma / university records integrity (NARIC):**
  - The NARIC exposure [FULL] — [Prishtina Insight](https://prishtinainsight.com/kosovos-diploma-recognition-platform-offline-for-months-after-personal-data-breaches-mag/)
  - Assessment: a UMIB-relevant "verify diploma or grade-change history" proof of concept is easy to demo. A university (UMIB itself) could sign a letter of interest quickly, which is a strong point for the 30% criterion. No specific Kosovo grade-tampering case was searched in this session (gap).
- **Police digital-evidence chain of custody:**
  - No Kosovo case on digital-evidence handling was found. Assessment: a plausible concept, but there is no evidence and access to police buyers is hard.
- **Government decisions / Official Gazette integrity, CCTV integrity:**
  - Not researched (no sources found within budget). Mark as an unvalidated gap.

### Inferences
- Ranking for this competition (70% working API use, 30% buyer):
  1. **OraZero**: clear regulation, deadline, and private buyers.
  2. **Diploma / grade integrity for UMIB**: easiest letter of interest, fits the Registry's version-history model well, and a natural tie-in to the NARIC breach.
  3. **Cadastre / archive anchoring**: best headline case, but slow buyer.
  4. **ReleaseSeal**: an EU-driven need, but Kosovo exporters' pain is indirect.
- A hybrid is possible: OraZero's engine (anchored timeline plus versioned reports) is generic. A team could demo it for BQK incidents and mention reuse for registries.

### Gaps
- No search was done for school or university grade-manipulation cases, CCTV tampering cases, Gazette integrity issues, or Kosovo digital-evidence court disputes.

## Q5. Competitors and alternatives a judge might cite, and why a blockchain registry still adds value

### Takeaway
A judge will say "use RFC 3161 timestamps, WORM storage, a SIEM, or Sigstore Rekor." The honest answer is that these exist and are good. A shared, append-only anchor adds (a) independence from the FI's own infrastructure and from a single timestamping authority, (b) verifiable version history of the 4h, 72h and 30d reports, and (c) cheap verification by a third party (BQK examiner, auditor, court) without trusting the FI's vendor. OraZero should *complement* SIEM and WORM: it hashes their exports. It should not try to replace them.

### Cited Findings (mostly background; verify before quoting)
- BQK B18 Art. 14(1.3.4) requires privileged logs to be protected against modification or deletion, which WORM or SIEM can satisfy internally [FULL] — [BQK B18](https://bqk-kos.org/wp-content/uploads/2026/07/B18.-RREG-PER-TIK-DHE-MENAXHIMIN-E-RREZKUT-TE-SIGURISE-29-06.pdf). The integrity requirement is therefore real, and competitors exist.
- [BACKGROUND] RFC 3161 (IETF, 2001) Time-Stamp Protocol: a trusted TSA signs a hash and time. It requires trusting one TSA, and qualified TSAs under eIDAS are EU-based. Kosovo's recognition of eIDAS-qualified services was not verified. — [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161)
- [BACKGROUND] Sigstore Rekor: a public transparency log for software artifacts and signatures, the natural competitor to ReleaseSeal (weaker for OraZero). — [Sigstore docs](https://docs.sigstore.dev/logging/overview/)
- [BACKGROUND] EU DORA (Reg. 2022/2554), applicable since 17 Jan 2025. For major ICT incidents the implementing rules set an initial notification within 4h of classification (and no later than 24h of detection), an intermediate report within 72h, and a final report within 1 month. **BQK's 4h/72h/30d clearly mirrors DORA**, so OraZero could be pitched as "DORA-style evidence for the Western Balkans". — [DORA EUR-Lex](https://eur-lex.europa.eu/eli/reg/2022/2554/oj)
- [BACKGROUND] EU Cyber Resilience Act (Reg. 2024/2847): manufacturer reporting of actively exploited vulnerabilities and severe incidents applies from 11 Sep 2026 (24h early warning, 72h notification, final report later). Relevant to ReleaseSeal. — [CRA EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/2847/oj)
- [BACKGROUND] SIEM / GRC tools (Splunk, Microsoft Sentinel, IBM QRadar, ServiceNow IRM) already timestamp incidents internally. They are admin-controlled by the FI and its vendor, so they do not give independent proof.

### Inferences
- Pitch line: "Your SIEM proves what happened *inside* your walls; OraZero proves to BQK *when you knew it*, and that report v1, v2 and v3 were not rewritten afterwards."
- Answer the judge's objection explicitly in the demo: hash-only anchoring (no personal data on chain, GDPR-compatible and compatible with Kosovo Law on Personal Data Protection principles), with an RFC 3161 token as an optional second anchor.

### Gaps
- DORA and CRA timelines are from background knowledge and were not re-fetched in this session. Verify against EUR-Lex before using them in judging materials.
- No check was made of whether any Kosovo vendor already sells incident-reporting or GRC tools to BQK-supervised FIs.
