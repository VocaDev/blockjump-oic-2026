# Ura · What would most improve our chances in Challenge 1?

**Team decision note · 12 December 2026 · Baseline `8235fe8`**

**My first choice is to prove which school authorized each certificate. My second is to show employers exactly which checks passed.** Together they answer the hardest question in this challenge. If Arta gives an employer her diploma, can the employer establish who authorized it, what was issued, whether it still counts, and whether the name supplied for the applicant matches?

This is a proposed work order. The baseline already issues from a saved school design, registers existing PDFs, verifies exact file fingerprints, exposes corrections and revocations, and checks employer batches. We rehearsed ten individual registrations from one design in about 41 seconds on the local chain. That measurement applies to that run. The organizers weight functionality at 70% and the adoption plan at 30%. [Team walkthrough](demo-files/README.md) · [Official Challenge 1 brief](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_1_-_Certifications_v1.2.pdf)

## 1. Prove which school authorized the award

**Why it matters.** The verifier checks a known Registry wallet and the chain history for both the certificate and the issuer. School staff sign in to Ura. Today the evidence ties an action to Ura’s Registry, while the attribution to a particular school depends on Ura’s account permissions. An employer should be able to verify the school’s authorization even when receiving the evidence from someone else. [Issuance service](../web/lib/certs/service.ts) · [Verifier](../web/lib/verify/decide.ts)

**Smallest worthwhile change.** Give each of two demo schools a distinct signing key. Bind each public key to an approved issuer record before issuance. Have the school sign a versioned statement covering the network, school, certificate code, PDF fingerprint, status and preceding version. Use a standard signature library and one documented byte representation across issuance, correction, revocation and verification. Compellio can continue submitting the chain transactions. Keep key custody explicit in the UI and technical notes. If the platform operates the demo keys, describe them as platform-managed.

**Acceptance test.** College A’s original passes. Substituting College B as issuer, changing the PDF fingerprint, or attaching the original signature to a later correction fails. An authorized correction passes and the original remains verifiable as an earlier version. An existing unsigned record displays “School signature unavailable.” Run these cases through the public verifier, employer check and exported proof. If this cannot be completed end to end by Sunday, ship the current trust model with accurate wording and prioritize item 2.

## 2. Give the employer a precise answer

The result already contains several independent facts. Present them together on the public result, bulk results and saved history. Keep a short headline and show **issuer evidence**, **award status**, **submitted file**, and **candidate name** underneath. Provide the technical proof one click deeper. Use the following examples as acceptance criteria in Albanian and English. [Verdict logic](../web/lib/verify/decide.ts) · [Employer name comparison](../web/lib/checks/service.ts)

| Employer receives | What the result should say |
|---|---|
| A QR or code alone | Record verified. File and candidate name unchecked. |
| Arta’s original PDF with another applicant’s name | Exact file match. Supplied name differs. The employer can see both facts at once. |
| The original PDF after a grade correction | This was an issued version. A newer version exists. |
| A modified or re-exported PDF with the genuine QR | Record found. This file differs from the registered versions. A difference in bytes alone cannot establish intent. |
| A matching PDF for a revoked or expired award | File matches. Award revoked or expired. Show the applicable date. |
| An outside issuer’s PDF or an unknown code | No Ura record found. Offer any readable issuer verification link separately. |
| The chain or record service is unavailable | Verification unavailable. Offer retry. Keep the result distinct from an unknown record or file mismatch. |

**Why this can win.** Anyone can copy a QR or forward a genuine PDF. Showing “file matches” beside “candidate name differs” makes the protection and its limit understandable in seconds. The employer still establishes the applicant’s identity. For name matching, distinguish an omitted name from a mismatch and explain how accents are handled.

## 3. Make a class safe to issue twice by accident

The existing PDF upload checks for identical bytes already registered by the same school. A newly generated certificate gets a fresh code and fingerprint each time. A second click, a lost response or a restarted class can therefore represent the same intended award more than once. [Class issuance](../web/app/issuer/bulk/page.tsx) · [Existing duplicate check](../web/lib/certs/service.ts)

Give each class run and roster entry a stable, school-scoped issuance reference. Persist that reference before writing to the Registry. On retry, return the confirmed award or reconcile the prior write using its reference and chain evidence. Use database uniqueness across app instances. Provide a separate, deliberate action for a replacement or a genuinely new award. A name and course title alone are too ambiguous to serve as a unique key.

**Acceptance test.** Issue ten students. Interrupt the job after the sixth chain confirmation and before the app records success for that row. Resume from another session, then submit the same batch again. The class finishes with ten codes and ten Registry certificate records. A student who legitimately repeats the course can still receive a new award.

