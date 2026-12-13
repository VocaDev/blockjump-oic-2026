# Diplomark

| Field | Value |
|---|---|
| Challenge | 1 Certifications |
| Team or applicant | BlockChainers |
| Members and roles | Gentian Voca — integration, backend and testing; Flutura Hyseni — issuer workflows, certificates and report; Tringa Hyseni — verification, translations and demo; Arianit Xhafa — Registry client, certificate API and database groundwork |
| Contact email | gentian.voca@umib.net |
| Code repository | https://github.com/VocaDev/blockjump-oic-2026 |
| Demo video | https://youtu.be/7kPXboXQRMQ |
| Live demo | https://diplomark.onrender.com — runs on Etherlink Shadownet (a Tezos layer-2 test network); its public explorer, https://shadownet.explorer.etherlink.com, shows the transaction that wrote each certificate (the free host sleeps, so the first visit can take a minute) |

## 1. Scope and features

A QR code can be copied onto an altered certificate, and a code lookup on a school's website only says that the code exists. An employer needs two answers: is the award still current, and is the PDF in the application the exact file the school issued? Diplomark lets a school keep its own certificate design and gives each graduate a PDF with a QR and a code (`DPM-XXXX-XXXX`; codes from our earlier name, `URA-`, still verify). Graduates and employers need no wallet and no account.

![Architecture](report-figure.png)

**How it uses the Compellio Registry (DCAP.Web v0.0.9).** Every record is a Tokenised Asset Record (TAR) written through the Registry API, linked to an `@context` profile.

| Step | Registry call | What we check on the chain |
|---|---|---|
| School registered or suspended | POST, then PUT (new version) of the ISSUER TAR: status, accreditation history, public key | `totalVersions` and `getChecksum` read back |
| Certificate issued | POST of a CERT TAR: issuer, programme, issue date, optional expiry, salted holder hash, SHA-256 of the PDF, the school's signature | same read-back; a 201 alone is never success |
| Revoke or correct | PUT, a new version; older versions stay readable | same read-back |
| Check | Registry GET at write time; at check time the record bytes come from our index of versions already read back and confirmed | the browser recomputes SHA-256 and compares it with `getChecksum` read from the public chain |

Writes are serialised. One team wallet deploys and owns every TAR contract, and the verifier accepts only that wallet's address, fixed in the code per chain. A school's authority comes from its ES256 signature, checked against the key in its ISSUER TAR. In the hosted demo the school keys are held by the platform (pilot mode); a school can instead hold a non-extractable key on its own device. The public check at `/v` needs no login and gives six verdicts: valid, changed, revoked, expired, forged, and issuer not accredited on the day. Accreditation is judged at block time: the school's status is taken from the last ISSUER version recorded at or before the certificate's first version, so a later suspension does not invalidate older awards. After a correction an old PDF still matches its earlier version and shows amber. A changed file fails even when its QR opens a genuine record. If the chain cannot be reached the page says the check cannot be completed. It never shows green.

**What a user can do.** Schools issue one award or a class from a saved design, or register PDFs they already issued, unchanged, in bulk. A school proves its website domain with a code sent to an address on that domain (a guard against shared domains such as co.uk and edu.al, and against free mailboxes). Each school signs every certificate with its own ECDSA P-256 key, published as a version of its ISSUER TAR; the browser checks it as a fifth fact. The key is either held by the platform (pilot mode) or created in the school's browser as non-extractable. A public school page lists its status. Every `/v` page offers the evidence bundle as a download (Advanced panel); `node scripts/verify-bundle.mjs FILE --rpc URL` rechecks it with only a public chain endpoint, without Diplomark, Postgres or the Registry. Employers check a whole hiring round from an Excel, Word or PDF file (and .csv): a verdict, a reason and a name match per row, saved checks and an activity log. The browser reads the public chain RPC directly, not our server (our `/api/rpc` pass-through is only a fallback, and the page says so when it is used). Graduates get an "Add to LinkedIn" link that carries no name. "Try to fake it" lets a visitor change a verified record in the browser and watch its fingerprint stop matching the chain. Sign-in attempts are capped per email and address. The interface is in Albanian and English (a German translation is prepared).

