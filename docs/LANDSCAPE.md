# How certificates are protected today (Kosovo + abroad)

Research for [idea #1, the certificate SaaS](IDEA-1-CERTIFICATE-SAAS.md). List of ideas: [PROMISING-IDEAS.md](PROMISING-IDEAS.md). Read 26 Nov 2026.

✅ = page read and checked · ⚠️ = snippet only · ❓ = couldn't confirm.

> **Answer first**
> - **Abroad:** a unique ID or link checked against the issuer's own database; exam bodies use number + date-of-birth lookups; newer platforms sign badges (Open Badges 3.0, EU EDC e-seal); blockchain is an optional extra at Accredible and Hyland.
> - **Kosovo:** paper or PDF with stamp and signature; checks by phone, email or notarised copies; **no central register and no instant check** ✅. UIBM's SMU checks by personal number.
> - **Our gap:** a QR that works on paper, no login or wallet, "valid on that date" with revocation history, issuer-accreditation check, survives the issuer closing, Albanian/English/German. None of the sources read showed these.

## Abroad

| Who | What you get | Anti-forgery | How it's checked |
|---|---|---|---|
| Coursera | PDF + link | verification code | coursera.org/verify/… ⚠️ |
| Udemy | PDF | unique URL + ID | open the URL ⚠️ |
| DataCamp | statement page + PDF | hash link only | open the link ⚠️ |
| Credly (Cisco etc.) | Open Badge | signed metadata | public badge page ⚠️ |
| Goethe / Cambridge / IELTS | paper | number + date of birth | online lookup, Cambridge/IELTS for registered orgs only ⚠️ |

- Weak spots everywhere: one central database (dies with the company), a screenshot can be faked, manual eye-comparison (Goethe), organisations must register (Cambridge, IELTS).
- **Standards:** Open Badges 3.0 (on W3C Verifiable Credentials, issuer-signed, May 2024) ⚠️ · EU European Digital Credentials: mandatory e-seal checked on every view, Europass wallet ⚠️ · Blockcerts: blockchain-anchored, since 2016 ⚠️.

Links: [Coursera](https://blog.coursera.org/the-anatomy-of-a-verified-certificate-shareable) · [Udemy](https://support.udemy.com/hc/articles/14291607637015-Certificates-of-Completion-Frequently-Asked-Questions) · [DataCamp](https://support.datacamp.com/hc/en-us/articles/360005885114) · [Credly/Cisco](https://www.cisco.com/site/us/en/learn/training-certifications/certifications/digital-badges/credly-faq.html) · [Goethe](https://goethe.de/en/spr/prf/gzz.html) (❓ page blocked for the verifier) · [Cambridge](https://www.cambridgeenglish.org/educators-organisations/accept-verify-exams/employers/verify-results-online/) · [IELTS](https://ielts.org/for-organisations/checking-ielts-results-just-got-easier) · [Open Badges 3.0](https://www.imsglobal.org/spec/ob/v3p0) · [EU EDC](https://europass.europa.eu/en/european-digital-credentials-learning) · [Blockcerts paper](https://arxiv.org/pdf/2006.12665)

### Competitors (credential SaaS), prices read 26 Nov 2026

| Vendor | Blockchain | Price |
|---|---|---|
| Accredible | yes | **$45/month** "Launch", 12-month term, 50 recipients ✅ |
| Sertifier | "Blockchain Credentials" feature | free up to 25 people; e.g. **$750/year** for 500 ✅ |
| Certifier | not mentioned | free tier; Professional **$118/month** billed yearly on the card, **$76** in the table on the same page ❓ |
| Credly | not mentioned | no public price ✅ |
| Canvas Credentials / Hyland | Hyland yes (Blockcerts) | quote only ⚠️ |

Links: [Accredible pricing](https://www.accredible.com/pricing) · [Sertifier pricing](https://sertifier.com/pricing/) · [Certifier pricing](https://certifier.io/pricing) · [Credly pricing](https://info.credly.com/pricing) · [Hyland Credentials](https://www.hyland.com/en/solutions/products/hyland-credentials)

**How we differ from Accredible and Sertifier:** paper-first QR for a market that still prints; Albanian; issuer check against AKK accreditation; "valid on that date"; UIBM as a local pilot; priced for small Kosovo providers. We say "built on Compellio Registry", not "better than them".

## Kosovo

- **No central diploma or certificate register or verification service**; people go to notaries for certified copies ✅. A Dec 2025 policy brief (WeBER) recommends a central Ministry registry, "beginning with digital verification and progressing to fully digital credentials" ✅. E-signatures are legal, but "a national authority for this service has not yet been established" ✅. [WeBER brief, Dec 2025](https://weber-new.s3.us-west-2.amazonaws.com/wp-content/uploads/2026/01/20110132/WeBER-Brief-Digitalisation-of-Education-Credentials-Kosovo-Policy-Lab-2.pdf)
- **UIBM:** SMU (`smu.umib.net/VerifyDoc`) verifies by **personal number** (UIBM's coordinator, 26 Nov); it prints a QR on documents (a certificate of enrolment checked 24 Nov).
- **Training centres:** AKK checks only whether the *institution* is accredited, with no register of issued certificates ✅ (checked 26 Nov). Cacttus Education: AKK-accredited, no public certificate check found ⚠️.
- **E-Kosova diploma verification, "free, up to 55 days":** ❓ the Ministry notice now redirects and doesn't say it.
- **Diploma-recognition platform (NARIC)** offline since Mar 2025 after data breaches ✅ (Prishtina Insight).
- **Local competitor:** none found (not "none exist"). Nearest: a planned Ministry registry; an academic paper surveying Kosovo students on blockchain credentials ⚠️ ([i-JOE](https://online-journals.org/index.php/i-joe/article/download/48999/15087/152067)).

### Fraud stories for the demo

1. **KEK, Dec 2024** ✅: a tip from abroad led HR to send the register of **471 candidates** to the issuing schools to check by hand; vocational school "Ismail Dumoshi" (Obiliq) said the documents "were not issued by this institution". One scan would have answered it in seconds. [Periskopi](https://periskopi.com/en/2024/12/competition-scandal-false-diplomas-kek-acknowledges-candidates-applying-forged-diplomas)
2. **Prizren, Aug 2026** ✅: an unaccredited centre allegedly issued ~1,679 vocational diplomas since 2019 at ~€300 each; the owner was arrested. [Lajmi](https://lajmi.net/leshohen-rreth-1679-diploma-per-aftesim-profesional-pa-trajnime-perfitimi-dyshohet-500-mije-euro-arrestohet-pronari-i-qendres-ne-prizren/)
3. **Fake German-language certificates** for visas, Mar 2023 ✅: police list them first among forged visa documents. [Periskopi](https://periskopi.com/en/2023/3/kosovars-counterfeiting-documents-visa-application-languages-frequent-banking-mirrors)

## Region

- **Albania:** e-Albania handles recognition of foreign diplomas; no national register or QR check found ⚠️. The University of Tirana confirms documents on request, for a fee ⚠️.
- **North Macedonia / Serbia:** each faculty verifies its own documents by email in 5-7 working days ⚠️. Serbia's Interior Ministry checks its own documents by record number + control number (the QR only fills the form) ✅ [valid.euprava.gov.rs](https://valid.euprava.gov.rs/).

## Features this says we must have

1. **QR on paper and PDF** that leads to a no-login, no-wallet check page (Albanian / English / German).
2. **"Valid on that date"**: issuance and revocation history anchored on-chain, still checkable if the provider closes.
3. **Issuer check**: was the provider accredited (AKK) when it issued?
4. **Holder match without the personal number**: show the name (the graduate chooses extra fields); the employer matches it with the ID card.
5. **Bulk check** for HR (the KEK case: 471 at once).

## Not confirmed

- Goethe's online check fields (page blocked) · E-Kosova "55 days" · Certifier's real price · how MASHTI school diplomas, professional licences (SCAAK, Chamber of Advocates), language schools and ICT academies protect certificates (nothing found).
