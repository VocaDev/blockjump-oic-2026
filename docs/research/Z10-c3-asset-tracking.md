# Z10. C3 asset tracking: 5 ideas, ranked (7 Dec 2026)

Method: direct web searches, GitHub search, SEC and EC pages opened, rival READMEs read. Marks: ✅ I opened the source; ⚠️ secondary or search-summary only; ❓ unverified.
Registry facts used (from docs/REGISTRY.md, 6 Dec update): one owner wallet signs every write, so multi-party signing must live in our payload (Ed25519 per party, public keys in a "directory" TAR). No timestamp field, use block time (film on Shadownet, local Anvil clock is ours). `find` is substring only, so keep our own index. `PUT` can return 201 after a failed chain write, so read back `totalVersions()` + `getChecksum()` after each write. One write at a time.
Honest gap for every idea: **no Kosovo/Balkans abuse case found** (searches for NAO findings on missing IT equipment or ex-employee accounts returned nothing usable). Demand rests on EU/US cases plus Kosovo's own law (text not read). Say so in the report.

## Ranking (WOW / demand / ease / C3 fit, 1-5 each)

| # | Idea | WOW | Demand | Ease | C3 fit |
|---|---|---|---|---|---|
| 1 | Pasaporta e Pajisjes (device custody + wipe proof) | 4 | 4 | 4 | 5 |
| 2 | Dalja (leaver exit gate: access + devices) | 4 | 5 | 3 | 5 |
| 3 | Kujdestari i Çelësave (key + certificate custody) | 3 | 3 | 4 | 4 |
| 4 | Baza e Artë (golden firmware/config baseline, drift) | 3 | 4 | 3 | 4 |
| 5 | Dëshmia (forensic evidence locker) | 3 | 3 | 4 | 3 |

Totals: 17, 17, 14, 14, 13. Pick below.

---

## 1. Pasaporta e Pajisjes (device passport, custody, wipe proof)
- **Pitch:** every laptop, server, USB drive, HSM or hardware wallet is one record; each hand-over (issue, loan, return, repair, wipe, sale, scrap) is a version signed by giver AND receiver.
- **Threat stopped:** "I returned it" vs "you never did"; a drive resold with data on it; an admin quietly editing the register after a loss; a device missing from the register.
- **Demand:**
  - ✅ SEC order, Morgan Stanley, 20 Sep 2022: USD 35M; movers with no wiping expertise sold thousands of drives and servers, some resold online with customer data; a reconciliation found 42 servers missing; encryption never switched on. https://www.sec.gov/newsroom/press-releases/2022-168
  - ⚠️ Glasgow City Council fined GBP 150,000 for 74 missing unencrypted laptops (ICO); Heathrow GBP 120,000 for a lost USB stick. https://localgovernmentlawyer.co.uk/governance/314-governance-a-risk-articles/14440-ico-fines-city-council-p150000-over-data-breach-74-missing-laptops
  - ⚠️ Rules: ISO 27001:2022 A 5.9, 5.11 (return of assets), 7.10, 7.14 (secure disposal); Advisera maps A 5.9 and 5.11 to NIS2 Art 21(2)(i) and A 7.10 to Art 21(2)(g). https://advisera.com/articles/nis-2-iso-27001-map/ . GDPR Art 32 not read.
  - ⚠️ Blancco studies of resold drives (vendor-commissioned, 41-67% held data depending on year). https://www.darkreading.com/cyber-risk/67-percent-of-used-drives-sold-on-ebay-and-craigslist-hold-personally-identifiable-information-and-11-percent-contain-sensitive-corporate-data
- **Non-bank buyers:** IT/MSP firms (client audits), clinics and hospitals, law/notary/accounting offices, municipalities and schools, ISPs/telecoms, refurbishers and recyclers (need wipe proof to sell), cyber-insurers (underwriting evidence).
- **Registry design:**
  - One TAR per device (id = salted hash of serial, no raw serial on chain); a "directory" TAR holds party public keys.
  - Each hand-over = new version: from, to, state, evidence hash (wipe certificate, photo), both signatures.
  - Off-chain: serials, photos, certificates, names; chain holds only checksums. Verifier = a static page reading `getChecksum` + `totalVersions`.
- **BCBCTI:** weak. Stretch: a lost/stolen device's hash shared with partner firms as a STIX `indicator`. Do not lead with it.
- **30-second WOW:** a phone scans the QR on a laptop; "Arben to Era" needs Era's tap (second signature) and the row turns green. Cut to an auction listing: scan the sold laptop's QR, the passport shows "sold" with NO "wiped" version before it: red hole. Cheat on camera: the admin edits the DB to insert a "wiped, 3 Nov" step; the verifier goes red because the version count and checksum on the chain do not match, and the missing co-signature is shown.
- **"Isn't this just a timestamp?"** A notary stamp ("wiped on D") would be exactly that, and is weak. What the Registry adds: (a) a hand-over needs two parties' signatures, so the operator cannot invent a receipt; (b) the chain fixes how many steps exist, so a hidden or deleted version shows as a count mismatch; (c) a hole is provable: "sold" with no "wiped" before it; (d) as-of-day status ("who held serial X on 3 Nov") is joined from versions and block times. Limits to state: it proves who attested, not that the disk was really wiped; signatures are ours (one owner wallet); an operator can stop writing new versions.

