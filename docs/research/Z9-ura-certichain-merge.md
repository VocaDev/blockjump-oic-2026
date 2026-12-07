# Z9: CertiChain + Ura as one idea (C1), draft 7 Dec 2026
Facts come only from CERTICHAIN.md (Arianit), PROMISING-IDEAS.md (Ura), Z8, P and Flutura's "Patenta" section. Marks carry over from those files (✅ read, ⚠️ secondary). **❓ = new in this note, not in any of them.** Nothing here is locked.

## 1. What each brings
| Area | Keep from CertiChain (Arianit) | Keep from Ura | Merged |
|---|---|---|---|
| Product shape | Issuer dashboard + public verification portal, QR, no-login page in SQ/EN/DE | Stamp a QR on the issuer's existing PDF; bulk list check | Both |
| Stack | React + Vite, Node + Express, Docker local chain, Shadownet for the video | none yet | Arianit's stack as base |
| Registry model | `ISSUER` + `CERT` TARs, revoke = `PUT` not `DELETE`, old version via `GET /version/<id>:<n>` | Issuer status (accredited / suspended / withdrawn) joined to each certificate by block time | `ISSUER` TAR with status versions + `CERT` TAR |
| Verdicts | Valid · Revoked · Invalid | valid · forged · revoked · backdated | Ura's four, plus "changed" (amber) and "issuer not accredited that day" ❓ |
| Privacy | Salted fingerprints, personal data off-chain, own index because `find` is substring | Evidence bundle (PDF + record + chain address) | Both |
| Evidence / buyer | KEK (471 checked by hand), Prizren ~1,679 diplomas, UIBM pilot, issuers pay and verifying is free | Suharekë tender (certificate suspended 1-23 Oct while QR said Valid), Heimerer-type nursing college, Germany angle | Both stories, one buyer rule |
| Honesty | Local limits list from REGISTRY.md (port 6060, one wallet, `PUT` 201 on failed write) | Regulator signature in the demo is ours | Both, said on camera |
Flutura's pattern we may borrow (see Q5): each issuer signs its own version (JWS over canonical JSON, key kept in the issuer's TAR).

