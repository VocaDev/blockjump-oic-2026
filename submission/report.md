# Diplomark

Review copy for Challenge 1, prepared 12 December 2026. Review with the team and replace the video field after filming.

| Field | Value |
|---|---|
| Challenge | 1 Certifications |
| Team or applicant | BlockChainers |
| Members and roles | Gentian Voca — integration, backend and testing; Flutura Hyseni — issuer workflows, certificates and report; Tringa Hyseni — verification, translations and demo; Arianit Xhafa — Registry client, certificate API and database groundwork |
| Contact email | gentian.voca@umib.net |
| Code repository | https://github.com/VocaDev/blockjump-oic-2026 |
| Demo video | [Add shareable link after filming] |
| Live demo | [Add the Render URL after the deploy, #72 (planned: https://diplomark.onrender.com)] |

## 1. Scope and features

A genuine QR can be copied onto an altered certificate. An employer who follows the link needs to know both whether the award is current and whether the PDF submitted with the application is the file the school issued. Diplomark lets a school keep its own certificate design and give each graduate a printable PDF with a verification code. A graduate or employer can use it without a wallet.

School staff issue one award or a class from a saved design and roster. Diplomark fills in each student’s details, adds a QR and registers each PDF individually. Staff can download the originals together or print a combined copy. For a previously issued PDF, the school can instead register the existing bytes and supply a separate verification link.

Diplomark uses Compellio DCAP.Web v0.0.9. Each school and each certificate has a versioned Tokenised Asset Record linked to a profile. Issuance sends a POST to the Registry. A certificate record contains the issuer reference, programme, claimed issue date, optional expiry, salted holder hash and SHA-256 fingerprint of the PDF. A correction or revocation sends a PUT. Diplomark serializes writes and then reads the version count and checksum back from the contract before reporting success.

The public verifier hashes the downloaded record versions and compares them with the chain. Scanning a QR checks the record. Dropping the original PDF also checks the file. After a correction, an old PDF can still match an earlier version. A changed file can fail to match even when its printed QR opens a genuine record. Expiry and revocation are separate outcomes. If the chain cannot be reached, the verifier reports that it cannot complete the check.

An employer can import CSV, XLSX, DOCX and PDF files. A code found in a CV checks the referenced credential. A certificate PDF can be checked byte for byte. A supplied candidate name is compared with the school’s stored name. A matching name alone cannot identify the person presenting it.

To reproduce the demo, clone the repository and run docker compose up -d --build. Open localhost:3000/login and choose the school or employer demo. The repository includes a blank school design, a ten-student roster and a walkthrough. On the tested application revision, 93 unit tests and 32 local integration tests passed. The optional outage test that stops the chain was skipped. GitHub’s full-stack run also exercised issuance, correction, revocation, employer checks and independent verification of an exported evidence bundle. [Test evidence](https://github.com/VocaDev/blockjump-oic-2026/actions/runs/48952282371) · [Rehearsal files](https://github.com/VocaDev/blockjump-oic-2026/tree/main/docs/demo-files)

## 2. Market potential

Our first users are course administrators who prepare a graduating class and employers who receive certificates with applications. The proposed buyer is a training provider or university. It would pay for issuing, correcting and managing awards while graduates and employers use the public verifier free of charge. Pricing and willingness to pay remain open pilot questions.

Kosovo’s National Qualifications Authority reported verifying and stamping about 8,017 certificates in 2022. This measures activity in accredited vocational certification. Employer inquiries and the addressable market for paid software have yet to be measured. Providers already have alternatives. Tectigon lets a verifier retrieve a certificate using a name and certificate ID. TenTen gives graduates a QR linking to award details. We would ask where staff still handle exceptions, old PDFs or corrections by hand. [AKK annual report, p. 37](https://akkks.rks-gov.net/wp-content/uploads/dokumentet/raportet-vjetore/2022/raporti-vjetor-2022.pdf#page=37) · [Tectigon](https://www.tectigonacademy.com/verify) · [TenTen](https://tenten.academy/certifikata)

On 8 December 2026, UIBM expressed written interest in examining Diplomark and a possible integration for graduates after the competition. This is non-binding. Our first proposed pilot is one cohort with a school administrator and one employer. The team also has direct contacts through a former TecTigon student and a teammate currently taking a course. Neither course has committed to a pilot. We would ask who approves the budget and whether the provider would pay for a second cohort after seeing the results.

## 3. Innovation and impact

A corrected grade provides a useful test. The school issues a new version, and the employer can distinguish an unchanged older PDF from an edited file with no matching fingerprint. If the award is later revoked, a copy of the genuine original still carries a revoked status when checked. School-entered accreditation history can also show whether a school was suspended when a certificate first entered the chain. A diploma imported years later needs separate historical evidence to establish accreditation on its printed date.

In a local rehearsal, one school design produced ten individually registered PDFs in about 41 seconds. Public-network timing and cost remain unmeasured. In a cohort pilot we would record the administrator’s minutes spent preparing the class, the number of manual follow-ups, and whether an employer correctly interprets a current file, a corrected file and a candidate-name mismatch. Those observations would test our expected benefit before any claim of savings or faster hiring.

Personal names, dates of birth and grades stay outside the on-chain record. The demo uses synthetic students and a demo accreditation administrator. One platform wallet writes every Registry record (Compellio API), and every record carries the school’s own signature. A school can hold its own key on its own device (WebCrypto, non-extractable), so the platform cannot forge a certificate for a school that holds its own key; the platform-held mode remains for pilots. An official accreditation feed is future work. A duplicate original upload is detected within the school, while issuing a fresh award for the same student and course remains possible.