**Run and evidence.** One `docker compose up -d --build` starts a local Anvil chain, the Registry, Postgres and the app, and seeds demo data. The same code targets Etherlink Shadownet through the compose override and `NEXT_PUBLIC_RPC_URL`; the live demo runs there (the app's RPC proxy answers chain id 127823). **Shadownet run, 13 December 2026:** the live seed wrote 3 ISSUER TARs, 2 profile TARs and 7 CERT TARs, plus correction, revocation and suspension versions, all on chain 127823. Example: the ISS-A issuer record `urn:tar:eip155.127823:0xf7f1e713b61862b1ee1c517e93d1fa650eceb9fa` ([explorer](https://shadownet.explorer.etherlink.com/address/0xf7f1e713b61862b1ee1c517e93d1fa650eceb9fa)). A new certificate takes about 10–15 seconds end to end, including the chain read-back (two live measurements on 13 December: 10 s and 14 s). Each new TAR costs about 0.0376 XTZ in testnet fees on the explorer; a new version of an existing record, about 0.0008 XTZ. The organiser's Registry sometimes reports a failed contract deployment although the transaction landed; we saw this once during seeding, and the app now retries this safely (merged). CI on commit 3e63d41 passed 377 unit tests and 43 integration tests against the running stack; one optional test, which stops the chain, is skipped. A fresh clone passes the same 377 unit tests with `npx vitest run`.

**Where to see each claim.**

| Claim | Where to see it |
|---|---|
| Chain read-back after every write; a 201 alone is not success | `web/lib/registry/client.ts`, `registry.int.test.ts` |
| Browser recomputes SHA-256 and compares it with `getChecksum` | any `/v/<code>` page, Advanced panel; `web/lib/verify/` |
| Six verdicts; accreditation judged at block time | `web/lib/verify/verify.test.ts`; the seeded certificates printed by `docker compose logs seed` |
| Issue, revoke, correct, employer check | `scripts/story.test.mjs` (the six-step demo story) |
| Never green when the chain is down or a record fails to load | `verify.test.ts`, "errors are never green" |
| School signatures and key custody | `web/lib/certs/school-key.int.test.ts` |

> **How to verify our claims.**
> `git clone https://github.com/VocaDev/blockjump-oic-2026.git` · `docker compose up -d --build` · `docker compose logs seed` (demo codes and the verdict each must show) · `node scripts/smoke.mjs && node scripts/story.test.mjs` · `cd web && npm ci && npx vitest run`.
> Open `http://localhost:3000/login`, choose the school or employer demo. Test run: https://github.com/VocaDev/blockjump-oic-2026/actions/runs/49110850731

## 2. Market potential

**Who checks.** Employers and institutions check certificates by hand today. Kosovo's energy utility (KEK) sent 471 candidates to schools to be checked one by one in a hiring competition ([Periskopi, December 2024](https://periskopi.com/en/2024/12/competition-scandal-false-diplomas-kek-acknowledges-candidates-applying-forged-diplomas)). The National Qualifications Authority (AKK) reported verifying and stamping about 8,017 certificates in 2022 ([annual report 2022, p. 37](https://akkks.rks-gov.net/wp-content/uploads/dokumentet/raportet-vjetore/2022/raporti-vjetor-2022.pdf#page=37)). Checkers use Diplomark free of charge. They are also the reason a school joins.

**Who pays.** Schools and training providers, who pay to issue and manage awards. Our assumption, untested: the first 250 certificates a year free, then about EUR 0.50–1 per certificate or about EUR 20 a month. For comparison, vendors' own price pages (2026) list [Certifier](https://certifier.io/pricing) with 250 free recipients a year and [Accredible](https://www.accredible.com/pricing) from USD 45 a month for 50 recipients. No school has agreed to pay yet.

**What exists today.** Most Kosovo providers we checked publish no way to verify a certificate. The few that do (e.g. TenTen, Infotech, TecTigon) look up a code or let the holder download the school's copy; none we could open checks the file a candidate hands over. Diplomark checks that file and puts every school in one place.

**How we reach them.** The University "Isa Boletini" in Mitrovica (UIBM) wrote on 8 December 2026 that it is interested in examining Diplomark and a possible integration for its graduates after the competition (email of 8 Dec 2026, non-binding, available to the jury on request). We prepared outreach to course providers; the one written expression of interest so far is the UIBM email of 8 December (non-binding). AKK is the institutional partner we would approach next. Kosovo is the pilot market, the Western Balkans the next one. The first pilot is one cohort with a school administrator and one employer.

## 3. Innovation and impact

- **It checks the file, not just the code.** A forger can copy a real code onto an edited PDF. Diplomark reports that this exact file was, or was not, the one registered, and compares a supplied candidate name with the school's record separately.
- **One place for every school.** An employer drops a hiring round's CVs and certificates into one upload instead of writing to each school.
- **Nobody can quietly rewrite a record.** A correction or revocation is a new dated version and the old one stays readable. For a school that holds its own key the platform cannot forge a certificate; it could publish a new key, which shows publicly as a new ISSUER version.
- **No wallets or accounts for students and employers.** Names, dates of birth and grades never go on the chain; a certificate holds a salted hash, and a test fails if any TAR carries a name, date of birth or grade (`web/lib/tar/leaks.ts`).
- **Measuring impact.** In a pilot we would record the administrator's minutes to prepare a class, the manual follow-ups per cohort, and whether employers read a current file, a corrected file and a name mismatch correctly.

**Limits.** One platform wallet deploys, owns and pays for every Registry write. Schools run platform-held keys in pilot mode. Accreditation status is entered by a demo accreditor; there is no official feed. Shadownet is a test network, and mainnet fees are unmeasured. Issuing a second award for the same student and course is not blocked. School email verification is built and tested end to end locally (Mailpit in the compose stack). The hosted demo has no mail provider connected, which was out of scope for the MVP, so its seeded schools are pre-verified; connecting one is a single setting (`MAIL_API_URL`, any transactional email HTTP API). Registry delete is not used.

**From MVP to a real product.** These are next steps, not features of this build.

1. *Security and keys:* signing keys in a cloud KMS or HSM; schools keep their own device keys, with recovery; the Registry wallet key in a KMS or HSM with multi-signature; an external penetration test before the first pilot; audit-log export; key-rotation drills.
2. *Chain and Registry:* Etherlink mainnet once the Registry supports it; at least two Registry nodes with backups, and later a Registry node per ministry or institution group; monitoring and alerts; paid hosting with no cold starts and a 99.9% target.
3. *Legal and privacy:* GDPR and Kosovo's personal data protection law, keeping "no personal data on chain" as the core design; a data protection impact assessment; processing agreements with schools; retention rules.
4. *Trust and standards:* in this build a Verifier role sets accreditation (demo data). In production that role is the accreditation body. Kosovo's Accreditation Agency (KAA) publishes accredited institutions on akreditimi.rks-gov.net and the accredited programmes with expiry dates in a public PDF table, with decisions as PDFs. It has no API, so the first step is a hand-checked import of institution, programme, expiry and decision link, citing KAA as the source; KAA is not a partner and does not use Diplomark. Vocational providers sit with AKK. A W3C Verifiable Credentials and Europass-compatible export would let certificates travel to the EU.
5. *Go-to-market:* two or three pilot schools or providers in Kosovo as the target (so far one non-binding expression of interest); per-certificate pricing after a free tier; employer checks free.
6. *Quality:* keep CI from a fresh clone; a WCAG 2.1 AA accessibility audit; a load test for graduation peaks.

## Screenshots from the live demo

Taken from https://diplomark.onrender.com on 13 December 2026, with fictitious demo data.

![Verdicts, certificate, employer check and Advanced panel](report-screens.png)