## 2. The merged idea in 5 lines
1. **Users:** graduates carrying a QR on their diploma or certificate. First: nursing graduates heading to Germany (100-150 a year at a Heimerer-type college ✅, no contact yet) and UIBM students (Arianit's pilot).
2. **Issuers:** universities, private colleges, training centres, language schools. They pay; they register through the dashboard. One `ISSUER` TAR each (accreditation ref, then status versions with an effective date).
3. **Verifiers:** HR, recruiters, tender committees, embassies (KEK-style bulk check). German care-home HR as a verifier is ❓: only the P demo line mentions it. Free, no login, QR, code, PDF drop or list.
4. **Records:** `CERT` TAR per certificate: v1 = issuer id, salted holder hash, SHA-256 of the PDF, programme; v2+ = corrected or revoked, with a reason. Names and grades stay off-chain.
5. **Flow:** issue (POST) → QR → verifier hashes the PDF, hashes the record, compares with `getChecksum(version)` on the contract, then reads the issuer's status at the block time of v1 and today. It trusts neither us nor Compellio (CertiChain.md).

## 3. "Isn't it just a timestamp?"
**A timestamp says a file existed at a time; here the Registry says who vouched for which version, in what order, under which accreditation that day, and lets anyone check it without trusting us.**
- **Signed versions, in order (❓ per-issuer keys not built):** every step is a Registry version carrying the issuer's signature, so "unchanged" becomes "unchanged and written by college X". A timestamp has no author. Today one local wallet signs everything, so the issuer key and the accreditor signature in the demo are ours (REGISTRY.md limit).
- **Accreditation joined on the day, and gaps made visible:** status is its own record with versions. The same diploma can be valid today but not on 16 Oct (PROMISING's framing). A claimed date earlier than v1's block time shows "backdated". A timestamp cannot answer "was the issuer allowed to sign then?". Proof that a record is missing: no TAR means "not registered"; a Merkle checkpoint log (Flutura's idea for dossiers) is optional ❓.
- **History anyone can read, and it outlives platforms:** a revoke is a new version and v1 stays readable; the evidence bundle still verifies if the issuer or we shut down, because the checksum sits on the chain. Platforms do die (Mozilla Backpack closed Aug 2019; Badgr moved to Canvas, then Parchment ⚠️). Whether the Registry API read needs an account ❓; the chain read does not.
- **What it cannot do:** catch the first false record from a corrupt or accredited issuer. The biggest Kosovo cases are issuer-side (Z8), and a college can still certify someone who never attended. We sell accountability and "valid on the day", not "end of fraud". Local block times prove nothing, so film on Shadownet.

## 4. One sharp difference from the 5 public C1 rivals
**Same PDF, same hash, the date flips the verdict: "valid today but not on 16 Oct" (PROMISING's line); and a withdrawn-accreditation centre is red even though the hash matches (Z8 beat).**
- Per COMPETITORS-6-DEC (⚠️ repos change daily): vertetify has no accreditation and no versions on the Registry; Wisdom marks accreditation "Missing" (roadmap only); for donjeta and sequent the source is silent on accreditation-on-the-day (donjeta does use `PUT` and history); fiek-verify is a skeleton. Nobody documents "was this centre accredited when it signed?", as a feature or as a gap; that is COMPETITORS-6-DEC's "our inference", not a checked fact.
- Warning for Arianit's list: revocation plus history is not unique. Wisdom and donjeta both use `PUT` and history, and Arianit's rival list leaves Wisdom out. Lead with accreditation-on-the-day, not revocation.
- The task brief describes the five as 3 university diplomas, worker certificates and student elections. That matches Flutura's line, but COMPETITORS-6-DEC lists diplomas, a credential passport, workshop certificates and a scan checker; no elections repo. ❓ Which list is current.

## 5. 30-second WOW demo
| Time | Beat |
|---|---|
| 0-6 s | College dashboard (Arianit's): issue a nurse diploma, QR lands on the PDF. |
| 6-12 s | Scan: **green**, "issued [date], college accredited on that date" (dates in this demo are illustrative; Z8 wording). |
| 12-17 s | Change one grade in the PDF: **red**, hash mismatch. |
| 17-23 s | College quietly files a new grade: **amber** "changed 3 days after issue", v1 still readable. |
| 23-30 s | Diploma from a centre whose accreditation was withdrawn: hash matches, **red anyway**. Optional: date picker shows another diploma "valid today, not on 16 Oct" (PROMISING's framing). |
Bulk check of 30 codes (the KEK case) only if there is time. Shot on Shadownet, not the local chain.

## 6. Open questions
1. **Arianit:** merge into one product on your React + Express + Docker base, or keep CertiChain as the simpler university-only version? Your doc leaves this to the team.
2. **Genti + Arianit:** first issuer, UIBM (26 Nov email, not yet a letter; letter target 10 Dec) or a nursing college (no contact)? Z8 says pick Ura over the cold chain only if a college or recruiter answers by Wed 9 Dec.
3. **Arianit:** can a second app instance with its own wallet play the accreditor, so the demo is not "our key signs everything"? REGISTRY.md says to test it on day one.
4. **Genti:** pitch "Ura for nurses" (narrow, a few hundred a year ❓ union estimate) or generic Kosovo employers (KEK, tenders)?
5. **Both:** add per-issuer JWS signatures (Flutura: "rreth 1 ditë" for the signed-issuer layer, in the OraZero section of IDE-TE-REJA-7-DEC; her Patenta section says 1 day too) or keep them as a stated limit?

## 7. Names (unchecked for domains, trademarks and existing products ❓)
- **CertiUra:** joins Arianit's CertiChain with Ura; easy to say in EN, DE and SQ; no "ë". Best fit for a merge.
- **Ura:** "bridge" in Albanian; short, no "ë" (spelled Ura, not Urë). Tagline "Valid on the day."
- **Valida:** reads as "valid" in all three languages and matches the "valid on the day" angle.
