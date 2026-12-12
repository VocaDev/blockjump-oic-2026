# Z17: How Kosovo courses issue and verify certificates today (11 Dec 2026)
Marks: ✅ checked on the page (opened it) · ⚠️ search snippet, provider's own claim, or page partly unreadable · ❓ not found / blocked.
Limits: AKK decisions are scanned images, so I read only 1 (QAP Prishtinë). Search is title-only on AKK. Only the first 5 rows of providers are fully read.

## 1. The official layer

| Body / source | What exists | Public? Searchable? Dates? | Mark |
|---|---|---|---|
| AKK (NQA), accredited-institutions register [1] | New register page with filters: status valid/expired, municipality, NQF level, free text | Searchable UI, **but 0 records**, also with status "all"; "last synced 11 Dec 2026 07:17"; municipality and level lists empty; "published for information, the decision stays authoritative" | ✅ |
| AKK, qualifications register [2] | Page says a platform lets you search qualification title, level, other data | No link to the platform on the page; no dates mentioned | ✅ |
| AKK, "Publikimet" [3] | 1,120 documents; 82 in 2026; type "Vendim i KD" = Governing Board decision per institution (e.g. QAP x7, Star Plus Academy, ATC, UBT) | Per-institution PDF; the date column shows **year only**; PDFs are **scanned images** (no text to read by machine) | ✅ |
| One decision opened [4] (QAP Prishtinë) | Dated 08.10.2026; accredits QAP to run prior-learning recognition for "Automekanik" level III; cites Law 03/L-060 and the 2019 prior-learning instruction | Validity period not seen in the pages I viewed | ✅ |
| AKA/KAA list of accredited programmes [6][7] | 2026/27 list, published 13 Jul 2026, 17-page text PDF: institution, programme, campus, level, ECTS, quota, **valid-until date** (e.g. 30-Sep-2029) | Public, but a PDF (no search, no API); has "until", no "from" | ✅ |
| AKA confirmation check [8][9] | Since Aug 2021 e-confirmations of accreditation; verify form asks for "Document ID" | Public form; what it returns I did not test | ✅ page / ⚠️ output |
| MASHT / eKosova [10] | Education services list. Free "verify diploma" e-service only for North Mitrovica University and Serbian-language secondary schools. Fee services: "verification of public and private school documents", "verification of various documents" | Fee amounts and processing time not found | ⚠️ (seen in a browser only; not confirmed by a second fetch) / ❓ fee, time |
| NARIC Kosovo (foreign diplomas) [12] | Online recognition platform, cost ~€200k | **Offline since March 2025** after a data breach; back to paper (BIRN, 13 Nov 2025); status in Dec 2026 not checked | ✅ (Nov 2025) / ❓ now |

**Law (✅ read, Albanian text) [11]:** Law 03/L-060 on National Qualifications.
- Art. 15(1)(4): AKK keeps the database of qualifications **and of certificates and diplomas issued**.
- Art. 15(2): certificates carry AKK's seal, the qualification title and its NQF level.
- Art. 16 and 17(1)(5-6): only AKK-accredited institutions award certificates; they must **report issued certificates to AKK**.
- Arts. 18-19: monitoring, and withdrawal of accreditation.
- Missing: no duty to publish lists, no QR or verification rule, no certificate validity period. ✅ (not in the text)
- Instructions: 09/2019 (prior learning) ✅ cited in the QAP decision; 35/2014 (validation and accreditation) ⚠️ via Cedefop snippet; 12/2018 (recognition of foreign diplomas) ⚠️ snippet. No instruction on certificate format or a public certificate registry found ❓.
- AKK may merge with the VET agency (AVETAE); drafting was on in June 2025 ⚠️ [13].

## 2. What real providers do