## 2. Dalja (leaver exit gate: access revoked, devices returned)
- **Pitch:** a leaver's exit is one record; every system owner (email, VPN, code host, cloud) and the IT desk co-sign "revoked" or "returned" with evidence; an "open items" count stays visible to HR, the customer and the auditor. A reconciler compares the sealed claim with live account lists.
- **Threat stopped:** an ex-employee or contractor keeps access; a revocation claimed after the incident; "we closed it" with no proof.
- **Demand:**
  - ⚠️ Cisco: ex-engineer left Apr 2018, used cloud access in Sep 2018 to delete 456 VMs, 16,000 Webex Teams accounts down for up to two weeks; 24 months prison. https://www.justice.gov/usao-ndca/pr/san-jose-man-sentenced-two-years-imprisonment-damaging-cisco-s-network (DOJ page would not open for me; figures from news summaries).
  - ⚠️ FinWise/American First Finance: ex-employee access, 689,000 people (the sources give no discovery delay I could confirm). How access was kept is NOT public; do not claim "unrevoked account". https://www.bleepingcomputer.com/news/security/finwise-insider-breach-impacts-689k-american-first-finance-customers/
  - ⚠️ ISO 27001 A 5.11 (return of assets) and 5.18 (access rights); Advisera maps 5.11 to NIS2 Art 21(2)(i), not 5.18, so do not cite 5.18 as a NIS2 control. ⚠️ NIS2 reaches non-EU IT suppliers through customer contracts (no Kosovo-specific source). https://www.dlapiper.com/en/insights/publications/2025/12/nis2-directive-explained-part-3-supply-chain-security
  - ✅ Kosovo Law 08/L-173 (Gazette 4/2023, 27 Feb 2023) exists article text not read. The Gazette page lists separate administrative instructions MPB 05/2024 (risk register) and MPB 04/2024 (incident register); those registers are NOT in the law text itself. https://gzk.rks-gov.net/ActDetail.aspx?ActID=70933
