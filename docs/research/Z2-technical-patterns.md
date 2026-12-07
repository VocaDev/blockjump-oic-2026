# Technical patterns that make a BlockJump OIC 2026 PoC stand out (5-day build, on top of the Compellio Registry)

Research date: 7 Dec 2026. Scope: verifiable-data patterns (2025-2026 state of the art) that a student team can add on top of the Registry in about 5 days. Each pattern gets one new product idea that is not in ALL-IDEAS.md or TOP-5.md.

Registry facts used throughout come from the team's own notes, [REGISTRY.md](_repo_docs_genti/REGISTRY.md) and [competition_and_registry.md](../Ide%20për%20BlockJump%20OIC%202026/competition_and_registry.md):
- One contract per record (TAR). Each version's checksum goes on-chain. The JSON stays off-chain.
- PUT creates version N+1.
- The checksum is SHA-256 of the raw JSON text as sent, so send canonical (JCS) JSON yourself.
- No clock of its own: time comes only from the block time of the `Updated` event.
- `find` is a case-sensitive substring match over the raw text.
- No uniqueness, no working `sd` or `DELETE`, one write at a time, one wallet signs everything.
- PUT can return 201 even after a failed chain write.

The main design point: all patterns below put a **cryptographic commitment** (a hash, Merkle root, ciphertext hash, group root or public key) in a Registry record. The clever part runs in our code. The Registry is the public, timestamped and versioned anchor. This fits the limits above: we never need the Registry to hide fields, enforce uniqueness, or keep time for us.

## 1. Which patterns are mature enough (libraries, demos) to build in days, and which are too risky?

### Takeaway
Six patterns are safe to build in 5 days, each with a maintained JS/TS library:
- drand public randomness and tlock timelock encryption
- Merkle-tree / SD-JWT selective disclosure
- Semaphore V4 zero-knowledge group membership
- Merkle transparency logs with consistency and non-membership proofs
- Shamir k-of-n secret sharing
- ML-DSA post-quantum signatures

These are too risky or too slow for 5 days:
- Custom ZK circuits (circom or Noir written by the team)
- BBS+ signatures
- zk-email
- Full C2PA signing pipelines
- Real EUDI-wallet (OpenID4VP) interop

### Cited Findings

