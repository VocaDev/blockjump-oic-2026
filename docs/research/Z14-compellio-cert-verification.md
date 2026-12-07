# Z14: How Compellio's certificate verification works, and where Ura can differ

Date: 7 Dec 2026. Marks: ✅ checked at source, ⚠️ secondary or inferred, ❓ unverified. Code was read from fresh clones (DCAP.Web 341ddd7, 1 Dec 2026; dcap-asset-explorer 02bebaa, Jun 2025). Nothing starred, forked, edited or committed.

## 1. AlmaMint

| Topic | Finding | Mark |
|---|---|---|
| What | Course/diploma certificates issued as **soulbound NFTs (ERC-721)**, "minted into each student's wallet"; built and run by Compellio S.A. | ✅ [S1] [S2] |
| Launch | 5 Jun 2024. Site still live (v1.2.0, "production"), footer (c) 2024. | ✅ [S1] [S2] |
| Users | Only one named: Univ. of Luxembourg, Master of Entrepreneurship & Innovation, IT Bootcamp. No other customer, no 2025-26 news found. | ✅ [S3]; "nothing newer" ⚠️ |
| Issue flow | Issuer admin platform: onboard recipients, mint, revoke. Claim page `/course/{slug}`: email one-time code, then wallet signature challenge, then confirm. | ✅ [S2] (routes in page source) |
| Verify flow | A **public token page** `/token/{contract}/{tokenId}` plus a metadata API `/api/assets/{contract}/{id}`. Holder shares the URL (LinkedIn/CV). No QR, no PDF, no bulk check seen. | ✅ [S2]; QR/bulk absent ⚠️ |
| What a verifier sees | Labels in the page code: Course (title, code, description), Owner wallet, Registrar (issuer name, logo, wallet), Recipient (**locked unless authorised**), Issued On, Contract, Token ID, Blockchain. No status, accreditation or revocation label. | ✅ [S4] (label scan; I saw no live token) |
| Chain / standard | Marketing says "major EVM chains". The deployed config lists **Polygon only** (default and available). No W3C VC, Open Badges, EBSI or EDC mentioned. | ✅ [S2]; VC/EDC absent ❓ |
| Revocation | Provider can "invalidate issued tokens in the event of force majeure"; holder can burn. Not shown on the public token page. | ✅ [S5] [S6] |
| Privacy | "GDPR compliant"; holder controls personal data; selective disclosure of properties (paper linked on SSRN, not opened, blocked). | ✅ [S5]; paper ❓ |
| Price | None public: "book a demo, request quote". | ✅ [S5] |
| Live or pilot | Live product, one public pilot customer. | ⚠️ |
| Our own note | A team member could not claim a certificate because the wallet check failed. | ⚠️ (RESEARCH.md:77) |

## 2. Compellio's generic verification (Registry stack)