- **Non-bank buyers:** IT export SMEs, MSPs (their own technicians' access to client systems), universities, municipalities, telecoms, software firms with contractors, call centres (❓ no source).
- **Registry design:**
  - One TAR per exit case (person id = salted hash); versions: HR last-day, access snapshot hash, per-system "revoked" signed by system owner, device returns (links to idea 1), final close.
  - Off-chain: account lists and names. "Late" is computed from block times vs HR last-day version.
- **BCBCTI:** weak to medium: a "revoked account used after exit" alert as a STIX `incident` (the other C3 repo already does alerts as output).
- **30-second WOW:** Arben left 40 days ago; the sealed record says 5/5 revoked. The reconciler lists live accounts: the code host still has Arben, red, with the name of the owner who signed "revoked". Cheat: IT edits the revoke time to before the last day; mismatch with chain. Cheat 2: the exit case cannot be closed while a version is missing.
- **"Isn't this just a timestamp?"** A date on "revoked" is, yes. The extra: signatures from different owners per system (no single admin can close the case), the open list as a visible gap, and accountability: a false "revoked" is pinned to the signer, not lost in a log. Limit: the record shows a claim; the reconciler is what finds the lie, and it only sees systems we connect (mock them for the PoC).
- **Overlap warning:** same ground as AccessTrail (#12) and Access-review receipt (#39) in ALL-IDEAS, both ⚪ (off the shortlist, not killed; #12's note: no local abuse case, overlaps OraZero). Adding devices and the reconciler is the difference.

## 3. Kujdestari i Çelësave (key and certificate custody)
- **Name note:** this is NOT the earlier "Çelësi" idea the team lead dropped; it is a new idea (custody ledger for keys and certificates) and was renamed to avoid confusion.
- **Pitch:** each signing key, certificate, API key or hardware wallet is a record (public fingerprint only): who generated it (two witnesses), custodian, rotation, revocation, expiry.
- **Threat stopped:** a key nobody owns; an expired certificate silently blinding a control; backdated revocation; one person holding a key alone.
- **Demand:**
  - ⚠️ Equifax: a device that monitored ACIS network traffic was inactive for 19 months because its certificate had expired (House Oversight report, Dec 2018; search summary, report not opened). https://oversight.house.gov/report/committee-releases-report-revealing-new-information-on-equifax-data-breach
  - ⚠️ NIS2 Art 21(2)(h) cryptography (not checked); CRA reporting from 11 Sep 2026 ✅ https://digital-strategy.ec.europa.eu/en/policies/cra-reporting (no SBOM text on that page).
- **Non-bank buyers:** crypto custody and wallet start-ups, software houses with code-signing keys, hosting/ISPs, telcos, e-gov and certificate authorities, SaaS with many certificates.
- **Registry design:** one TAR per key (fingerprint, purpose, custodians); versions = ceremony (2 signatures), rotate, revoke, expire-check. Off-chain: the key itself never leaves HSM/vault.
- **BCBCTI:** strong. A leaked key's fingerprint is a STIX `indicator` (x509-certificate or file hash) pushed to partners; the revocation version links to it.
- **30-second WOW:** sign a contract with key K; later K is revoked; the verifier answers "K was valid on the signing day, revoked 9 Dec 14:02 (block time)". Cheat: backdate the revocation to before the signing, so the contract looks invalid; chain says no.
- **"Isn't this just a timestamp?"** Partly yes. The value is the as-of-day join (valid then, revoked now) and the two-person ceremony. Weakest of the five on "beyond a date" and on WOW.

## 4. Baza e Artë (approved firmware/config baseline, drift detection)
- **Pitch:** each device class has an approved baseline (firmware hash, SBOM hash, config hash), approved by two people; a small agent on devices reports the running hash; drift shows red.
- **Threat stopped:** a quietly changed router/firewall config or tampered firmware; a baseline edited to hide it.
- **Demand:** ✅ CRA reporting of exploited vulnerabilities from 11 Sep 2026 (24 h early warning), main duties 11 Dec 2027 (Commission news, ⚠️ not opened). ⚠️ Kosovo National Audit Office, Sep 2025: state software changes approved by email (team docs PROMISING-IDEAS.md cite zka-rks.org/News/NewsArticle/7015; not re-opened). SBOM mandate: ⚠️ secondary only.
- **Non-bank buyers:** IoT/embedded makers (CRA), ISPs, clinics with connected devices, hosting providers, public IT offices, utilities.
- **Registry design:** TAR per product/device class; versions = approved baselines (2 signatures); drift reports are NOT versions (too many writes), they are a verifier output.
- **BCBCTI:** medium. A drifted hash is a STIX `indicator` `[file:hashes.'SHA-256'=...]`.
- **30-second WOW:** flip one byte of a router config; dashboard red "running differs from approved v3". Cheat: the admin also edits the baseline row; chain mismatch.
- **"Isn't this just a timestamp?"** It is closer to a fingerprint, and that is the problem: sentinelproof already registers file fingerprints, release manifests and an IAM log file. Real extra: two-person approval and "running vs approved" join. Highest rival overlap of the five.

## 5. Dëshmia (forensic evidence locker)
- **Pitch:** each seized device or disk image is a record; every hand-over (seizure, lab, analyst, court) is co-signed; image hashes are fixed at intake.
- **Threat stopped:** disputed integrity of evidence; "someone opened it"; an internal-investigation file edited later.
- **Demand:** ❓ no specific case found where a broken digital chain of custody lost a case (only vendor blogs). ISO/IEC 27037 not checked. Weakest sourcing.
- **Non-bank buyers:** IR/forensics firms, law firms, police and prosecutors, insurers' investigators, corporate HR/legal.
- **Registry design:** TAR per evidence item; versions = hand-overs with two signatures and the image hash; off-chain: the image.
- **BCBCTI:** weak.
- **30-second WOW:** hand-over chain on screen; an unlogged "analyst copy" appears as a hash change; red.
- **"Isn't this just a timestamp?"** Same answer as idea 1 (co-signatures, version count, holes), with less visible WOW and no verified buyer. OraZero already folded evidence hand-overs in as a feature.

---

## Rivals (public repos, GitHub search 7 Dec)
- Repo search "compellio registry" finds only `Bleri123/sentinelproof` (C3). "blockjump" finds it plus unrelated games. Code search for `api/v1/TAR` returned about 109 hits; I read the top 10 only, so it is incomplete (private repos invisible).
- ✅ sentinelproof: SHA-256 file fingerprints in the browser, version trail via `PUT`, independent JCS check against the chain, 20 e2e checks, tamper demo, sample IAM log file and release manifest as whole files. One partial interview. https://github.com/Bleri123/sentinelproof
- ✅ `trimiiss/Challenge_3_Cyber`: Merkle audit log (RFC 6962), checkpoints anchored on Shadownet, BCBCTI used only as OUTPUT of alerts. https://github.com/trimiiss/Challenge_3_Cyber
- ❓ ChainLogic (NGO reports): not found by any search; private or named differently.
- **No public repo does asset custody, offboarding, key custody or baselines.** All C3 rivals do integrity of files or logs. Nobody joins physical things and people.

## Pick (3 lines)
**Idea 1, Pasaporta e Pajisjes, closing with idea 2's exit gate as the last scene if day 4 allows.** It is the only asset idea with a verified, expensive case (SEC USD 35M, 42 missing servers, resold drives), the QR hand-over is filmable, and the rival field is empty.
vs **Ura (C1)**: Ura (leading, not locked) has a clearer payer story but sits among 5 public C1 repos (REFLECTION-7-DEC.md); this has fewer rivals and the Registry does real work (co-signed versions, hole detection), but demand is a "nice to have" for Kosovo SMEs and has no local abuse case.
vs **cold-chain passport (C2)**: cold chain has the bigger WOW and regulator pull but needs a lab or sensor party that signs; this needs only two people and a phone, so it is safer to finish in 5 days.
