# Z8: Ura vs the big credential platforms, and what makes Kosovo use it (7 Dec 2026)
Marks: ✅ read on the page · ⚠️ search snippet, secondary, or page blocked · ❓ not found / my own reasoning (labelled "mine").
Limit: WebFetch got 403/402 on Koha, Telegrafi, Udemy help and the Cisco forum; those rows are ⚠️. Search is US-only, no Albanian-language sweep.

## 1. How the platforms issue and verify

| Platform | Issue | Verify | Weak spot | Mark |
|---|---|---|---|---|
| Credly (Pearson) | Issuer signs a legal contract first; a revoke call exists (listed by the apis.io aggregator only; Credly's own docs not found) [1] | Real-time online page, linked to Credly data [2]; takes any OB 2.0/3.0 badge [1] | Lives on one vendor; local academies need a contract; does a revoked badge show "revoked" and does the viewer need an account? ❓ not found | ⚠️ |
| Cisco NetAcad | Instructor marks the course complete; course certificate is a training certificate, not a certification [3] | **Public page URLs exist:** `netacad.com/recognitions/verify/<id>` [4]; the one I opened loads but shows only "Cisco Networking Academy" (⚠️); badges on Credly [5]; CCNA etc. at `cisco.com/go/verifycertificate`, which redirects to Certmetrics; that page showed only "Loading", so CCNA coverage is not confirmed (⚠️) [6] | Your premise "no verification URL" is **not confirmed**: I could not open a live page's content, so what it shows (name? revoked?) is ❓ | ⚠️ |
| DataCamp | "Statement of accomplishment" per course, **no assessment** [7]; public URL with a long ID [8] | Employer opens the URL; no verifier tool or revocation mentioned on the FAQ [7] | Self-paced completion proves little; nothing says it can be revoked or shows history | ✅ FAQ / ⚠️ rest |
| Coursera | Verify code on the certificate [9] | `coursera.org/verify/<code>` confirms authenticity and course details; source is a 2013 post, so today's rules ❓ [9] | Account needed to view? ❓ | ✅ (old) |
| Udemy | Certificate URL at top right [10] | Share the URL; a third-party site says there is no ID lookup portal (weak source) | Completion only; "accredited?" answer not read | ⚠️ |
| LinkedIn Learning | Auto-generated once all videos are watched; learner "validates" understanding [11] | No public verification URL found; the "verify" badge on LinkedIn is for workplace/school, not courses [11] | Pure watch-time certificate; shows first completion date only | ⚠️ |
| Accredible | Paid per unique recipient; blockchain-verified option on sale [12] | Vendor page | Vendor-hosted; cost per recipient (plans conflict between sources, so not quoted) | ⚠️ |

Links: [1] [Credly API](https://apis.io/apis/credly/credly-issued-badges-api/) · [2] [Cisco on Credly](https://www.cisco.com/site/us/en/learn/training-certifications/certifications/digital-badges/credly-faq.html) · [3] [Cisco forum, training certificate](https://learningnetwork.cisco.com/s/question/0D53i00000SlgJdCAJ/hi-can-someone-please-explain-to-me-what-is-the-difference-of-both-certificate-i-passed-ccna-rs-in-cisco-network-academy-is-it-official-certification-or-it-is-just-a-training-certificate-thanks-in-advance) · [4] [NetAcad verify page](https://www.netacad.com/recognitions/verify/f913b8a0-61e6-41a4-a5d6-3899810ac0cd) · [5] [Cisco badge on Credly](https://www.credly.com/org/cisco/badge/networking-basics) · [6] [cisco.com/go/verifycertificate](https://www.cisco.com/go/verifycertificate) · [7] [DataCamp FAQ](https://support.datacamp.com/hc/en-us/articles/360037240453-Statements-of-Accomplishment-Frequently-Asked-Questions) · [8] [DataCamp sharing](https://support.datacamp.com/hc/en-us/articles/360005885114) · [9] [Coursera blog, 2 May 2013](https://blog.coursera.org/the-anatomy-of-a-verified-certificate-shareable) · [10] [Udemy help](https://business-support.udemy.com/hc/en-us/sections/4419770156183-Certificates-of-completion) · [11] [LinkedIn Learning](https://www.linkedin.com/help/learning/answer/82974) · [12] [Accredible](https://help.accredible.com/how-much-does-accredible-cost)

### Your six weak points, checked
| Weak point | Evidence | Mark |
|---|---|---|
| Platform dies, badges die | Mozilla retired its Backpack in Aug 2019 and moved users to Badgr, migration optional [13]. Badgr (bought by Instructure Apr 2022 [14]) became Canvas Credentials, then Parchment; free issuer accounts closed after 30 Jun 2025 [15] | ✅ / ✅ / ⚠️ |
| Issuer edits or deletes quietly | Hosted OB badges are revoked by the issuer returning HTTP 410 [16]: the issuer controls the page. Europass says a sealed credential "cannot be modified", errors mean re-issue [17] | ⚠️ / ✅ |
| No revocation history | Credly lists a revoke call (aggregator only, no reason field confirmed) [1]; a public history of changes: not found. Europass page does not mention revocation [17] | ⚠️ / ✅ |
| PDFs are easy to forge | Kosovo cases in section 2 | ✅ |
| Employer needs an account | Coursera, DataCamp, NetAcad use public links; Credly/LinkedIn viewer rules ❓ | ❓ |
| English only; local providers absent | Credly needs a legal contract per issuer [1]; UI languages not checked; no Kosovo academy found on NetAcad pages (UBT Prishtina sells Cisco courses at 230 EUR for one CCNA part [18]) | ❓ / ⚠️ |

Links: [13] [Mozilla blog, 15 Aug 2019](https://www.mozillafoundation.org/en/blog/mozilla-backpack-transitioning-badgr/) · [14] [Instructure press release](https://www.instructure.com/press-release/instructure-acquires-concentric-sky-makers-badgr) · [15] [Certifier on Badgr](https://certifier.io/blog/badgr-badges) · [16] [Mozilla revocation wiki](https://github.com/mozilla/openbadges-backpack/wiki/Revoking-Issued-Badges) · [17] [Europass EDC](https://europass.europa.eu/en/europass-digital-tools/european-digital-credentials-learning) · [18] [UBT Cisco](https://www.ubt-uni.net/en/study/professional-school/trainings/cisco)

### The EU side and Kosovo's wallet
- ✅ Europass EDC: signed with an electronic seal of the institution; editing the file breaks the seal; checks show who sealed it and whether accreditation is valid. Issuer infrastructure is open to any organisation (⚠️ search summary), accreditation is optional and checked against the QDR, rolled out first for universities (⚠️). [Europass](https://europass.europa.eu/en/europass-digital-tools/european-digital-credentials-learning) · [QDR](https://europass.europa.eu/en/stakeholders/qdr/accreditation)
- ❓ Whether a Kosovo private college can issue EDCs: the page says only "contact the institution"; Kosovo is not in the EU system. Mine: assume no.
- ⚠️ EBSI diplomas: pilots and demos (Spain to Belgium); EUDI wallets expected in each EU state by Dec 2026. Not production for Kosovo. [EBSI](https://ec.europa.eu/digital-building-blocks/wikis/display/EBSI/Verifiable+Credentials+Success+Stories)
- ✅ Open Badges 3.0: each badge is digitally signed by the issuer as a W3C Verifiable Credential; revocation is a listed use case (⚠️ summary). Credly's own page says only that OB 3.0 is governed by 1EdTech ✅. [1EdTech](https://www.imsglobal.org/spec/ob/v3p0/impl) · [Credly](https://info.credly.com/product/open-badge-3.0)
- ✅ Kosovo eID platform and wallet: article dated 4 Nov 2026, eID issued "starting Monday" at the seven Civil Registration centres; the wallet "also holds relevant documents", **which ones is not said**; no word on credentials or EU alignment. Pilot app (18 Nov 2025) = authentication, e-signature, e-seal only. So: **no evidence the wallet holds diplomas or certificates.** Do not build on it; QR now, wallet later. [IDTechWire](https://idtechwire.com/kosovo-launches-national-eid-platform-and-digital-wallet/) · [Ministry of Economy](https://me.rks-gov.net/en/blog/ministry-of-economy-begins-first-pilot-phase-of-electronic-identity-eid-provision/)

## 2. Kosovo reality
**Who issues:**
- ✅ Private nursing college: Heimerer College, Pristina, runs a German-standard nursing bachelor (set up 2010); about 200 enrol a year, 100-150 a year want Germany; graduates should get an equivalence certificate if coordinated with the German State Office for Nursing (page dated 25 Aug 2025). [iMOVE](https://www.imove-germany.de/en/Nursing-Training-in-Kosovo.htm)
- ⚠️ Training providers are accredited by the National Qualifications Authority (Law 03/L-060); a 2025 note says it may merge with the VET agency. A public, searchable provider register: ❓ not found. [Cedefop](https://www.cedefop.europa.eu/en/tools/nqfs-online-tool/countries/kosovo-2024)
- ⚠️ Cisco courses at UBT Prishtina and other towns. [UBT](https://www.ubt-uni.net/en/study/professional-school/trainings/cisco)
- ❓ German-language exam centres in Kosovo (Goethe/ÖSD/telc partners): none found by name. The embassy accepts Goethe, ÖSD, TestDaF, telc (⚠️, Tirana memo). [Goethe partner model](https://www.goethe.de/en/m/spr/kup/prf/koo.html)

**Documented fakes:**
| Date | Case | Numbers | Mark |
|---|---|---|---|
| Dec 2019 | Nurse paid 2,000 EUR to skip German B2; embassy then limited exam providers | 1 nurse | ✅ [BIRN](https://tippingpoint.net/will-the-last-doctor-in-kosovo-turn-out-the-lights/) |
| 6 May 2021 | Prizren: diplomas "from a high school" sold for visa files to EU states; all forged; 23 diplomas in a linked Malisheva case | n/a / 23 | ✅ / ⚠️ [Periskopi](https://periskopi.com/en/2021/5/produced-fake-labour-visa-diplomas-suspect-arrested) |
| Date ❓ (not in any snippet) | Prizren vocational centre owner held: 1,679 diplomas since 2019, about 300 EUR each, about 500,000 EUR; 333 seized; used for jobs in and outside Kosovo and in tenders. Suspicion, not a verdict | 1,679 | ⚠️ [Koha](https://www.koha.net/en/kronike/arrestohet-nje-person-dyshohet-se-leshoi-diploma-te-aftesimit-profesional-pa-u-zhvilluar-trajnimet) · [Telegrafi](https://telegrafi.com/arrestohet-pronari-i-nje-qendre-ne-prizren-dyshohet-se-leshoi-1-679-diploma-false-dhe-perfitoi-rreth-500-mije-euro/) |
| 10 Mar 2023 | Kosovo Police: German language certificates are the most forged document | "considerable number" | ✅ [Periskopi](https://periskopi.com/en/2023/3/kosovars-counterfeiting-documents-visa-application-languages-frequent-banking-mirrors) |
| 10 Jun 2024 | Stuttgart trial: two Kosovo brothers, language passes and permits, up to 2,300 EUR each | about 880,000 EUR, >200 cases | ✅ [Periskopi](https://periskopi.com/en/2024/6/germany-kosovo-brothers-court-allegedly-1m-euro-counterfeiting-language-tests-customers) |
| Jan 2024 to Oct 2025 | Driving: clinic and two schools issued papers without checks (Jan 2024); 11 held in "PATENTA" (May 2025); indictment (Oct 2025) | 11 suspects | ⚠️ [Jan 2024](https://periskopi.com/en/2024/1/people-arrested-medical-clinic-prizren-collaborated-autoschools-certificates) · [Oct 2025](https://periskopi.com/en/2025/10/medical-certificates-drivers-license-checking-candidates-charges-people) |
| Nov 2018 | Central Bank official allegedly held a forged degree since 2008 | 1 | ⚠️ [Periskopi](https://periskopi.com/en/2018/11/police-detain-48-hours-bqk-official-forged-diplomas) |

- ✅ Ministry's diploma recognition platform (about 200,000 EUR) worked until March 2025, then went offline over a personal-data flaw; back to manual process (article 13 Nov 2025). Note: this is for foreign diplomas. [Prishtina Insight](https://prishtinainsight.com/kosovos-diploma-recognition-platform-offline-for-months-after-personal-data-breaches-mag/)
- ❓ No forged Kosovo nursing diploma used in Germany found (carried over from P). The "47 of 220 staff" claim in TOP-5: my one search found no source (❓).
- **Lesson (mine):** the biggest cases are issuer-side (a real centre or school issuing papers without training). A hash alone does not stop that. What helps: accreditation on the day, plus a public history.

**What Germany checks today (✅ from P, [BIBB](https://www.bibb.de/dokumente/pdf/Empfehlungen_einzureichende_Dokumente_Pflege_Drittstaaten.pdf)):** apostille proves signature and seal, not content; certified copies only on "justified doubt"; GfG at ZAB checks authenticity, mostly by plausibility and calling the issuer; Westbalkan route needs no recognition outside regulated jobs (nursing, medicine). Kosovo's accreditation agency has online "generate" and "verify confirmation" tools (✅ [KAA 2021](https://akreditimi.rks-gov.net/?p=5628)).

## 3. What makes people in Kosovo use it
| Question | Answer | Mark |
|---|---|---|
| First adopter | A private nursing college whose students already want Germany (Heimerer-type: 100-150 a year) | ✅ need / ❓ contact |
| Why they sign up | Diploma doubted at the German office or by a recruiter; free; no template change | mine |
| Who pays | Not the issuer. Recruiters and agencies pay per bulk check; hospitals paid about 6,000 EUR per nurse to headhunters (2019) | ✅ 2019 / ❓ willingness |
| Second wave | Employers' HR, tender committees (the Prizren case reached tenders), chambers | ⚠️ / ❓ |
- Features that remove friction (mine): free for issuers; stamps a QR on their **existing PDF**, no new template; verifier drops a PDF or scans the QR, no account; Albanian, German, English; shows "valid / changed / revoked" with dates; issuer cannot rewrite, only add a version; a downloadable "evidence bundle" (PDF + record + chain address) that still verifies if we shut down, because the checksum lives on the chain.
- Honest: willingness to pay is untested; no signed letter yet (UIBM career office email of 26 Nov is not a letter, per team notes).

## 4. How we beat the 5 C1 rivals: one angle
**"Valid on the day": issuer status is its own record with history, joined to each certificate by block time.** Rivals (read by the earlier checker, docs/research/I-competitors.md): vertetify has immutable v1 and no accreditation; DiplomaCheck has revoke/history but no accreditation; sequent checks a scan with no versions. Nobody answers "was this centre accredited when it signed?" The Prizren case is close to that question (accreditation status there is ❓, not in any snippet). ✅ gap per their own docs / ⚠️ repos change daily.

## 5. Design on the Registry
| Item | Content | Where |
|---|---|---|
| Issuer TAR | v1 college + accreditation ref; later versions: accredited / suspended / withdrawn, each with a claimed effective date | On-chain checksum; JSON in our DB |
| Credential TAR | v1 = issuer id, salted holder hash, SHA-256 of the PDF, programme; v2 = revoked or corrected + reason | Same |
| Off-chain | PDF, name, birth date, salts, our id-to-TAR index (`find` is substring only) | Our DB |
| Time | Block time of the `Updated` event; no timestamp in the API | Chain |
- Verifier: hash the dropped PDF in the browser, read the record, hash it, compare with `getChecksum(version)` on the contract, then compare `docHash`. Trusts neither us nor Compellio. (docs/REGISTRY.md)
- **30-second demo:** 0-8 s green: nurse diploma, sealed, "issuer accredited on that date". 8-16 s change one grade in the PDF: red, hash mismatch. 16-24 s the college quietly files a new grade: amber "changed 3 days after issue", v1 still readable. 24-30 s a diploma from a withdrawn-accreditation centre: hash matches, **red anyway**.
- **Honest limit:** one local wallet signs everything, so "who issued" is enforced by our app; the regulator signature in the demo is ours (test a second instance with its own key). The chain cannot tell if the first record is true, and an accredited issuer can still lie. Local block times prove nothing; film on Shadownet. ✅ docs/REGISTRY.md

| Score (1-5) | WOW | Demand | Ease | C1 fit |
|---|---|---|---|---|
| Ura + "valid on the day" | 4 | 3 | 4 | 5 |
| For comparison (TOP-5, PROMISING) | OraZero 4, cold chain 4 | 5, 4 | 3, 3 | n/a, C2 fit 3 |
Non-bank buyers: recruiters and agencies, private colleges, HR departments, tender committees, chambers.

## 6. Verdict
1. Ura is stronger than before: fresh Kosovo evidence (the Prizren centre, tenders) and a gap the rivals lack; it is also the **easiest and best-fitting** build (C1 fit 5).
2. It is still crowded (5 rivals, vertetify has a video and report), the market is narrow, and no buyer has said yes.
3. Bring it back as **#3 behind OraZero**, not above it; choose Ura over the cold chain only if a college or recruiter answers by Wed 9 Dec.