- **Contract (the only trust anchor).** `TAR.sol` keeps `checksum[version]`; `getChecksum`, `totalVersions`, `hasChecksum`, `getVersion` and the `Updated(version, checksum)` event are public views. ✅ [C1: `contracts/` in DCAP.Web's embedded ABI, `Contracts/ContractDefinition/DCAPv2Definition.cs:28,54`; interface text in `tar-smart-contract/README.md:5`].
- **Checksum** = SHA-256 of the JSON text, computed at write time: `RestApi/Models/V1/TAR.cs:53-55` hashes `tar.Data.RootElement.ToString()` (not a real RFC 8785 pass). The contract README tells users to canonicalise first (`tar-smart-contract/README.md:96`; `dcap-token-smart-contract/README.md:69`, RFC 8785). ✅ [C1] [C2]
- **The Registry GET never asks the chain.** `GetAsync`/`GetByVersionAsync` read a local index file (`TAR.cs:106,108`); `TARContract.GetChecksum` exists (`Contracts/TARContract.cs:168`) but has **no caller**. So "verify" is not built in: a verifier must recompute the hash and call `getChecksum(version)` itself. ✅ [C1]
- **Endpoints for it:** `GET /api/v1/TAR/{id}`, `/version/{id}:{n}`, `/version/raw/...`, `/version/canonicalized/...` (`TARController.cs:145,188,225,262`). The "canonicalized" one returns the same `RootElement.ToString()` as raw (`:290`), so it is not canonicalised. ✅ [C1] Pin the exact bytes in our evidence bundle.
- **Selective disclosure stub.** `POST /sd/{tarID}` takes a salt-hash dictionary and ignores it (`TARController.cs:166-179`); `_sdHashes` is null in every README example (`README.md:197`). ✅ [C1]
- **Explorer (`dcap-asset-explorer`)** is a gallery for cultural-asset passports, not a verifier. It lists via `/TAR/find` (`lib/api.ts:148,282,390`), shows checksum and version (`components/asset/AssetPropertiesCard.tsx:182-196`), a block-explorer link built from the TAR id (`app/asset/[id]/page.tsx:235`) and a "registration date" taken from the contract-creation transaction (`:23-47`). It **does not recompute the hash**, does not list versions, and its `VerificationBadge` just prints the id and is imported nowhere (`components/VerificationBadge.tsx:18`). No QR, no i18n, no login. ✅ [C3]
- **Issuer identity / keys.** The root profile defines `organization_key` = `public_key` + `issued` (`DCAP.Web/README.md:105-117`, example `:276-278`); the IETF draft says an "end of validity date" may be added and that data may be signed with it, e.g. JWS (`draft-avrilionis-satp-asset-profiles.xml:86-94,195-200`). The Artefacts Registry draft says every API call is JWS-signed (`...registry.md:235-241`). **DCAP.Web implements none of it**: no JWS code, the API-key checks are commented out (`TARController.cs:53-60`). The drafts have no revocation or rotation text (grep found none). ✅ [C1] [C4] [C5]
- **Built-in QR/verify page:** none found in either repo. ✅ [C1] [C3]
- **Time:** the API has no timestamp; only block time of `Updated` gives "recorded no later than" (docs/REGISTRY.md:6, project notes). ✅ internal

## 3. Other Compellio credential work (brief)

- **Tru-IP AMiCA:** tokenised **Digital Cultural Asset Passports** (DCAP) for cultural objects, Europeana model; TrustChain project page says access is for its community only. Not a certificate verifier. ✅ [S7]
- **2021 SSI with Talao wallet** (DLT Gateway): headline only, article redirects away. ⚠️ [S8]
- **EUDI wallet demo with Snappi (5 Sep 2026):** banking KYC, not diplomas. ⚠️ (A-jury.md:23)

## 4. Gaps (what their verification does NOT do)

| Check | AlmaMint | Registry + explorer | Mark |
|---|---|---|---|
| Issuer accreditation on the issue date | No field; registrar is just a wallet | Not modelled | ✅ [S4] [C3] |
| Issuer key rotation / revocation history | No key concept (wallet only) | `organization_key` has `issued` only; no history | ✅ [S4] [C4] |
| Bulk check for HR | Single token URL only | `find` is a search, no batch verify | ⚠️ not seen |
| Evidence bundle that outlives the platform | Needs almamint.io page (chain has token, metadata via their API) | Needs their API or ours | ⚠️ inferred |
| No-login, multilingual verify | Page is public; English only; holder needs wallet to claim | Public; no i18n | ✅ [S2] [C3] |
| "Changed / backdated" verdict | Token is immutable; no verdict | Shows checksum, never recomputes | ✅ [C3] |
| Salted personal data off-chain | Recipient locked to "authorised accounts" (different model) | `_sdHashes` stub, ignored | ✅ [S4] [C1] |

## 5. "Do it better" list for Ura

Better than AlmaMint and the explorer, each tied to a gap:
1. **Valid-on-the-day verdict:** issuer accreditation as versioned TARs; answer "was X accredited on date D" (gap 1).
2. **Key history:** per-issuer `organization_key` with `issued`, plus end date and revoked flag as new versions; show the key valid at issue time (gap 2). Uses their own profile field.
3. **Recompute, don't trust:** verifier fetches the exact version bytes, hashes, and compares to `getChecksum(v)` on chain; show the three-way match (gap 6: "unchanged / changed / backdated").
4. **HR bulk check:** upload a list or CSV, get match / revoked / not found per row (gap 3).
5. **Portable evidence bundle:** JSON/ZIP with payload bytes, hash, chain, contract, tx, block time, key at the time; verifiable offline and without Ura (gap 4).
6. **No wallet, no login, sq/de/en:** QR on paper opens a verdict page; recipient needs no wallet (gap 5). AlmaMint needs email OTP plus a wallet signature to claim.
7. **Salted hash, no names on chain:** implement what `_sdHashes` only stubs (gap 7).
8. **Accept AlmaMint tokens as an input** (paste token URL, add issuer-status verdict): shows we complement them. ⚠️ idea, untested.

Copy from Compellio (so the jury sees their stack used as intended):
- **TAR profiles via `@context`:** root profile -> issuer profile -> certificate TAR, with `organization_key` (`README.md:105,176`).
- **Their explorer link and block time:** deep-link every TAR to the block explorer as `…/address/0x{contract}` and show the creation-tx time the same way (`page.tsx:23-47,235`); also link our TAR ids into dcap-asset-explorer.
- **Their hash recipe, done properly:** SHA-256 over RFC 8785 JSON, version URLs `/version/{id}:{n}`, `Updated` event for time.

## 6. Risk and positioning

- The jury includes Compellio people who built AlmaMint (A-jury.md:26). A plain "diploma QR on a chain" reads as AlmaMint again and ignores the Registry. ⚠️ inference
- Different design, so not a clone: AlmaMint = NFT per student, wallet, Polygon, their own contracts. Ura = Registry TARs, versioned issuer status, no wallet, Etherlink. ✅ (sections 1-2)
- **One sentence:** "Ura does not issue another token; it adds the missing answer on top of any certificate, including AlmaMint's: was the issuer accredited and its key valid on the day, provable from the Registry's own versions."
- Be polite about AlmaMint: name it as a complement and a possible input, never "better than".

## Sources

Site/press
- [S1] https://www.siliconluxembourg.lu/compellio-launches-tokenized-educational-credentials-with-almamint/
- [S2] https://almamint.io (home, `/providers`, `/faq`; routes and `networks` read from page source, `/build/manifest.json`)
- [S3] https://chronicle.lu/category/ict-services/50090-almamint-launches-enabling-issuance-of-blockchain-verified-digital-certificates
- [S4] https://almamint.io/build/assets/View-56a4160c.js (token page component, built from `resources/js/Pages/Token/View.tsx`)
- [S5] https://almamint.io/providers ; [S6] https://almamint.io/legal/terms (burn clause)
- [S7] https://trustchain.ngi.eu/tru-ip-amica/
- [S8] https://corporatenews.lu/en/archives-shortcut/archives/article/2021/11/compellio-s-dlt-gateway-offers-new-ssi-capabilities-with-talao-s-wallet (redirects, not read)

Code (paths relative to each repo)
- [C1] https://github.com/compellio/DCAP.Web (README.md, RestApi/Models/V1/TAR.cs, RestApi/Controllers/V1/TARController.cs, Contracts/TARContract.cs)
- [C2] https://github.com/compellio/tar-smart-contract ; https://github.com/compellio/dcap-token-smart-contract
- [C3] https://github.com/compellio/dcap-asset-explorer
- [C4] https://github.com/compellio/draft-avrilionis-satp-asset-profiles
- [C5] https://github.com/compellio/draft-avrilionis-satp-artefacts-registry

Not reached: SSRN selective-disclosure paper (403), compell.io (refused connection), Compellio Medium post on AlmaMint (title only, ❓), any live AlmaMint token (❓).