| Provider | Issues / verify | AKK status (decisions on AKK site) | Seen where | Mark |
|---|---|---|---|---|
| Cacttus Education | 2-year diplomas "Akredituar nga MASHT" on homepage; short trainings "certificate of completion" (search snippet). No verify link or QR seen on the homepage | Decisions 2015, 2016, 2017, 2025 [5] | Own site [14] + AKK | ✅ accreditation / ❓ verify |
| Probit Academy | "Official certificate"; site says "accredited by the National Qualifications Authority", "official value, recognised abroad". No verify or QR mentioned | Decisions 2024 (two) [5] | Own site [15][16] + AKK | ✅ claim / ❓ verify |
| Beetroot Academy Kosovo (Kutia) | Course pages say nothing on certificates | Decisions 2022 and 2026 [5] | Own site [17] + AKK | ✅ |
| ICK | "Certificate of Completion" with 80% attendance + 20% final project; no verify/QR on the page | No decision found by name (title search) | Own course page [18] | ✅ page / ⚠️ AKK |
| UBT (college, Cisco courses) | IoT course €230 "includes certification"; issuer not named; no verify page | Several decisions incl. one in 2026 (UBT college) [5] | Own page [19] | ✅ / ❓ |
| Britannica ELT (language school) | Not read | Decisions 2014 to 2026 (7 hits) [5] | AKK only | ✅ AKK |
| QAP (7 public training centres) | Not read | Decisions Oct 2026 for prior-learning accreditation [3][4] | AKK only | ✅ AKK |
| Digital School (kids coding) | Claims curricula "validated and accredited by MASHT"; "Junior Programmer" certificates | No decision found (title) | STIKK member profile [20] | ⚠️ |
| BONEVET | Non-profit, non-formal education; UP signed an MoU Apr 2025; certificates not checked | No decision found (title) | Search snippets [21] | ⚠️ |
| Cisco NetAcad academies | Open Institute Prishtina has a NetAcad academy page; certificate checks sit with Cisco (see Z8) | n/a | netacad.com [22] | ⚠️ |
| UP and UMIB (public universities) | No public verification page found; UP master's call asks a notarised original diploma, faculty staff check it. UMIB re-accredited 2023-2026 | On the AKA list | Snippets [23][24] | ⚠️ / ❓ |
| Gov "ICT for Growth" programme | Ministry hands out certificates to 100s of trainees per round (272 in 2023) | n/a | me.rks-gov.net [25] | ⚠️ |

- Not found anywhere (my search, title-level): Credly or Accredible issuers in Kosovo ❓; Kutia, Jakamo (no hits at all) ❓.
- The first search did not establish how these schools handle verification. A follow-up identified live lookup services at Tectigon, TenTen and KITC. See the [course-provider findings and pilot questions](kosovo-course-providers.md).

## 3. Pain evidence

