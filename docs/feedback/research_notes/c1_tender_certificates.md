# C1 idea check: "Tender file certificate check" (dated validity of bidder certificates) for BlockJump OIC 2026, Kosovo

Research date: 26 Nov 2026. Around 20 tool calls. Each source is marked [FULL] if fetched and read (WebFetch summary of the full page), or [SNIPPET] if seen only as a search-result title or snippet. Fraud cases are **allegations** unless a court has convicted. OSHP (Procurement Review Body, PRB) disqualifications are administrative findings, not criminal convictions.

## 1. What Kosovo procurement law and practice require, how committees verify today, and statistics on forged or invalid documents

### Takeaway
The law lets contracting authorities demand evidence of eligibility, professional, economic and technical capacity, and tells them to "perform an effective check" when they suspect a document. It gives no tool or method for that check. In practice verification is manual and case by case: a QR code on the certificate, an email to the issuer or manufacturer, a call to a partner firm. OSHP handles a small but steady flow of disqualification requests for forged documents (33 requests and 14 approved in 8 months, Aug 2025 to Mar 2026). Most forged-document cases found so far involve **cooperation or equipment agreements, manufacturer authorisations and tax certificates**, not ISO certificates.

### Cited Findings
- The law in force on the e-prokurimi site is Law No. 04/L-042 on Public Procurement, amended by 04/L-237, 05/L-068 and 05/L-092. Regulation No. 001/2022 implements it. — [PPL consolidated, e-prokurimi](https://e-prokurimi.rks-gov.net/Home/Documents/Legislation/Ligjet/eng/PPL%20consolidated.pdf) [FULL for Art. 1 to 56; Art. 65 to 70 not extracted]; [Regulation 001/2022](https://e-prokurimi.rks-gov.net/HOME/Documents/Legislation/SecondaryLegislation/eng/A01%20Regulation%20No.001_2022%20on%20Public%20Procurement.pdf) [FULL for the first ~100k characters]
- Art. 51(1) and (3): selection criteria may rest only on Articles 65 to 70 (exclusion grounds, professional suitability, economic/financial standing, technical/professional ability) and must be "directly relevant and proportionate". Art. 51(2): the contract notice and tender dossier must list every document a bidder must submit. — [PPL consolidated](https://e-prokurimi.rks-gov.net/Home/Documents/Legislation/Ligjet/eng/PPL%20consolidated.pdf) [FULL, offset read]
- Art. 52(7): if the authority suspects any information an operator submitted, it "will perform an effective check of information and tender documentation". The law does not say how. — [PPL consolidated](https://e-prokurimi.rks-gov.net/Home/Documents/Legislation/Ligjet/eng/PPL%20consolidated.pdf) [FULL]
- Regulation 001/2022, Art. 23.2: proofs are defined in the Tender Dossier under "Eligibility requirements, Professional suitability, Economic and financial standing, Technical and/or professional capability". Art. 23.5: the e-system blocks submission after the deadline. I found no provision that sets the date on which documents must be valid. — [Regulation 001/2022](https://e-prokurimi.rks-gov.net/HOME/Documents/Legislation/SecondaryLegislation/eng/A01%20Regulation%20No.001_2022%20on%20Public%20Procurement.pdf) [FULL, partial]
- Disqualification ("blacklist"): Art. 99(2) of the PPL lets OSHP disqualify an operator for up to one year at the contracting authority's written request, backed by evidence of false data or forged documents. — [Kallxo, 3 Apr 2025](https://kallxo.com/gjate/kompania-dyshohet-se-mashtroi-me-vertetimin-per-tatimet-ne-tenderin-e-hapur-nga-trepca-oshp-e-futi-ne-liste-te-zeze/) [FULL]; [D+ PRB Monitoring Report](https://dplus.org/wp-content/uploads/2026/08/PRB_Monitoring_Report_ENG.pdf) [FULL] (D+ cites Art. 99.2 and Art. 100)
- **Statistics (Democracy Plus PRB monitoring, 1 Aug 2025 to 31 Mar 2026, published after May 2026):**
  - 900 OSHP decisions; 77.6% missed the 34-day deadline (average 47.3 days).
  - 339 complaints concerned local authorities.
  - Prizren Municipality had 46 complaints, as did Prishtina.
  - 33 disqualification requests, 14 approved, average exclusion ~5.5 months.
  - In two cases a forged *cooperation agreement* drew the maximum one-year ban: Prizren v. Archi Time, and Gjilan General Hospital v. ARF.
  - Termokos v. Sonflow: non-responsiveness is not forgery without confirmation from investigators.
  - A disqualified operator still signed three contracts (€15,000, €4,655, €4,749) during its ban.
  - D+ notes that checking an operator's status "remains at contracting authorities' manual discretion" and that disqualifications are not shown in e-procurement in real time.
  - The report gives no statistics on ISO certificates or references specifically.
  — [D+ PRB Monitoring Report](https://dplus.org/wp-content/uploads/2026/08/PRB_Monitoring_Report_ENG.pdf) [FULL]
- Other D+ outputs that may help (not read): "Integrity in Public Procurement" (Aug 2025) — [dplus.org](https://dplus.org/wp-content/uploads/2025/08/Integriteti-ne-Prokurim-Publik_ENG.pdf) [SNIPPET]; "Cost of unfinished procedures" (Jul 2026) — [dplus.org](https://dplus.org/wp-content/uploads/2026/07/05-Kostoja-e-procedurave-të-papërfunduara-ENG02.pdf) [SNIPPET]; EU Kosovo Report 2025 — [ecoi.net](https://www.ecoi.net/en/file/local/2132161/kosovo-report-2025.pdf) [SNIPPET]

### Inferences
- The legal hook for the product is Art. 52(7) ("effective check") plus the Art. 99 disqualification route. Authorities need **evidence** to win a disqualification request: 14 of 33 approved, and the Interlab and Termokos cases failed on evidence. A timestamped, issuer-anchored record of a certificate's status on a given date is exactly the kind of evidence OSHP weighs. This "evidence for OSHP" angle is probably stronger than "fraud detection".
- Most proven forgeries are agreements, authorisations and tax certificates, not ISO certificates. A tool limited to ISO certificates misses most of the problem. The more defensible scope is "any document whose issuer can confirm it: equipment lease or cooperation agreement, manufacturer authorisation, training certificate, engineer licence, ISO certificate".

### Gaps
- I did not extract the text of PPL Articles 65 to 70 (exclusion evidence, technical capacity, quality-assurance standards), or whether documents are requested from all bidders or only the recommended one. Read the PPL from about Article 57 onward, or Regulation 001/2022 Art. 25 and Art. 39 to 42.
- I did not confirm whether a new Law on Public Procurement (replacing 04/L-042) has been adopted or entered into force by Nov 2026. Check krpp.rks-gov.net. The Art. 99/100 numbering cited by D+ and Kallxo should be checked against whichever law is in force.
- I did not check the e-prokurimi platform's features: whether it has a document registry, ESPD-style self-declaration, or links to ARBK or ATK.

## 2. Recent Kosovo cases of forged, suspended or expired certificates, licences or references in tenders

### Takeaway
There are several well-documented 2025-2026 cases. The Suharekë case is the best fit for "valid on what date?", but it is still **pending at OSHP**, and the parties give conflicting suspension timelines. The Prizren University ISO 45001 case could not be found in this research.

### Cited Findings
- **Suharekë public lighting, €490,000 (activity 624-26-6746-1-1-1).**
  - Timeline: tender notice 20 Aug 2026, bids closed 29 Sep, LCE SH.P.K. recommended 16 Oct.
  - RIGCERT, the issuer of LCE's ISO certificates, told Insajderi it suspended them on 1 Oct 2026 for a missed annual surveillance audit and reactivated them on 23 Oct after an audit on 22 Oct.
  - The municipality says its QR check of the RIGCERT registry showed "Valid".
  - The complainant (PLUS TRADE) says the registry showed "Suspended" on 21 Oct, and that RIGCERT told it the suspension dated from August 2026.
  - A second allegation: a Turkish manufacturer's (IRPA Aydınlatma) certificate was altered by adding "ARTAY LIGHTING".
  - OSHP appeal filed 4 to 5 Nov 2026, status "Në proces"; no ruling published. Neither article treats the claims as a finding of forgery.
  - Rajoni also mentions a "10 December" award date that conflicts with its own 10 Nov publication date; treat it as a probable error.
  — [Rajoni/Insajderi, 10 Nov 2026](https://rajoni.org/tenderi-gjysme-milionesh-te-suharekes-komuna-e-rekomandon-per-kontrate-kompanine-me-certifikata-te-suspenduar-dyshohet-edhe-per-falsifkim-te-dokumenteve/) [FULL]; [Urgjent, 8 Nov 2026](https://www.urgjent.com/komunat/dyshime-per-certifikata-te-pezulluara-tenderi-i-ndricimit-publik-ne-suhareke-perfundon-ne-oshp/) [FULL]
- **Mitrovica South road asphalting (Bajgora and other villages), co-financed with MMPHI.**
  - The municipality asked Lika Trade to confirm Grand Construction's equipment-use agreement. Lika Trade said it covered only one machine, but the bid listed more.
  - OSHP disqualified Grand Construction from 27 Jul 2026 to 26 Jan 2027.
  - This is local to the team's region.
  — [Rajoni, 6 Aug 2026](https://rajoni.org/tenderi-ne-mitrovice-oshp-e-fut-ne-liste-te-zeze-per-gjashte-muaj-kompanine-grand-construction-dyshohet-se-dorezoi-dokument-te-falsifikuar/) [FULL]
- **Trepça hydrated lime tender, €126,840.**
  - The ATK tax certificate listed "loan application" as its purpose and carried the same serial number as another certificate.
  - OSHP found deception and banned SB Construction from 17 Mar to 16 Jun 2025. The company denies forgery.
  — [Kallxo, 3 Apr 2025](https://kallxo.com/gjate/kompania-dyshohet-se-mashtroi-me-vertetimin-per-tatimet-ne-tenderin-e-hapur-nga-trepca-oshp-e-futi-ne-liste-te-zeze/) [FULL]
- **SHSKUK medical equipment, €250k (defibrillators).**
  - SHSKUK excluded Interlab, alleging a forged Comen Medical (China) authorisation.
  - The manufacturer first denied, then confirmed the authorisation was genuine, and OSHP **rejected** the disqualification.
  - This is a cautionary case: an issuer's informal email was wrong, which argues for authoritative, issuer-signed status records.
  — [Veriu.info, 17 Apr 2026](https://veriu.info/falsifikim-ne-tenderin-e-shskuk-se-interlab-perjashtohet-pasi-dorezoi-dokument-te-rreme-nga-prodhuesi-kinez/) [FULL]; [Indeksonline, Interlab reaction](https://indeksonline.net/interlab-reagon-ndaj-lajmit-per-tenderin-e-shskuk-se-mohon-akuzat-per-falsifikim-publikon-vendimin-e-oshp-se/) [SNIPPET]
- **Prizren vocational centre "A."**
  - The centre was not accredited by AKK (National Qualifications Authority). It allegedly issued about 1,679 professional diplomas since 2019, at ~€300 each, for ~€500k in total.
  - 333 diplomas were seized and the owner arrested (allegation).
  - The diplomas were allegedly used for jobs in and outside Kosovo **and "to meet criteria in various procurement procedures"**.
  - The article is undated in the fetched text; the brief says Aug 2026 (lajmi.net).
  — [Telegrafi](https://telegrafi.com/arrestohet-pronari-i-nje-qendre-ne-prizren-dyshohet-se-leshoi-1-679-diploma-false-dhe-perfitoi-rreth-500-mije-euro/) [FULL]
- Other cases seen only as search results:
  - MPJD drivers' uniforms tender blocked again over allegedly fake labels — [Urgjent](https://www.urgjent.com/lajme/pretendime-per-etiketa-te-falsifikuara-e-kepuce-jo-lekure-bllokohet-serish-tenderi-i-mpjd-se-per-shoferet/) [SNIPPET]
  - OSHP report on KEK workplace-risk tender violations — [Kujdestari](https://kujdestari.info/raporti-i-oshp-se-nxjerr-ne-pah-shkelje-serioze-ne-tenderin-e-kek-ut-per-vleresimin-e-rrezikshmerise-ne-vendet-e-punes/) [SNIPPET]
  - Older KSF €8m contract forgery file (2021) — [REL](https://www.evropaelire.org/a/faslifikime-kontrate-ushtria-e-kosoves-/31339092.html) [SNIPPET]
  - Prizren €1.4m tendered with false documents (2021) — [Periskopi](https://periskopi.com/en/2021/4/prizren-tendered-1-4-false-documents-president-haskuka) [SNIPPET]
  - UP €247k tender awarded to a non-compliant company — [D+](https://dplus.org/en/?p=13693) [SNIPPET]

### Inferences
- Suharekë shows the core problem: the issuer's live registry shows only *today's* status, so nobody can prove what it showed on bid deadline day (29 Sep) or award day (16 Oct). The municipality, the complainant and RIGCERT each give a different timeline. A blockchain-anchored version history (each status change versioned with a timestamp) answers exactly that, which makes it a strong demo for the Compellio Registry. Present it as "disputed", not as fraud.

### Gaps
- **Prizren University €650k tender with forged ISO 45001 (Indeksonline, Mar 2026): not found.** Searches returned only older Prizren cases. The team must locate and read the original before citing it.
- I did not find the lajmi.net original or the exact date of the Prizren diploma arrests.
- Neither OSHP's ruling on Suharekë nor RIGCERT's own registry history was available.

## 3. Who would pay or sign a letter of interest, and contact routes

### Takeaway
The natural buyers are contracting authorities (municipal procurement offices) and the **issuers**: certification bodies, the Chamber of Engineers, AKK-accredited training centres. Issuers have a commercial reason, because each forgery or disputed status damages their brand. Public buyers in Kosovo move slowly, so a **letter of interest** from one municipality's procurement office (Mitrovica South is directly affected) plus one issuer is the realistic aim for the 30% of judging about a real user and buyer.

### Cited Findings
- Mitrovica South already verifies manually by writing to third parties (Lika Trade), and went to OSHP. — [Rajoni, 6 Aug 2026](https://rajoni.org/tenderi-ne-mitrovice-oshp-e-fut-ne-liste-te-zeze-per-gjashte-muaj-kompanine-grand-construction-dyshohet-se-dorezoi-dokument-te-falsifikuar/) [FULL]
- Suharekë relies on QR checks of RIGCERT's registry. RIGCERT answers journalists' queries, so it is a reachable issuer. — [Rajoni](https://rajoni.org/tenderi-gjysme-milionesh-te-suharekes-komuna-e-rekomandon-per-kontrate-kompanine-me-certifikata-te-suspenduar-dyshohet-edhe-per-falsifkim-te-dokumenteve/) [FULL]
- D+ recommends integrating e-procurement with OSHP systems and reflecting decisions in real time. Democracy Plus is therefore a likely ally or endorser, though not a payer. — [D+ PRB report](https://dplus.org/wp-content/uploads/2026/08/PRB_Monitoring_Report_ENG.pdf) [FULL]
- AKK (National Qualifications Authority) is the accreditation authority whose absence made the Prizren diplomas invalid. — [Telegrafi](https://telegrafi.com/arrestohet-pronari-i-nje-qendre-ne-prizren-dyshohet-se-leshoi-1-679-diploma-false-dhe-perfitoi-rreth-500-mije-euro/) [FULL]

### Inferences
- Ranking of who would sign:
  1. A municipal procurement office (Mitrovica South or North, Vushtrri, Suharekë), as user plus letter of interest.
  2. A certification body or training centre, as issuer and possible payer through a per-certificate anchoring fee.
  3. KRPP or OSHP, for endorsement or pilot interest only, since payment would need budget and a public procurement.
  4. The Kosovo Chamber of Commerce or American Chamber, for distribution to bidders who want to prove they are clean.
- Bidders themselves may be the easiest early payer: "verified-file badge" for honest SMEs who lose to cheaters.

### Gaps
- No contact details were researched for KRPP, OSHP, the Chamber of Engineers, RIGCERT or the municipal procurement offices. Get them from the official sites (krpp.rks-gov.net, oshp.rks-gov.net, each municipality's "Prokurimi" page). The Mitrovica South procurement office is a walk-in option for UMIB students.
- I found no evidence of any budget line or prior pilot for document verification at KRPP or in municipalities.

## 4. Existing tools and competitors, and the remaining gap

### Takeaway
IAF CertSearch and the issuers' own registries (such as RIGCERT's QR lookup) show **current** status: Active, Suspended, Withdrawn or Expired. I found no evidence they answer "what was the status on date X". Coverage is also limited to accredited ISO certificates. They do not cover training certificates, engineer licences, equipment agreements, manufacturer authorisations or Kosovo tax certificates. The remaining gap is a **dated, tamper-evident status history across all document types in a bid file**, usable as evidence before OSHP.

### Cited Findings
- IAF CertSearch statuses are Active, Suspended, Withdrawn and Expired. The help page says showing all statuses helps users understand "a certificate's history ... over time", but describes no lookup by past date and gives no verifier pricing or API. — [IAF CertSearch support](https://support.iafcertsearch.org/verifiers/getting-started/certificate-verification-guide/understand-the-certification-status) [FULL]
- ISO's guidance on verifying an accredited certification — [ISO help](https://help.iso.org/en/articles/424922-how-to-verify-an-accredited-certification) [SNIPPET]; IAF CertSearch launch pitched as "an end to fake certifications" — [PR Newswire](https://www.prnewswire.com/in/news-releases/an-end-to-fake-certifications-iaf-certsearch-a-single-source-of-truth--864014850.html) [SNIPPET]
- In Suharekë, the registry's current-status design let the parties disagree about past status. — [Urgjent](https://www.urgjent.com/komunat/dyshime-per-certifikata-te-pezulluara-tenderi-i-ndricimit-publik-ne-suhareke-perfundon-ne-oshp/) [FULL]

### Inferences
- The EU ESPD and eCertis systems map *which* evidence each country accepts; they do not verify individual documents. Kosovo is not in the EU systems. This is based on general knowledge, not checked in this research.
- Pitch: "IAF CertSearch tells you today's truth; we tell you the truth on the bid deadline, for every document in the file." To show this with Compellio, model each document as a record whose status changes (issued, suspended, reactivated, withdrawn) become versions. Then add a query: `status_at(record, deadline_date)`.

### Gaps
- I did not check e-prokurimi's features, Kosovo or Balkan startups in this space, or whether RIGCERT or other bodies keep audit logs.
- I did not confirm whether IAF CertSearch has a paid API or a status history for verifiers (try iafcertsearch.org pricing pages).

## 5. Other C1 ideas, briefly assessed

### Takeaway
The tender idea is strong on pain and evidence, and the issue is live (OSHP decisions every month). Its weaknesses are slow public buyers and dependence on issuers to publish status changes. The **AKK-accredited vocational certificates** idea is the strongest alternative, and it ties into the tender idea itself, because fake diplomas were used in procurement. A combined scope, "staff qualification certificates in bid files and job applications", may be the best of both.

### Cited Findings
- **Vocational and professional diplomas (AKK accreditation):** the Prizren case (~1,679 fake diplomas, used for jobs abroad and procurement). The issuer is AKK or the accredited centres, and employers and contracting authorities are the verifiers. — [Telegrafi](https://telegrafi.com/arrestohet-pronari-i-nje-qendre-ne-prizren-dyshohet-se-leshoi-1-679-diploma-false-dhe-perfitoi-rreth-500-mije-euro/) [FULL]
- **Health professional licences:** foreign doctors working in Kosovo without a licence (2023) — [Periskopi](https://periskopi.com/en/2023/5/foreign-doctors-kosovo-license) [SNIPPET]; the Nursing Chamber suspends licences for ethics breaches, so licence *status changes over time* — [Telegrafi](https://telegrafi.com/oda-e-infermiereve-pezullon-dy-licenca-dhe-gjobit-disa-anetare-per-shkelje-te-kodit-etik/) [SNIPPET]; indictment of a Ferizaj man who allegedly posed as a doctor for 8 years — [Telegrafi](https://telegrafi.com/mashtroi-pacientet-se-ishte-mjek-per-8-vjet-radhazi-aktakuze-ndaj-te-dyshuarit-nga-ferizaj/) [SNIPPET]; emigration of health staff (90+ doctors and 192 nurses left in 2025), which drives demand for verifiable credentials abroad — [Telegrafi](https://telegrafi.com/mbi-90-mjeke-dhe-192-infermiere-leshuan-kosoven-me-2025/) [SNIPPET]
- **Driving licences:** arrests for falsifying driving-licence application files — [Telegrafi EN](https://telegrafi.com/en/Police-arrest-three-people-for-falsifying-driver%27s-license-files/) [FULL, undated, after Aug 2025]; Prizren clinic colluding with driving schools on medical certificates (Jan 2024) — [Periskopi](https://periskopi.com/en/2024/1/people-arrested-medical-clinic-prizren-collaborated-autoschools-certificates) [SNIPPET]
- **Language certificates for Germany:** two Kosovo brothers on trial in Germany for allegedly faking language tests (~€1m) (Jun 2024) — [Periskopi](https://periskopi.com/en/2024/6/germany-kosovo-brothers-court-allegedly-1m-euro-counterfeiting-language-tests-customers) [SNIPPET]; Migrando on the consequences of language-certificate fraud — [migrando.de](https://migrando.de/sq/news/recht-gesetze/betrug-bei-sprachzertifikaten-und-leben-in-deutschland-test-welche-folgen-drohen/) [SNIPPET]

### Inferences (brief assessment)
| Idea | Pain evidence | Payer or user | Registry fit (version history) | Risk |
|---|---|---|---|---|
| Tender file check (current) | Strong, 2025-26 cases plus OSHP statistics | Municipal procurement offices (user), issuers and bidders (payer) | Excellent: "status at bid deadline" | Slow public buyers; issuers must feed status |
| AKK vocational certificates | Strong (Prizren 1,679) | Accredited centres, employers, AKK | Good: issue and revoke, accreditation status of the centre on the date issued | AKK buy-in |
| Health licences (Chambers of Doctors, Nurses, Pharmacists) | Medium, mostly older | Chambers, hospitals, German employers | Excellent: suspensions and renewals | Chambers already hold registers |
| Driving licence or medical certificate | Medium | Ministry of Infrastructure or driving schools | Weak to medium | State-owned system; hard to pilot |
| Language certificates (Goethe and others) | Exists, but issuers are foreign | Goethe, telc, which have their own verification | Weak: no local issuer | No Kosovo buyer |

- Recommendation (inference): build the tender check, but widen the documents from "ISO only" to **any third-party document in a bid file**, centred on staff qualification certificates and cooperation or equipment agreements, since those dominate OSHP forgery cases. Use Suharekë (dated status) and Mitrovica South (agreement confirmed by the issuer) as the two demo stories, and aim for a letter of interest from Mitrovica South plus one certification body or accredited training centre.

### Gaps
- I found no 2025-2026 Kosovo cases on engineer licences (Chamber of Engineers), pharmacist licences or ADR certificates, and did not research a payer for these.
- Snippet-only sources should be read in full before the team cites them.