## 4. Be precise about dates and accreditation

Show **printed issue date**, **first recorded on chain**, **last valid day**, and **issuer status at registration** with distinct labels. Ura currently looks up the issuer status at the first certificate block. Importing a 2022 diploma today proves when it entered Ura. Establishing that the school was accredited in 2022 requires a dated decision covering that programme and branch. Private course certificates also need a clear way to identify the award as a private completion certificate. [Current historical check](../web/lib/verify/decide.ts) · [Kosovo course research](research/kosovo-course-providers.md)

**Acceptance test.** A school that was accredited at registration and suspended later shows both states. For a legacy diploma with no historical decision, display “Accreditation on the printed date unverified.” An expiry date remains valid through its final UTC day. A legitimate private course award clearly states the basis on which the issuer is identified.

## 5. Use a cohort to test whether someone would buy it

**Working buyer hypothesis:** a course director or training administrator pays to issue and manage classes. Employers use the verifier free. Test that hypothesis with Flutura’s course and Genti’s former course. Tectigon already offers name-and-ID retrieval, and TenTen already offers QR verification. Ask what their staff still have to do after someone uses those tools. UIBM has expressed written interest in exploring integration. Treat a scheduled pilot and a paid renewal as separate milestones. [Provider findings](research/kosovo-course-providers.md) · [UIBM correspondence](../submission/evidence/uibm-email-8-dec-2026.pdf) · [Tectigon lookup](https://www.tectigonacademy.com/verify) · [TenTen certificate policy](https://tenten.academy/certifikata)

Ask the administrator to walk through their **last actual class** and **last verification or correction request**. Time their current workflow. With permission, run one cohort using the school’s design and give an employer a current PDF, an older corrected PDF and a mismatched name. Record staff minutes, manual follow-ups, and whether the employer interpreted each result correctly. Ask who controls the budget and whether they would approve a specific per-cohort fee for the next class. For Sunday, a named contact agreeing to a concrete test date is stronger evidence than a speculative sales forecast.

## Next improvements, in order

| Priority | Change | Evidence that it helped |
|---|---|---|
| Before Sunday, low effort | Check the real school-to-employer path on a phone and one printed sheet. Use Albanian names and programme titles containing **ë** and **ç**. Test a CV reference and the actual PDF from an email. | The printed QR opens the correct record, names render legibly, and the employer can tell a reference check from an exact-file check without coaching. |
| Before Sunday, if there is time | Measure issue time, verification time and transaction cost separately on the network used. Verify an exported evidence bundle against that chain from a second machine. | Record network, sample size, elapsed time, transaction receipt and what the second verifier checked. Report local and public-network measurements separately. |
| First pilot | Add school onboarding, signing-key rotation and recovery with a dated authorization history. Restrict staff to their school and audit issue, correct and revoke actions. | New writes use the new key. Historic signatures still verify against the key valid at the time. A removed staff member cannot issue another award. |
| First pilot | Minimize stored personal information. Review why a course needs a birth date, who can see the PDF and employer history, and how long to retain each. Give schools a way to correct private data and handle a graduate’s privacy request. | With a synthetic student, demonstrate what appears in the public record, employer view, school archive and exported proof. Public correction reasons expose no personal details. |
| After a pilot identifies demand | Add optional graduate-controlled sharing for sensitive awards, or OCR-assisted intake for old scans. Prioritize whichever causes more real support work. | An expiring share link can be disabled without revoking the award. For OCR, staff review extracted fields before issuance, and a scan result clearly states what was compared. |

## Where the competition changes our priorities

DiplomaCheck now includes OCR and dated accreditation logic. Vërtetify gives graduates time-limited sharing. Wisdom compares credential imports and PDF text. Ura’s clearest competitive case is the combination of school authorization, issuing a whole class from its own design, and telling an employer exactly what happened to a particular file over time. Put engineering time into that sequence before adding another dashboard, file format or wallet requirement for graduates. [DiplomaCheck accreditation implementation](https://github.com/donjetajashari05/blockjump-verifiable-diplomas/commit/0803cea) · [Vërtetify](https://github.com/ertihoxha5/vertetify) · [Wisdom](https://github.com/drini08/Wisdom)

**Suggested division for Sunday.** One backend owner takes school signatures and the compatibility tests. A frontend owner can improve employer verdicts in parallel using the evidence already available. A third teammate can run the course interview and phone rehearsal. Keep batch recovery as the next engineering task if it cannot be tested against a lost Registry response in time. Use the same synthetic class for the school, employer and public checks so the team can reproduce every result.