| Case | Fact | Source | Mark |
|---|---|---|---|
| Vocational diploma mill, Prizren (18 Aug 2026) | Owner (initials only) suspected of issuing diplomas without training; **1,679 diplomas since 2019, ~€300 each, ~€500k**; the centre was **not accredited by AKK**; used for jobs and tenders; tip came from an NGO | [26] Koha, [26b] Telegrafi (search snippet; Koha page blocked to fetch tools, Telegrafi paywalled; not confirmed on a second page I could open) | ⚠️ |
| State energy company hiring (Nov 2024 to Jan 2025) | HR sent a list of **471 candidates** to every issuing school to confirm; schools "all responded"; 47 of 220 hires allegedly forged vocational diplomas (outlet's figure); no duration stated | [27][28] | ✅ page / ⚠️ 47 |
| Fake medical doctorate (Feb 2019) | Degree from a parallel northern institution not recognised by Kosovo, used to work as a surgeon in Romania; found by press, not by a check | [29] | ✅ |
| Verification only for private colleges | A 2011 Higher Education Law-era procedure verifies documents from private providers only (a thesis calls it unequal) | [30] | ⚠️ abstract |
| Diaspora and abroad | NARIC platform offline since Mar 2025; Kosovo NARIC states a goal to join ENIC-NARIC (so not a member as far as I can tell); Czech visit report: Kosovo diplomas accepted "on trust" | [12][31][32] | ✅ / ⚠️ / ⚠️ |

- Cost and time: the KEK article gives no duration ❓; eKosova fee amounts not found ❓.

## 4. What this means for us (5 bullets)
1. **No digital verification exists for courses** ✅. Today's check is a letter, a phone call, or a paid MASHT stamp. Our competitor is "phone the school", not a product.
2. **The AKK register cannot be our "accredited on the day" source yet** ✅: it shows 0 records, and the real decisions are scanned PDFs with year-only dates. Plug-in plan: we enter issuer accreditation ourselves from the decision PDF (issuer uploads it, we record from/until), and show AKK as "claimed, to be matched".
3. **Law gives us the hook** ✅: Art. 15(1)(4) and 17(1)(6) already say AKK keeps a database of issued certificates and issuers must report them. Pitch Ura as the working version of what the law asks and nobody built; AKK is a natural partner or pilot, and an AKK email is worth sending (❓ no answer yet).
4. **The Prizren case is our demo line** ⚠️: 1,679 certificates from an unaccredited centre. "Valid on the day" would have flagged them at once, because the issuer was never on any list.
5. **First 3 pilot issuers:** (1) Probit Academy, AKK decisions 2024 and it markets "official value"; (2) Cacttus Education, AKK decisions since 2015, MASHT diplomas plus short trainings; (3) Beetroot Academy Kosovo (Kutia), decisions 2022/2026, runs an LMS. Wildcard: ICK (huge volume, ~11,000 trainees on its homepage ✅, no AKK decision found, so it shows the unaccredited path). Contact status: none made.

## Links
[1] https://akkks.rks-gov.net/sigurimi-i-cilesise/akreditimi/institucionet-e-akredituara/
[2] https://akkks.rks-gov.net/korniza/rkk-regjistri/
[3] https://akkks.rks-gov.net/publications/
[4] https://akkks.rks-gov.net/wp-content/uploads/dokumentet/vendimet-e-kd/2026/01-953-vendimi-i-kd-qap-prishtine.pdf
[5] https://akkks.rks-gov.net/publications/?view=table&doc_q=Cacttus (swap the word: Probit, Beetroot, Britannica, UBT)
[6] https://akreditimi.rks-gov.net/kaa-publishes-the-2026-2027-list-of-accredited-programmes/
[7] https://akreditimi.rks-gov.net/wp-content/uploads/Tabela-Programet-E-Akredituara-2026-V4.pdf
[8] https://akreditimi.rks-gov.net/verifiko-konfirmimin/
[9] https://akreditimi.rks-gov.net/funded-by-the-us-embassy-kaa-digitizes-the-issuance-of-accreditation-confirmations/
[10] https://rks-gov.net/Service/5
[11] https://gzk.rks-gov.net/ActDocumentDetail.aspx?ActID=2606
[12] https://prishtinainsight.com/kosovos-diploma-recognition-platform-offline-for-months-after-personal-data-breaches-mag/
[13] https://www.cedefop.europa.eu/en/print/pdf/node/138907
[14] https://cacttus.education/
[15] https://probitacademy.com/events/grupet-e-reja-kids/
[16] https://vera.probitacademy.com/
[17] https://xk.beetroot.academy/
[18] https://ickosovo.com/training/courses/cyber-unity-cyber-security-training
[19] https://www.ubt-uni.net/en/study/professional-school/trainings/cisco/iot-fundamentals/
[20] https://stikk.org/en/members/shkolladigjitale/
[21] https://upnew.uni-pr.edu/en/news/university-of-pristina-signs-memorandum-of-understanding-with-the-bonevet
[22] https://www.netacad.com/academy/13668
[23] https://uni-pr.edu/page.aspx?id=2%2C52
[24] https://www.umib.net/en/?p=44305
[25] https://me.rks-gov.net/en/blog/272-young-persons-certified-in-digital-skills/
[26] https://www.koha.net/en/kronike/arrestohet-nje-person-dyshohet-se-leshoi-diploma-te-aftesimit-profesional-pa-u-zhvilluar-trajnimet
[26b] https://telegrafi.com/arrestohet-pronari-i-nje-qendre-ne-prizren-dyshohet-se-leshoi-1-679-diploma-false-dhe-perfitoi-rreth-500-mije-euro/
[27] https://periskopi.com/en/2024/12/competition-scandal-false-diplomas-kek-acknowledges-candidates-applying-forged-diplomas
[28] https://periskopi.com/en/2025/1/150-directors-village-47-false-diplomas-accession-220-employees-kek
[29] https://periskopi.com/en/2019/2/pristina-university-issued-fake-doctorate-italian-surgeon-wear-gloves
[30] https://repository.rit.edu/theses/8069
[31] https://akreditimi.rks-gov.net/wp-content/uploads/Prezantim-nga-Drejtoresha-e-NARIC-Kosova-Zj.-Kumrije-Gagica.pdf
[32] https://akreditimi.rks-gov.net/kosovo-accreditation-agency-and-naric-center-conduct-a-study-visit-to-the-czech-republic