**A. drand public randomness and timelock encryption (tlock): MATURE**
- drand's `quicknet` mainnet:
  - Produces a beacon every **3 seconds** (`"period":3`) with scheme `bls-unchained-g1-rfc9380`, chain hash `52db9ba7…e971`.
  - Unchained mode makes future round messages predictable, which "enables timelock encryption".
  - Beacons can be verified statelessly against a group public key that apps should hard-code.
  - Source: [drand quicknet announcement](https://docs.drand.love/blog/2023/10/16/quicknet-is-live)
- How tlock works:
  - It uses identity-based encryption to a *future round*. The network releases that round's signature at that time, and then anyone can decrypt offline.
  - quicknet started with 18 organisations running 22 nodes.
  - Libraries: **tlock (Go)** and **tlock-js (TypeScript)**, both maintained by drand; **dee** (Rust CLI, Cloudflare); **timevault** (web app).
  - Source: [drand timelock docs](https://docs.drand.love/docs/timelock-encryption/)
- tlock caveats stated by drand — [drand timelock docs](https://docs.drand.love/docs/timelock-encryption/)
  - If a threshold of malicious nodes colludes, they can decrypt early.
  - It is **not post-quantum**.
  - If the League of Entropy shuts down, ciphertexts for later rounds cannot be decrypted.
- tlock-js — [tlock-js GitHub](https://github.com/drand/tlock-js)
  - API: `timelockEncrypt`, `timelockDecrypt`, `roundForTime`, `timeForRound`.
  - It wraps the payload with AGE symmetric encryption and encrypts the key with pairing crypto.
  - It is compatible with other tlock implementations and runs on Node 16+ and in browsers with BigInt support.
  - The README says it uses the drand *testnet* client by default, so point it at quicknet mainnet explicitly.

**B. Selective disclosure: SD-JWT (now an RFC) and plain salted-hash Merkle trees: MATURE**
- SD-JWT was published as **RFC 9901 in November 2025** — [RFC 9901](https://rfc-editor.org/rfc/rfc9901.html); [IETF datatracker](https://datatracker.ietf.org/doc/rfc9901/)
- The OpenWallet Foundation `sd-jwt-js` library — [sd-jwt-js GitHub](https://github.com/openwallet-foundation/sd-jwt-js)
  - Packages: `@sd-jwt/core` and `@sd-jwt/sd-jwt-vc`.
  - Implements RFC 9901 and SD-JWT-VC (draft-ietf-oauth-sd-jwt-vc-15).
  - Supports key binding and runs in Node, React and browsers. You plug in your own signer and hasher, for example Ed25519 and SHA-256.
  - The README walks through issuing `firstname/lastname/ssn` as disclosable, presenting only `firstname`, and verifying.
  - **Caveat:** the repo was **archived in September 2026** and development moved to `identity-common-ts`. The npm packages still work, but say so in the report.
- `@openzeppelin/merkle-tree` (`StandardMerkleTree`, `getProof`) is a widely used JS Merkle library with proofs. It is a fallback if the team prefers a hand-rolled salted-field Merkle tree to SD-JWT — [npm @openzeppelin/merkle-tree](https://www.npmjs.org/package/@openzeppelin/merkle-tree)

**C. W3C Verifiable Credentials 2.0 + Bitstring Status List: MATURE (spec); library choice is a moderate risk**
- **Bitstring Status List v1.0 became a W3C Recommendation on 15 May 2025**; a v1.1 Working Draft is dated 24 Sep 2026 — [W3C Bitstring Status List](https://www.w3.org/TR/vc-status-list/); [v1.1 WD](https://www.w3.org/TR/2026/WD-vc-bitstring-status-list-1.1-20260924/)
- How the status list works — [W3C Bitstring Status List](https://www.w3.org/TR/vc-status-list/)
  - Minimum size is 16 KB uncompressed (131,072 entries) for "herd privacy".
  - It is GZIP-compressed and base64url-multibase encoded. A 16 KB list with a few revocations compresses to about 135 bytes.
  - Status purposes: `revocation` (irreversible), `suspension` (reversible), `refresh`, `message`.

**D. Zero-knowledge group membership with Semaphore V4: MATURE (prebuilt circuits)**
- Semaphore V4 is released. It lets users "prove their group membership" and send signals "without revealing their original identity", and it is EVM- and L2-compatible — [Semaphore site](https://semaphore.pse.dev/)
- Semaphore packages and limits — [Semaphore docs (llms.txt)](https://docs.semaphore.pse.dev/llms.txt)
  - JS packages: `@semaphore-protocol/identity`, `@semaphore-protocol/group`, `@semaphore-protocol/proof`.
  - Calls: `generateProof(identity, group, message, scope)` and `verifyProof(proof)`, which also work fully off-chain.
  - A **scope** gives one proof per user per context, so a nullifier blocks double-signalling.
  - Tree depth is 1–32. Proofs against old roots are accepted for 1 hour by default.
  - Starter app: `npx @semaphore-protocol/cli create my-app --template monorepo-ethers`.
- Listed Semaphore projects include anonymous voting (ZkDemocracy, zkVote, Super Secret ZK Ballot) and a "Remix ZKP Circom Semaphore Template" — [Semaphore site](https://semaphore.pse.dev/)

**E. Transparency logs with consistency proofs and witnesses: MATURE concept, DIY build is feasible**
- Sigstore **Rekor v2 reached GA on 10 Oct 2025** — [Sigstore blog](https://blog.sigstore.dev/rekor-v2-ga/)
  - It moved to a tile-backed log (Tessera) with C2SP `tlog-tiles` reads that can be cached on a CDN.
  - Upload responses include inclusion proofs, which clients should store next to the artifact.
  - Witnessing is to be "built directly into Rekor" ("soon", not yet in place at the time of the post).
  - The log no longer returns signed timestamps; a separate timestamp authority does that.
- The Merkle-log inclusion and consistency proof algorithms are defined in Certificate Transparency, RFC 6962 — [RFC 6962](https://www.rfc-editor.org/rfc/rfc6962) (spec not re-read in this session; well-known reference).

**F. k-of-n secret sharing (Shamir): MATURE, audited**
- The npm package `shamir-secret-sharing` (by Privy) has a public **Cure53 audit report** — [npm shamir-secret-sharing](https://npmjs.com/package/shamir-secret-sharing); [Cure53 audit PDF](https://cure53.de/audit-report_privy-sss-library.pdf) (audit report not read in detail; scope and findings not checked).

**G. Post-quantum signatures, ML-DSA (FIPS 204): MATURE library, unaudited**
- `@noble/post-quantum` — [noble-post-quantum GitHub](https://github.com/paulmillr/noble-post-quantum)
  - Algorithms: ML-KEM (FIPS 203), **ML-DSA-44/65/87 (FIPS 204)** and SLH-DSA (FIPS 205).
  - ML-DSA-65 sizes: public key 1,952 bytes, signature **3,309 bytes**.
  - Speed on an Apple M4: about 294 signs/s and 610 verifies/s.
  - The API is three lines: `keygen`, `sign`, `verify`.
  - It is "not independently audited yet" (self-audit at v0.6.1, April 2026) and not constant-time.

**H. AI provenance and the EU AI Act: legal timeline moved, so the "Aug 2026 Article 12 logging" hook is weaker**
- Digital Omnibus on AI — [Gibson Dunn](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement)
  - High-risk obligations for Annex III systems are postponed to **2 Dec 2027**, and Annex I (embedded products) to **2 Aug 2028**.
  - **Article 50 transparency obligations**, including machine-readable marking of AI-generated content under Article 50(2), stay on schedule from 2 Aug 2026, with a grace period to 2 Dec 2026 for systems already on the market.
  - The article does not discuss Article 12 logging specifically.
- The European Parliament (EPRS), Legal500 and Cuatrecasas also report that the Omnibus was published or entered into force — [EPRS brief](https://www.europarl.europa.eu/RegData/etudes/BRIE/2026/782651/EPRS_BRI%282026%29782651_EN.pdf); [Legal500](https://www.legal500.com/intelligence/european-union/technology/eu-digital-omnibus-on-ai-enters-into-force) (titles only; not read).

**I. C2PA Content Credentials: mature SDKs, but overlaps already-explored ideas**
- The CAI maintains open-source `c2pa-js` / `c2pa-web` and Node/Rust SDKs, and the C2PA spec is at v2.2 — [CAI c2pa-js](https://opensource.contentauthenticity.org/docs/sdk-repos/c2pa-js/); [C2PA 2.2 spec](https://c2pa.org/specifications/specifications/2.2/specs/C2PA_Specification.html)

**J. EUDI Wallet: a useful adoption hook, risky to integrate live**
- EUDI deadlines and formats — [Start With Identity](https://startwithidentity.com/blog/eudi-wallet-december-2026-deadline/)
  - Each EU member state must offer at least one EUDI Wallet by **24 December 2026**.
  - Private relying parties that must use strong authentication have to accept it by 24 Dec 2027.
  - The technical stack named is **OpenID4VCI / OpenID4VP** with **SD-JWT and mdoc** credentials and selective disclosure.
  - Several states are expected to launch minimum-viable wallets in Dec 2026. The article was last updated 17 Oct 2026.

### Inferences
**Maturity and risk ranking for a 5-day student build.** Effort assumes 2–4 developers who already have the Registry running.

| Pattern | Library | Effort on top of the Registry | Risk | Why |
|---|---|---|---|---|
| drand randomness (public lottery or sample) | plain HTTP + `drand-client` or tlock-js | 0.5–1 day | Low | One HTTP call; verifying the BLS signature is optional (tlock-js does it) |
| tlock timelock / commit-reveal | tlock-js | 1–1.5 days | Low–medium | Point it at quicknet, not testnet; test early that decryption works after the round |
| Salted-hash Merkle selective disclosure | WebCrypto + @openzeppelin/merkle-tree | 1–1.5 days | Low | Pure hashing, no new crypto |
| SD-JWT (RFC 9901) | @sd-jwt/core | 1.5–2 days | Low–medium | Repo archived Sep 2026 but usable; key handling is ours |
| Bitstring Status List | hand-rolled (gzip + base64url) | 0.5–1 day | Low | Simple to build yourself; the full VC 2.0 data-integrity proof stack is where the risk lies |
| Merkle transparency log + consistency + non-membership | hand-rolled RFC 6962 or a sparse Merkle tree lib | 2–3 days | Medium | Proof code is subtle; use RFC 6962 test vectors |
| Semaphore V4 membership | @semaphore-protocol/* | 2–3 days | Medium | Prebuilt circuits; downloading proving artifacts and browser proving time must be tested on day 1 |
| Shamir k-of-n + dead-man's switch | shamir-secret-sharing | 1–1.5 days | Low | Audited; the hard part is the UX of 3 trustee keys |
| ML-DSA hybrid signatures | @noble/post-quantum | 0.5 day | Low | Three function calls; signatures are 3.3 KB, so store them in the record |
| Custom circom/Noir circuit (e.g. "GPA ≥ 3.5" range proof) | circom/snarkjs, Noir | 4–5+ days | High | Trusted setup, circuit bugs, browser proving; would eat the whole week |
| BBS+ signatures (unlinkable disclosure) | various, immature in JS | 3+ days | High | VC-DI-BBS was not checked as final; few stable JS libs |
| zk-email | zk-email SDK | 3+ days | High | DKIM and regex circuits; demo depends on real mail providers |
| Live EUDI wallet / OpenID4VP | walt.id, EUDI reference wallet | 3+ days | High | Test wallets and certificates; better used as "compatible format" in the report |

- Rule of thumb: use **prebuilt cryptography** (drand, SD-JWT, Semaphore's ready circuits, noble) and keep the team's own code to **hashing and Merkle proofs**. Do not write a ZK circuit.
- Because the Registry checksum is SHA-256 of the raw text, every pattern should JCS-canonicalise its record before POST/PUT. The verifier page then recomputes it and compares it with `getChecksum(v)` on-chain. That one step is the base "uses the Registry properly" signal every pattern builds on.

### Gaps
- The quicknet beacon in-browser verification path in `drand-client` was not checked (only tlock-js docs).
- Semaphore V4 browser proof time and proving-artifact size were not found in the docs read. Measure on day 1.
- BBS+ (W3C VC-DI-BBS) status as of Dec 2026 was not checked.
- The `identity-common-ts` successor to sd-jwt-js was not reviewed.
- The Cure53 audit's scope and findings for shamir-secret-sharing were not read.

## 2. What demo moment makes the jury say "wow" in a 2-minute video?

### Takeaway
The strongest moments are ones where **mathematics, not the team, enforces the rule**, filmed live on Shadownet:
- a sealed file that nobody (not even the team) can open until a drand round arrives, and then opens by itself
- a verifier who learns "this person is one of the 40 enrolled students" but not who
- a fake serial or record rejected with a *proof of absence*
- a lottery result anyone can recompute in the browser from a public drand beacon

### Cited Findings
- tlock ciphertexts can be decrypted by anyone, offline, once the target round's signature is published, and not before (barring threshold collusion) — [drand timelock docs](https://docs.drand.love/docs/timelock-encryption/)
- quicknet publishes a beacon every 3 s, so a demo can pick a round about 60–90 s ahead and show it unlock on camera — [drand quicknet](https://docs.drand.love/blog/2023/10/16/quicknet-is-live)
- Semaphore proves membership without revealing identity, and a second proof from the same user in the same scope is rejected ("Nullifier already exists") — [Semaphore docs](https://docs.semaphore.pse.dev/llms.txt)
- SD-JWT lets the holder disclose only chosen claims (e.g. `firstname`) while the verifier still checks the issuer signature — [sd-jwt-js](https://github.com/openwallet-foundation/sd-jwt-js); [RFC 9901](https://rfc-editor.org/rfc/rfc9901.html)
- The local chain's clock can be set by the operator, so time-based demos must be filmed on Shadownet to be convincing — [REGISTRY.md](_repo_docs_genti/REGISTRY.md)

### Inferences
Suggested demo moments per pattern, each with a "try to cheat → it fails" beat:
- **Timelock:** a split screen with a countdown to drand round R. The team's own admin tries to open the file early and gets an error. At R the viewer's browser decrypts it without asking any server, and the hash matches the Registry version anchored days before.
- **Public randomness:** "We committed the candidate list in Registry version 3 at block X, *before* drand round R existed." Round R lands, the browser recomputes the shuffle, and the jury can paste the round number into api.drand.sh. Changing one name in the list changes the hash, which no longer matches version 3.
- **Selective disclosure:** one record, three audiences (buyer, recycler, regulator). Each sees a different subset of fields, all checked against the same on-chain checksum. Flipping one hidden byte makes the proof fail.
- **ZK membership:** a student submits an evaluation and the verifier shows "valid member of IT-2026 group, identity: unknown". The same student submits again and is rejected by the nullifier.
- **Non-membership / transparency log:** a counterfeit serial gives "proof: this serial was never issued (absence proof against root in Registry version 12)". A cloned serial gives "issued, but already activated on 3 Dec".
- **Post-quantum:** weak on its own as a demo moment. It works only as a one-line badge ("each version is dual-signed Ed25519 + ML-DSA-65, valid past 2035").
- Keep the crypto invisible in the video: one sentence on *what is guaranteed and by whom*, then show it failing for the cheater.

### Gaps
- No jury preference data exists for BlockJump. These are judgments, not evidence.

## 3. How does each pattern map onto Registry records + versions, and what concrete new product fits it?

### Takeaway
Every pattern maps cleanly: **on-chain** goes only the version checksum of a small JSON record. That record holds a commitment (Merkle root, ciphertext hash, group root, drand round, public key, status bitstring hash). **Off-chain** goes the payload, the proofs and the secrets. Versions record each state change: commit → reveal, group v1 → v2, log checkpoint n → n+1, status list update.

### Cited Findings
- On-chain is only each version's checksum, the JSON is off-chain, and each record has its own contract with `getChecksum(v)`, `totalVersions()` and an `Updated` event — [competition_and_registry.md](../Ide%20për%20BlockJump%20OIC%202026/competition_and_registry.md); [REGISTRY.md](_repo_docs_genti/REGISTRY.md)
- `sd` (hidden fields) is ignored in the local code, `find` is substring-only, and there is no uniqueness — [REGISTRY.md](_repo_docs_genti/REGISTRY.md)
- SD-JWT and mdoc are the EUDI Wallet credential formats — [Start With Identity](https://startwithidentity.com/blog/eudi-wallet-december-2026-deadline/)
- Bitstring Status List supports reversible `suspension` and irreversible `revocation` — [W3C](https://www.w3.org/TR/vc-status-list/)

### Inferences
Pattern catalogue with one new product idea each. All ideas were checked against ALL-IDEAS.md (#1–#43) and TOP-5.md. Overlaps are flagged.

---

#### P1. Timelock encryption + commit-reveal (drand tlock)
- **Mapping:**
  - Version 1 holds `{ciphertextSha256, drandChain, round, unlockTimeISO, ciphertextUri}`. The ciphertext itself lives in object storage or IPFS.
  - Version 2, written after the round, holds `{plaintextSha256, revealedUri}`.
  - The verifier checks four things: v1's block time is before the drand round time; the ciphertext hash matches v1; the decrypted plaintext hash matches v2; v1 and v2 match their on-chain checksums.
- **Idea: "Embargo" (C3), a vulnerability-disclosure deadline that enforces itself.**
  - A security researcher, or a Kosovo CERT, files a vulnerability report against a vendor.
  - The vendor gets the plaintext now. A public copy is tlock-encrypted to "today + 90 days" and anchored in the Registry.
  - If the vendor stays silent, the advisory unlocks by itself on day 90. Nobody can extend or bury it, and nobody can say "we were never told": the report's hash and anchor time are public.
  - The vendor can PUT a "fixed" version, which shows patch speed.
  - Buyers: CERTs, bug-bounty platforms, and software exporters facing EU CRA vulnerability-handling duties (OraZero's notes say CRA reporting applies from 11 Sep 2026).
  - **Overlap check:** BugNotary (#20) was dropped for "no payer". Embargo's new parts are the self-unlocking deadline and the CERT as buyer. Be ready to defend the payer question.
  - **Alternative C1 use:** a teacher seals the exam's answer key until the exam ends, so nobody (including the teacher) can quietly change it after seeing answers. This partly overlaps Zarfi (#3).
- **Effort and risk:** about 3 days total with the UI. The main risk is tlock-js defaulting to testnet.

#### P2. Selective disclosure (salted Merkle or SD-JWT) + status list
- **Mapping:**
  - The record holds `{issuer, schema, merkleRoot or sdJwtDigest, statusListRecordId, statusIndex}`. No personal or sensitive values go into the record.
  - The holder keeps the salts and values, or the SD-JWT with its disclosures.
  - A separate "status list" TAR holds the gzip+base64 bitstring. Every revocation or suspension is a PUT, so the on-chain history shows *when* each status change happened.
- **Idea: "Shtresat" (C2), a tiered-access product passport.**
  - One passport, three views: the **buyer** sees origin and composition; the **recycler** sees materials and dismantling; the **regulator or auditor** sees supplier names and lab results.
  - The verifier proves that every disclosed field belongs to the same anchored passport, without the manufacturer exposing trade secrets to competitors.
  - It answers a real worry of small Kosovo exporters ("a DPP exposes my suppliers").
  - **Overlap check:** product passports in general are explored (Pastër, CertPass, Trungu). The new part is *confidential* disclosure per audience. Present it as an upgrade layer, not a new DPP.
  - **C1 alternative:** "Referenca", an employment reference or work certificate. The employee reveals role and dates but hides salary and exit reason. Compatible with SD-JWT, the EUDI Wallet format. Partly overlaps StafiKyç (#6).
- **Effort and risk:** 2–3 days. Low risk.

#### P3. Zero-knowledge group membership (Semaphore V4)
- **Mapping:**
  - A "group" TAR holds `{groupId, merkleRoot, depth, size}`. Each enrolment change is a PUT, so the group's history is public but its members are not.
  - Each anonymous submission is a TAR holding `{message or messageHash, scope, nullifier, proof, groupVersion}`.
  - Nullifiers in records make double-voting visible to anyone.
  - Use our own index for the nullifier lookup, because `find` is substring-only and finds every version.
- **Idea: "Zëri" (C1/C3), anonymous but verified course evaluations.**
  - Only students enrolled in course X (the group is built from the faculty's enrolment list) can submit, one evaluation each per semester (scope = course+semester).
  - Nobody, including the faculty IT staff, can link an evaluation to a student.
  - The professor cannot claim the results were stuffed, because every submission has a valid proof and a unique nullifier, all anchored.
  - Fits C1's "public sector and academia" audience. The "certification" angle: certified results of a quality-assurance process, which accreditation bodies ask universities for.
  - **C3 alternative:** "Sinjali", anonymous incident sharing among verified peer organisations (e.g. bank CISOs). It overlaps threat-sharing (#26, dropped), so it is weaker.
  - **Overlap check:** not in ALL-IDEAS.
- **Effort and risk:** 3 days. Medium risk (proof artifacts, browser performance). Run the CLI template on day 1.

#### P4. Transparency log over all records + consistency and non-membership proofs
- **Mapping:**
  - The team runs an append-only Merkle log (RFC 6962 style) of every record id + checksum it issues.
  - A single "checkpoint" TAR gets a PUT every N entries or every hour with `{treeSize, rootHash}`.
  - Consistency proofs between checkpoint versions show nothing was removed or rewritten across the *whole* registry. The Registry alone proves integrity per record, not completeness.
  - A sparse Merkle tree keyed by serial or id gives **proof of absence** and **uniqueness**, the two things the Registry cannot offer (no uniqueness, substring `find`).
  - Optional "witness": a second party (e.g. a partner institution) re-signs each checkpoint in its own record.
- **Idea: "Seria" (C2), anti-counterfeit serial registry with absence proofs.**
  - A Kosovo producer (wine, honey, cosmetics) puts each bottle's serial into the log.
  - A shopper's scan gives three possible answers: genuine (inclusion proof); **never issued (absence proof)**; or issued but first activated elsewhere (activation = a version on that serial's record).
  - The brand cannot quietly add serials later to cover grey-market stock, because the checkpoints are anchored.
  - **Overlap check:** not the same as the explored DPPs. The novelty is uniqueness and completeness on top of the Registry.
  - **C3 alternative:** "Çelësat", key transparency for institutions' document-signing keys. A forged PDF signed with an unlisted key fails.
- **Effort and risk:** 3–4 days. Medium risk (proof code). Strongest "proper Registry use" story, because it openly fixes known Registry limits.

#### P5. Verifiable public randomness for fair draws and audit sampling (drand)
- **Mapping:**
  - Version 1 holds `{candidatesSha256, rules, drandRound}`, with the round chosen in the future.
  - Version 2 holds `{drandSignature, randomness, result}`.
  - Anyone recomputes `result = shuffle(candidates, sha256(randomness))`.
  - The key check: v1's block time is earlier than the drand round time.
- **Idea: "Shorti" (C2/C3), random inspection sampling that the inspected party cannot game.**
  - A buyer or regulator commits the list of batches or shipments. A future drand round then picks which batches go to lab testing.
  - The supplier cannot predict or bias the pick, and the inspector cannot pick favourites.
  - The same engine runs public lotteries (social-housing or kindergarten places) as a second market.
  - **Overlap check:** not in ALL-IDEAS.
- **Effort and risk:** 1.5–2 days. Lowest risk of all. Can be bolted onto any main idea as a "wow" add-on.

#### P6. k-of-n secret sharing + dead-man's switch
- **Mapping:**
  - The evidence file is AES-encrypted; the record holds `{ciphertextSha256, threshold k, n, trusteeKeyFingerprints, checkInPeriod}`.
  - Each check-in by the owner is a PUT. Block times prove when each check-in happened, and a gap longer than the period proves a check-in was missed.
  - Trustees hold Shamir shares, never anchored. When k trustees release, a "released" version is written.
  - Optionally combine with tlock: the switch also opens on a fixed date with no trustee needed.
- **Idea: "Siguresa" (C3), evidence insurance for journalists, auditors or whistleblowers.**
  - A journalist investigating procurement deposits evidence.
  - If she stops checking in, 3 of 5 trustees (newsroom, lawyer, NGO, ombudsperson, foreign partner) can open it, and every reader can verify it is the exact file anchored months earlier.
  - **Overlap check:** not in ALL-IDEAS.
  - **Adoption caution:** this is a sensitive use. The adoption plan should start with corporate use: board-level key escrow, or an "if the CTO is unreachable" break-glass procedure for admin credentials.
- **Effort and risk:** 2–3 days. Low crypto risk; medium UX risk.

#### P7. Post-quantum (ML-DSA) hybrid signatures for long-lived records: add-on, not a product
- **Mapping:** each version carries `{sig_ed25519, sig_mldsa65, pk fingerprints}`, with public keys in an issuer-key TAR. This adds about 3.3 KB per record off-chain. The chain still holds only SHA-256.
- **Use:** add it to any C1 record expected to live 40+ years (diplomas, licences), or to Gjurma e Pronës and Banesa në plan. Pitch line: "readable and unforgeable after quantum computers".
- **Effort and risk:** about 0.5 day. Low risk. Note the library is unaudited.

#### P8. AI-content and AI-act provenance: low priority because of overlap
- Article 50(2) marking of AI-generated content applies from Aug 2026 (grace period to 2 Dec 2026), and high-risk Article 12-type duties moved to Dec 2027/Aug 2028. A "log AI decisions" product now rests on a 2027 deadline and overlaps Mandati (#32) and "AI or real?" (#43). Not recommended as a new product. Use C2PA only if the team revives #43.

---

#### Top 3 pattern + idea pairs (5-day, student team)
1. **P4 Transparency log + absence proofs → "Seria" (C2 anti-counterfeit), or as the integrity layer of the team's current lead.**
   - Most "clever" for a technical jury: it adds uniqueness, completeness and proof of non-existence, which the Registry lacks, using only hashing.
   - Shows deep Registry use: checkpoints as versions, independent on-chain verification.
   - Medium risk; 3–4 days.
2. **P1 tlock timelock + commit-reveal → "Embargo" (C3 self-enforcing disclosure deadline).**
   - The best 2-minute video moment: a file nobody can open until the public drand round lands, then it opens in any browser.
   - Mature library. Fits C3's "concrete threat" requirement and the EU CRA story.
   - Low–medium risk; about 3 days.
3. **P3 Semaphore membership → "Zëri" (anonymous, verified, one-per-student course evaluations).**
   - Real zero-knowledge with no circuit writing. An instantly relatable demo for a Kosovo university audience.
   - Medium risk (test proof time on day 1); about 3 days.
- **Cheapest "wow" add-on for whichever idea wins:** P5 drand verifiable random sampling (1.5–2 days, low risk). It also fits the current lead OraZero: for example, a regulator randomly picks which incidents to audit, and the firm cannot predict which.

### Gaps
- No primary source was checked on whether EU ESPR delegated acts define per-audience access tiers for DPPs. The P2 "Shtresat" claim that tiered access matters to regulators is an inference.
- No Kosovo-specific evidence was gathered on demand for course-evaluation anonymity, counterfeit Kosovo products, kindergarten lotteries, or CERT disclosure deadlines. Each idea's 30% adoption plan still needs local sourcing.
- Gas cost and latency of frequent PUTs on Shadownet (e.g. hourly checkpoints) were not measured. Faucet limits (once per 24 h) may cap demo volume.

## 4. Any examples of hackathon winners or startups using these patterns (2024-2026)?

### Takeaway
The building blocks are well established in production:
- Sigstore Rekor v2 (transparency logs)
- drand quicknet and its timelock (League of Entropy, Cloudflare)
- Semaphore-based voting apps
- SD-JWT in the EUDI Wallet

I found no BlockJump-specific or Kosovo hackathon winners using them. The latest ETHGlobal finalist list checked leaned towards AI agents, with one "proves no logs are kept" privacy project.

### Cited Findings
- Sigstore runs a production transparency log (Rekor v2 GA, Oct 2025) used for software-signing attestations — [Sigstore blog](https://blog.sigstore.dev/rekor-v2-ga/)
- drand's quicknet and timelock are run by the League of Entropy (18 organisations, 22 nodes at launch). Cloudflare's Thibault Meunier wrote the `dee` client — [drand timelock docs](https://docs.drand.love/docs/timelock-encryption/)
- Semaphore's site lists apps built on it, including ZkDemocracy, zkVote, Super Secret ZK Ballot and PreciDatos (climate data disclosure) — [Semaphore site](https://semaphore.pse.dev/)
- ETHGlobal Cannes 2026 finalists, per crypto.news — [crypto.news](https://crypto.news/ai-agents-privacy-and-prediction-markets-define-ethglobal-cannes-2026-finalists/)
  - The list: ENShell, DIVE, maki, Défi, ALMA, npmguard, VEIL VPN, PaintGlobal, EVM PORST, Corpus.
  - The article highlights AI-agent safety, AI fact verification for prediction markets, and **VEIL VPN, which ETHGlobal describes as proving "no logs are kept"**.
  - The article does not say any finalist used ZK, commit-reveal or timelocks; any such design is the author's speculation.
- ETHGlobal showcase pages exist for ZK identity projects such as "zkyc", "omnipriv" and "sybilization" (titles only; not read) — [ETHGlobal zkyc](https://ethglobal.com/showcase/zkyc-zri0y); [ETHGlobal omnipriv](https://ethglobal.com/showcase/omnipriv-od2ft)
- The EUDI Wallet stack (OpenID4VP, SD-JWT, mdoc) is the regulatory target for all EU member states by 24 Dec 2026, and Compellio itself sells an EUDI Wallet backend — [Start With Identity](https://startwithidentity.com/blog/eudi-wallet-december-2026-deadline/); [competition_and_registry.md](../Ide%20për%20BlockJump%20OIC%202026/competition_and_registry.md)

### Inferences
- An SD-JWT-compatible credential format (P2) is the best *adoption-plan* link to Compellio's own strategy (its EUDI wallet backend). Say "our records can be wrapped as SD-JWT VCs for EUDI wallets" in the report, even if live wallet interop is not built.
- At big hackathons, ZK identity and AI-agent safety are crowded categories. In a Registry-focused local competition, timelock, verifiable randomness and transparency-log proofs are likely rarer and so more distinctive. This is a judgment; there is no data on other BlockJump entries.

### Gaps
- ETHGlobal showcase pages and prize lists for timelock or transparency-log projects were not read in detail (tool budget).
- No startup case studies (funding, customers) for drand-based lotteries or Semaphore evaluations were found.
- No public list of BlockJump OIC 2026 entries exists to check novelty against.
