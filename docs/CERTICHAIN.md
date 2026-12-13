# CertiChain (C1)

**Slogan:** *Trust Every Credential. Verify in Seconds.*

Status: ⚪ new idea (7 December 2026), not yet discussed in the team. Row #44 in [ALL-IDEAS.md](ALL-IDEAS.md).

> Note: CertiChain covers the same area as **Ura** (#1, [IDEA-1-CERTIFICATE-SAAS.md](IDEA-1-CERTIFICATE-SAAS.md)). The team needs to decide whether to merge them or keep CertiChain as a separate version.

Marks: ✅ the source page or file was read · ⚠️ search summary only · ❓ not confirmed (as in the whole repo). Fraud cases are allegations unless stated otherwise.

## Concept

A digital platform for **issuing, storing and verifying** academic diplomas and certificates using blockchain.

## The problem we solve

Picture this:

- A student applies for a job in Germany and submits a certificate issued by a university in Kosovo.
- The employer has to contact the university to check whether the document is authentic.
- This can take time and leaves room for forged documents.

### Cases from Kosovo (with sources)

The sources come from [LANDSCAPE.md](LANDSCAPE.md), where the team had already read them.

- **There is no central register** of diplomas or certificates and no verification service; people go to a notary for certified copies ✅. A WeBER policy brief (December 2025) recommends that the Ministry create a central register, "starting with digital verification" ✅. [WeBER brief](https://weber-new.s3.us-west-2.amazonaws.com/wp-content/uploads/2026/01/20110132/WeBER-Brief-Digitalisation-of-Education-Credentials-Kosovo-Policy-Lab-2.pdf)
- **The diploma recognition platform (NARIC)** has been out of service since March 2025, after a data leak ✅ (Prishtina Insight).
- **KEK, December 2024** ✅: HR sent the list of **471 candidates** to the issuing schools to be checked by hand; one vocational school said the documents "were not issued by this institution". With one scan, the answer would come in seconds. [Periskopi](https://periskopi.com/en/2024/12/competition-scandal-false-diplomas-kek-acknowledges-candidates-applying-forged-diplomas)
- **Prizren, August 2026** ✅: an unaccredited centre is suspected of issuing about **1,679 vocational diplomas** since 2019, at about €300 each; the owner was arrested. [Lajmi](https://lajmi.net/leshohen-rreth-1679-diploma-per-aftesim-profesional-pa-trajnime-perfitimi-dyshohet-500-mije-euro-arrestohet-pronari-i-qendres-ne-prizren/)
- **Germany and visas, March 2023** ✅: forged German language certificates top the police list of forged documents used for visas. This ties the "student applying in Germany" scenario directly to a real problem. [Periskopi](https://periskopi.com/en/2023/3/kosovars-counterfeiting-documents-visa-application-languages-frequent-banking-mirrors)

## Our solution

1. The **university** issues the digital certificate and registers it through the **Compellio Registry API**.
2. **CertiChain** generates a digital document with a unique identifier and a **QR code**.
3. The **employer** scans the QR code and checks the certificate's validity.
4. **Verification result:** **Verified**: the data matches the authentic record.

**Privacy:** personal data is not published directly on the blockchain. We register an identifier and the document's **hash**, while the document itself is stored in a controlled way.

## Technology

We do not need to build a blockchain from scratch. Compellio gives us the Registry API and a local test blockchain.

### Proposed architecture

```
React + Vite (Frontend)
  Dashboard, forms, QR code, verification
        │
        ▼
Node.js + Express (Backend)
  Validation, authentication, communication with the API
        │
        ▼
Compellio Registry API
  Creating and verifying Tokenised Asset Records (TAR)
        │
        ▼
Blockchain: Local Test Chain
  Checksum stored through smart contracts
```

| Technology | Use |
|---|---|
| React + Vite | Interface |
| Tailwind CSS | Design |
| Node.js + Express | Backend |
| Compellio Registry API | Registering certificates |
| Docker Desktop | Running the local blockchain |
| QR Code | Quick verification |
| GitHub | Code and collaboration |

**Technical note:** Compellio stores the JSON off the blockchain and puts its hash in a smart contract. This lets us verify integrity without publishing personal documents on the blockchain. Registry details: [REGISTRY.md](REGISTRY.md).

**Technical documentation:**

- Compellio Registry API (GitHub)
- Compellio Asset Explorer
- Official documentation and the competition guides

## Prototype features

Two main parts: **University Dashboard** and **Public Verification Portal**.

### University Dashboard (Issuer)

- Registering certificates.
- Adding the student's and institution's names.
- Generating the unique identifier.
- Registering in Compellio.
- Showing history and status.
- Revoking certificates.

### Public Verification Portal (Verifier)

- Scanning the QR code.
- Searching by certificate ID.
- Checking the record on the blockchain.
- Checking the document's integrity.
- Showing the status: **Valid**, **Revoked** or **Invalid**.

## What sets it apart: Revocation & Version History

If a university revokes a certificate, the old version stays readable, but checking the current status shows that the certificate is **revoked**. This matches Compellio's versioning model.

## How we use the Compellio Registry

Details and sources: [REGISTRY.md](REGISTRY.md). A **TAR** is a record (one smart contract each); every new **version** stores its own checksum on the chain.

| Record (TAR) | Versions | Personal data |
|---|---|---|
| `ISSUER`: one for each university or institution | active → suspended → restored | contacts stay in our application |
| `CERT`: one for each certificate | issued (`POST`) → corrected (`PUT`) → revoked (`PUT`) | name, personal number and grade as salted fingerprints, not as text |

- **Verification:** the public page computes the SHA-256 of the JSON and compares it with `getChecksum(version)` read directly from the record's contract. The verifier does not have to trust us or Compellio.
- **Revocation = a new version with `PUT`**, not `DELETE`. Old versions are read with `GET /version/<id>:<n>`.
- **Time:** the API gives no timestamp; the time is taken from the block of the `Updated` event on the chain ✅.

### Limits of the local Registry (per [REGISTRY.md](REGISTRY.md), to be tested on day one)

- **The port is 6060**, not 8080 as the guide says (v0.0.9) ✅.
- **Hidden fields (`sd`) and `DELETE` do not work locally**: we handle privacy ourselves (salted fingerprints) and do not demonstrate deletion.
- **`find` searches for a substring in the whole JSON** (`CERT-1` also finds `CERT-10`): we search by ID and keep our own index ⚠️.
- **The checksum is the SHA-256 of the JSON exactly as sent**, not JCS: we send canonical JSON ourselves ✅.
- **`PUT` can return 201 even when the chain write fails**: after every write we read `totalVersions()` and `getChecksum()` and compare them ⚠️.
- **One write at a time**: writes are queued.
- **One wallet signs everything locally**: "who issued it" is guaranteed by our application; we say this openly in the report.
- **Demo video on Shadownet** (public testnet), because we control block times on the local chain and they prove nothing to an outsider ⚠️.

## Why blockchain (for a sceptical jury)

There are many issuers (universities, private centres, language schools) and no shared register. An ordinary database that we run only moves the trust to us. With checksums on the chain, **not even we can quietly change or backdate a certificate**, and the proof remains even if the issuer (or we) shut down.

## Who uses it and who pays (30% of the points)

- **Issuers pay** (per certificate or monthly): they gain credibility and save the time spent on verification calls. **Verification is free** for employers, HR, embassies and schools.
- **Pilot:** UIBM. The UIBM coordinator, after consulting the student office, called the diplomas "very relevant and necessary" and offered cooperation (26 November). This is the team's contact, from the Ura card ([PROMISING-IDEAS.md](PROMISING-IDEAS.md)).
- **Verifying user:** KEK (471 candidates checked by hand) and employers abroad.
- **Next step:** a letter of interest from UIBM by 10 December; 2-3 private providers (a language school, an ICT academy) for a second letter.

## Competitors

- **Global:** Accredible ($45/month, with blockchain) ✅, Sertifier (free up to 25, $750/year for 500) ✅. No local competitor was found ([LANDSCAPE.md](LANDSCAPE.md)).
- **In the competition (C1 has 5 public repos, the most crowded challenge)**, per [COMPETITORS-6-DEC.md](COMPETITORS-6-DEC.md):
  - `ertihoxha5/vertetify`: the most complete, but **no `PUT`, no revocation and no versions** in the Registry.
  - `donjetajashari05/blockjump-verifiable-diplomas`: has `PUT` and history, but no buyer and no tests.
  - `ethanhunthere/sequent` and `albiosbeqiraj-cmd/fiek-verify`: no revocation, or only a skeleton.
- **Our advantage:** revocation with version history, a QR that works on paper, a login-free verification page in Albanian / English / German, and a real pilot (UIBM).

## Honest limits

- An accredited but dishonest issuer can certify someone who never attended the course; the registry proves *who* issued it and *when*, not that the person earned it.
- C1 is the most crowded challenge (5 rivals), so we have to show something others do not have: revocation and "valid on date X".

## Comparison with Ura (#1)

| | CertiChain | Ura |
|---|---|---|
| Issuers | universities | universities + courses, academies, language schools |
| Statuses | Valid · Revoked · Invalid | valid · forged · revoked · backdated |
| Accreditation check | no | yes ("accredited on that date?") |
| Bulk check for HR | no | yes (the KEK case) |
| Detailed architecture (React, Express, Docker) | yes | not yet |

**Proposal:** CertiChain's architecture and Issuer / Verifier split could become Ura's technical base, or CertiChain stays a simpler version (university diplomas only) if the team chooses C1. The decision is the team's.
