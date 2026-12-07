# Competition and white space: BlockJump OIC 2026 (update of 7 Dec 2026)

Scope: this extends COMPETITORS-6-DEC.md, RESEARCH-6-DEC.md, MARKET-TRENDS-6-DEC.md and competition_and_registry.md. Facts already in those files are not repeated.

Status as of Mon 7 Dec 2026, about 11:40 UTC. Deadline is Sun 13 Dec, 23:59 CET. Compellio scores on 14-16 Dec.

Marks used below:
- ✅ means the page or file was read.
- ⚠️ means only a snippet was seen, or the item is partly confirmed.
- ❓ means unverified, or our own inference.

Students are not named. Rivals are referred to by repo label only.

Access limits:
- The GitHub repo API (`gh api repos/...`) is blocked in this session for third-party repos. Search and code search worked, and READMEs were read from raw.githubusercontent.com. Commit counts and file trees of new repos therefore could NOT be checked.
- LinkedIn, Instagram and Discord were not reachable. A web search for BlockJump + Compellio + Kutia on LinkedIn returned only unrelated profiles.
- The Telegrafi BlockJump article failed to load again.

## 1. Rival scan update: who is in the field and which spaces are crowded or empty

### Takeaway
The public field grew from 11 to 14 repos in about 17 hours. All three new entries are serious:
- a C2 refurbished-laptop passport (ReLoop)
- a C3 NGO-report version check for grant funders (ChainLogic), already live on its own domain
- a C1 repo that re-scoped to student election results

C2 now has 4 public rivals: 2 battery passports, 1 laptop passport and 1 timber passport. C3 has 3: an audit log, a generic file fingerprint, and NGO reports.

Still EMPTY in every public repo:
- cultural heritage or museum objects (Compellio's own reference profile)
- agri-food or wine
- backups and ransomware recovery
- environmental or sensor data
- municipal permits
- any use of TAR-to-TAR links or the organisation-key and facets concepts from Compellio's IETF drafts

### Cited Findings
**New or changed since 6 Dec, about 19:00 UTC**

- **trimiiss/Challenge_2, "ReLoop Passport" (C2), NEW to our list.**
  - The idea: DPPs for refurbished laptops. A refurbisher records identity, components, inspections, repairs, replaced parts, warranty and evidence files. Each update is a new Registry version.
  - Buyers scan a QR code and see what is verified and what is **not** verified. Each page recomputes `SHA-256(JCS(data))` against both the Registry checksum and the passport's smart contract.
  - The Registry image is pinned to `ghcr.io/compellio/dcap-web:v0.0.9`. The README documents the "Registry update bug (fixed in v0.0.8)". It has `npm run smoke` (create → read → update → history → verify), tests, lint and a two-minute demo path. `docs/adoption-plan.md` and `docs/submission-report-draft.md` exist.
  - Created 3 Dec, pushed 6 Dec 21:39 UTC.
  - Maturity looks high from the README, but commits and tests were not counted (API blocked).
  - Sources: [README](https://raw.githubusercontent.com/trimiiss/Challenge_2/main/README.md) ✅; code search hits for `src/lib/registry/client.ts` and `docs/adoption-plan.md` ✅
  - ❓ The same GitHub account also owns the C3 audit-log repo, and the rules say "one team per person". Either one account hosts two teams or there is an eligibility question. This is not ours to raise, but it means the strongest C3 rival's engineering may be spread across two projects.

- **nisigma1/chainlogic, "ChainLogic" (C3), NEW.**
  - The idea: a funder checks that a copy of an NGO's report matches the version the NGO submitted. The operator registers the report and sends the auditor a receipt plus a separately delivered confirmation code. The auditor can still verify v1 after v2 is registered.
  - The README is in Albanian, has a CI badge, is at v0.3.1-local.1, and uses a two-role demo (operator and auditor).
  - It has a public site, chainlogic.vip, with a no-account sample, plus a Windows one-click launcher and a local simulator mode. Ports are 16060/18545.
  - It patches Registry v0.0.7 for the double `0x` PUT bug, which suggests it has not moved to v0.0.9.
  - Created 6 Dec 22:27 UTC, pushed 7 Dec 03:31 UTC. Maturity looks medium-high: a live site and CI.
  - Source: [README](https://raw.githubusercontent.com/nisigma1/chainlogic/main/README.md) ✅
  - Its closest overlap is with sentinelproof (document version trail). Its niche is new: **grant and donor reporting** (NGO → funder/auditor).

- **ethanhunthere/sequent (C1), RE-SCOPED.**
  - The GitHub description now reads "Verifiable student election result certificates for BlockJump Challenge 1". It was earlier described as an OCR diploma check. No push since 27 Nov.
  - Source: GitHub search API, 7 Dec ✅
  - ⚠️ The README and the description may disagree.

- **Not rivals.** JSapz/BlockJump (created 26 Nov) has a one-line README, "# BlockJump", and its intent is unknown ⚠️. henar102/Blockjump, sagecottrell/blockjumper and about 40 other "blockjump" repos are games ✅.

- **No new public C1 or C3 entries** beyond the above. Searches run on 7 Dec:
  - repository search: `blockjump`, `blockjump in:readme`, `compellio`, `shadownet`, `dcap-web`
  - code search: `"api/v1/TAR"`, `compellio registry`, `"urn:tar"`, `blockjump compellio`, `ghcr.io/compellio`, `bcbcti`, `"Tokenised Asset Record"`, `etherlink 127823`
  - The code search for "Tokenised Asset Record" also hit `katepallewarprathmesh-sketch/AasthiChain`. It is unrelated: an Indian asset project, not BlockJump ⚠️.
  - "shadownet" returns only unrelated projects. Search for it as `etherlink 127823` instead. That query found no BlockJump repos beyond those already known.

- **Our own repo is public.** `VocaDev/blockjump-oic-2026` appears in the code search for `compellio registry`, `bcbcti` and `blockjump compellio`. Rivals can read our ideas ✅.

**Field map, 7 Dec** (public repos only; private repos are invisible)

| Challenge | Count | Idea spaces taken |
|---|---|---|
| C1 | 5 | University diplomas (3), workshop certificates (1), student-election results (1) |
| C2 | 4 | EV or traction battery passport (2), refurbished laptops (1), timber/furniture (1) |
| C3 | 3 | Merkle-anchored audit log + BCBCTI output (1), generic file/release fingerprint (1), NGO grant-report versions (1) |

### Inferences
- **Crowded (avoid unless the angle is new):**
  - C1 diplomas
  - C2 batteries and electronics, now 3 of 4 C2 entries. A circular-electronics passport would be the third in that lane.
  - C3 "document/file version check": sentinelproof plus ChainLogic. Any "verify a PDF is the original" idea now meets two rivals, one with a live site.
- **Empty (no public repo touches it):** see the list in the Takeaway above.
- **Rising bar on hygiene:** two of the three new entries pin the Registry version, ship a smoke test against the real Registry, and say plainly what the checksum does **not** prove. "Matches the report" plus honest limits is becoming table stakes.
- **Most rivals build their own "verified / not verified" UX.** A team that shows **issuer identity** (organisation key, JWS) is still unique. ReLoop says what is "not verified" but uses one Registry wallet.

### Gaps
- Commit counts, test counts and video presence for ReLoop and ChainLogic are unverified because the API is blocked.
- No LinkedIn or Instagram announcements from teams were found. Discord member counts are unknown.
- Private repos and teams that push only at the deadline are invisible. Expect the real field to be larger.

## 2. What the organisers themselves name: use cases, keywords, products to avoid, hints nobody took

### Takeaway
Beyond the briefs' examples (already in competition_and_registry.md), Compellio's own artefacts point heavily to areas no team has used:

- **"DCAP" literally stands for "Digitized Cultural Asset Passport".** The Registry repo (DCAP.Web) is named after a cultural-heritage passport. Compellio's IETF Asset Profiles draft uses a museum object as its worked example.
- **The Registry design has unused concepts:**
  - TAR-to-TAR references (owner, venue)
  - an organisation public key per issuer
  - "facets" such as owner transferability, confiscatability, collateralisability and jurisdiction
  - signed (JWS) API calls
  - append-only archive (DELETE = archive)
- **Compellio's sandbox and NGI work:** a construction-sector circular DPP and IP management for cultural assets.

### Cited Findings
**IETF draft "Asset Profiles for Asset Exchange"** (Compellio S.A. + MIT; repo pushed 6 Dec 2026) — [draft XML](https://raw.githubusercontent.com/compellio/draft-avrilionis-satp-asset-profiles/main/draft-avrilionis-satp-asset-profiles.xml) ✅
- TARs reference an Asset Profile through `@context`. Profiles are JSON-LD and domain-specific.
- The worked example is a "Digitized Cultural Asset Passport". The draft says a cultural asset passport "can be seen as a certificate that is issued by a public authority in a given jurisdiction, uniquely defining the specific asset".
- That example combines:
  - Real-World-Asset fields: RFID `digital_carrier_id`, description, current storage and location
  - Digitized-Asset-Record fields: a DOI-style URL
  - an "Asset Authority" public key (DID), so signatures can be verified independently
- "Organisation key" is a public key plus issue date, "may be extended with … end of validity date of the key".
- The draft lists these facets:
  - network transferability
  - owner transferability
  - tradeability
  - taxability
  - collateralisability
  - confiscatability
  - jurisdiction, with a link to the law

**IETF draft "Artefacts Registry"** (repo pushed 6 Dec 2026) — [draft md](https://raw.githubusercontent.com/compellio/draft-avrilionis-satp-artefacts-registry/main/draft-avrilionis-satp-artefacts-registry.md) ✅
- The Registry is append-only: "Once registered, artefacts cannot be removed. New versions are appended."
- "All API calls must be signed, using JSON Web Signatures."
- A TAR can be "configuration data, execution log, network identifier … real estate, art, company shares, or even intellectual property".
- The POST example is an **event ticket**: a performance at a venue, with the owner and venue as other TARs (`urn:tar:…`) and a price.
- "TAR Deletion … Archives the TAR."

**Other Compellio GitHub repos** — [GitHub search user:compellio](https://github.com/compellio) ✅
- `tz-verifiable-data-registry` (2022) holds an issuer registry (DIDs, status Active / Deprecated / In Conflict) and a schema registry with issuer-to-schema mappings — [README](https://raw.githubusercontent.com/compellio/tz-verifiable-data-registry/main/README.md) ✅
- `tz-open-asset-traceability` (2022), `tar-smart-contract` (2024), `dcap-token-smart-contract`, `dcap-asset-explorer` ✅ (names only)
- Two further IETF drafts were updated 6 Dec 2026: SATP setup stage and asset schema architecture ✅ (names only)

**compellio.com** — [compellio.com](https://www.compellio.com/) ✅
- It lists 15 sectors:
  - AI & Cybersecurity
  - Supply Chain
  - Finance
  - Energy & Sustainability
  - Agriculture & Food
  - Manufacturing & IoT
  - Real Estate & Construction
  - Insurance & Securitisation
  - Education
  - Health & Pharma
  - Mobility
  - **Culture & Art**
  - Public Admin
  - E-Commerce
  - DeFi
- Logos include Técnico Lisboa, LIST, Infrachain, World Farmers' Organisation, Confagricoltura, Guala Closures Group (bottle closures) and Vigneti Massa (a winery).
- It claims "Winner GovTech 2025". Which award this is was NOT identified ❓.

**EU Blockchain Regulatory Sandbox** (Compellio + Uni Systems, 1st cohort) — [Corporate News](https://www.corporatenews.lu/en/archives-shortcut/archives/article/2023/09/pan-european-distinction-for-compellio-and-uni-systems-in-the-1st-eu-blockchain-regulatory-sandbox) ✅
- Its DPP work has an initial focus on "circular supply chains within the construction sector".
- The legal review covers manufacturing, agri-food, energy and culture ("identification of cultural goods and their safe circulation, management of intellectual property").

**NGI TrustChain "Tru-IP AMiCA"** (Compellio) — [trustchain.ngi.eu](https://trustchain.ngi.eu/tru-ip-amica/) ✅
- A demonstrator for the lifecycle of Real World Cultural Assets using tokenised Digital Cultural Asset Passports.
- Covers IP of cultural assets and derivative works, Creative Commons, the EU cultural-heritage data space and the Europeana Data Model.

**Products to avoid copying**
- AlmaMint: education-credential tokens
- EUDI Wallet backend and app
- the Tokenisation Gateway with tokenised fund onboarding
- the DPP sustainability solution
- the Tru-IP AMiCA cultural passport demonstrator

These come from the compellio.com and TrustChain pages ✅.

### Inferences
- **Hints nobody took ❓:**
  1. Cultural objects as TARs. This is the origin of the Registry's own name.
  2. Issuer keys and signed records (organisation key, JWS). Every rival uses one Registry wallet, so "who wrote it" is unproven everywhere.
  3. TARs that point to TARs: an owner, issuer, venue or lab as its own record.
  4. Facets, a machine-readable "can this be transferred / confiscated / pledged" flag.
  5. Agri-food and wine, which appear among Compellio's own logos.
  6. Construction-sector circular DPP. Note: "construction-product passport" is already #42 in ALL-IDEAS.
- Using the profile pattern (`@context` → Profile TAR) and an issuer key would read to Compellio as "uses the API the way we designed it". This is the 70% lever, independent of domain.
- Building a cultural-asset passport that is a clone of Tru-IP AMiCA would be "copying Compellio". A **Kosovo-specific workflow** (loans, custody, restitution evidence) on top of their profile pattern is the safer framing. ❓ Ask on Discord whether a culture use counts as C1 (public-authority certificate) or C2.

### Gaps
- The exact wording of the briefs' keyword lists beyond what competition_and_registry.md holds could not be re-read (kutia.net blocked to curl).
- No organiser social posts were found that hint at preferred use cases.
- The GovTech 2025 award is unidentified.

## 3. What won earlier Compellio, Luxembourg, Kutia and EU registry hackathons

### Takeaway
No earlier BlockJump OIC edition exists publicly, and no Kutia or BlockJump hackathon results were found for 2024 or 2025. The closest precedent is the **Infrachain Challenge**: Luxembourg Blockchain Lab member Infrachain, 2020-2023, held on Luxembourg's Public Sector Blockchain. Its winners share a pattern:
- one concrete **public register or regulator workflow**
- a quantified saving or fraud story
- a 10-minute pitch to a jury chaired by the ministry or regulator

Winners were rarely generic.

### Cited Findings
- **Infrachain 2020** (23-24 Sep, 30 h, Public Sector Blockchain) — [Chronicle](https://www.chronicle.lu/category/awards/34083-neofacto-wins-1st-infrachain-challenge) ✅
  - Winner: Neofacto "ClaimIT!", citizen authorisations, with the use case of **disabled-parking permits** and an estimated **€150,000 a year** saved on printing.
  - Runners-up: Filedgr (certified data transfer) and PwC-Tokeny "Trust Care" (healthcare fraud).
  - Prizes €5,000 / €3,500 / €2,000. "A few points" separated 4th from 1st.
- **Infrachain 2021** (5-6 Oct; digital credentials and wallets) — [Chronicle](https://www.chronicle.lu/category/fintech/37953-letsfixid-wins-infrachain-challenge-2021) ✅
  - Winner: Let'sFixID "MEETS ID", **e-prescriptions** between doctors, pharmacies and insurers.
  - Runners-up: LIST, e-waste treatment with rewards; Edda, citizen consent over data.
- **Infrachain 2022** (29-30 Nov; "Accelerating Public Sector Energy") — [Chronicle](https://chronicle.lu/category/ict/43548-zeroknowledge-wins-infrachain-challenge-2022) ✅
  - Winner: ZeroKnowledge, privacy-preserving energy-consumption data with gamified saving.
  - Jury chaired by the Ministry for Digitalisation.
- **Infrachain 2023** (15-16 Jun; national **dwelling register**) — [Chronicle](https://www.chronicle.lu/category/awards/45655-filedgr-wins-infrachain-challenge-2023) ✅
  - Winner: Filedgr "Dwelling Before Selling", hierarchical NFTs with a parcel root and units holding real-estate, property-rights and personal-rights data.
  - Runners-up: LuxCertify (dwelling certificates) and Digiblock (dynamic register).
  - Note: this is close to our "Banesa në plan" and Gjurma ideas. Organisers' network has seen and rewarded it.
- **Infrachain x Tezos 2023** (28-29 Nov; financial compliance) — [Chronicle](https://chronicle.lu/category/awards/47658-vdl-digital-ventures-wins-infrachain-tezos-challenge) ✅
  - Winner: vDL "CSSF DLT Financial Reporting System", **regulatory reporting to the supervisor**.
  - Runners-up: EY CompliChain (climate-risk audit trail) and DigiBlock (fund reporting).
  - The jury came from ABBL, the CSSF and Luxembourg for Finance.
- **NGI TrustChain hackathon** (17-25 Nov 2025, 19 teams) — [TrustChain](https://trustchain.ngi.eu/trustchain-hackathon-announcing-the-winners-and-stats/) ✅
  - Winners: QX Trust "TourismGPT", an **on-chain AI model owned by a city and publicly auditable**; and FreeBonde, an agritech RWA.
  - Teams had to integrate existing TrustChain-funded technologies, much like "must integrate the Registry API" here.
- **LuxDev Kosovo funds** ("Eight bold innovations", 17 Nov 2025) — [LuxDev](https://luxdev.lu/en/news/eight-bold-innovations-shaping-kosovos-future) ✅
  - Winners were SME digitalisation (IoT/ERP, MES, AI dashboards), smart-city poles and **circular economy** (wood waste to panels, recycling, recycled-plastic pipes).
  - No blockchain, BlockJump or Compellio mention. This shows what the **funder** (Luxembourg aid) values in Kosovo: SMEs, jobs and the circular economy.
- **EBSI verifiable-credential use cases** listed by the Commission include Licence to practice, Municipality credentials, Micro-credentials, Transcript of records and the European Qualification Passport for Refugees — [EBSI wiki search results](https://ec.europa.eu/digital-building-blocks/sites/display/EBSI/Licence+to+practice) ⚠️ (titles only, pages not read)

### Inferences
- **Winning pattern ❓:**
  1. Name one real register or authority and its exact workflow (parking permits, prescriptions, dwelling register, CSSF reporting).
  2. Give one number: a saving or a fraud figure.
  3. Show a demo of the authority's view, not only the citizen's.
  4. Tie it to a law or reporting duty.
- Technical depth mattered less than fit. In 2020 the gap between the top four was "a few points".
- Juries in this network are ministry- or regulator-chaired. For BlockJump, Compellio scores first. Speaking Compellio's design language is therefore the depth signal: profiles, issuer keys, versions, verification.
- Real estate and dwelling registers have already been rewarded in Luxembourg (2023). That makes our property ideas familiar to the organisers' network: good for fit, weak for "unique".

### Gaps
- No BlockJump 2024 or 2025 hackathon or edition results were found. This 2026 OIC appears to be the first.
- No Compellio-run hackathon results were found.
- Kutia's own hackathon history was not found.
- The Infrachain articles give no scoring rubric.

## 4. White-space directions (underserved by rivals, aligned with organisers, not in ALL-IDEAS.md)

### Takeaway
Six directions fit "empty in the public field" plus "matches a Compellio signal". Each was checked against all 43 ALL-IDEAS.md rows and the TOP-5 names (OraZero, Banesa në plan, Gjurma, Ura, Pamja, Origjinali, Mandati, Kush e pa, Dosja e Dëmit). The strongest on uniqueness × organiser fit are #1 and #2.

### Cited Findings
| # | Direction | Challenge | One-line idea | Organiser signal | Kosovo or EU hook | Nearest rival or ALL-IDEAS row |
|---|---|---|---|---|---|---|
| 1 | **Museum and heritage object passport** ("Pasaporta e Artefaktit") | C1 (public-authority certificate) or C2 ❓ | Each object in a Kosovo museum gets a TAR on a cultural profile; loans, restorations, moves and custody are versions signed by each institution; a border or police officer scans the tag to see "registered, on loan to X, not for export" | DCAP = Digitized Cultural Asset Passport; IETF example ✅; Tru-IP AMiCA ✅ | 1,247 artefacts reportedly held in Serbia since 1999; only one returned — [Koha](https://www.koha.net/en/kulture/kosova-mund-ta-kerkoje-kthimin-e-artefakteve-nga-serbia-edhe-me-gjykata) ✅. Neolithic objects found in Germany in 2005 were returned only in 2013 after "long period of expertise" to prove origin — [Archaeology](https://archaeology.org/news/2013/02/25/130225-kosovo-germany-neolithic-artifacts/) ✅ | No rival ✅. ALL-IDEAS: closest is ArkivSeal #13 (archive boxes) and Filigran ID #29 (craft ID, dropped). Neither is museum custody ✅ |
| 2 | **Signed-issuer layer: "who wrote it"** | Any (best on C2) | Each organisation registers its key as an Organisation TAR (with validity dates); every record carries a JWS the verifier checks against that TAR, so "unchanged" becomes "unchanged AND written by lab Y" | IETF organisation key and JWS-signed calls ✅; tz-verifiable-data-registry issuer status ✅ | Fixes the gap every rival has (one Registry wallet) ✅ | Ura's accreditation-as-TAR is close but C1-only. As a **cross-cutting differentiator** it is not a row in ALL-IDEAS. Treat it as an add-on, not a standalone idea ❓ |
| 3 | **Wine e-label passport** | C2 | The QR on a Kosovo wine bottle opens the EU-required ingredients and nutrition e-label as a versioned TAR, with lab analysis and bottler signed per batch; a changed recipe becomes a new version, not a silent edit | Agriculture & Food sector; winery and closure firms among Compellio logos ✅ | EU rule since 8 Dec 2023: ingredients and nutrition may be given by QR e-label; allergens and energy stay on the bottle — [European Commission](https://agriculture.ec.europa.eu/media/news/new-rules-wine-labelling-enter-application-2023-12-07_en) ✅. ❓ Whether it binds imported wine is not stated on that page; Kosovo wine export volumes not checked | No rival ✅. Not in ALL-IDEAS (Pastër #4 is milk) ✅. "Wine" was named only as a candidate product in competition_and_registry.md |
| 4 | **Clean-restore-point proof for backups (ransomware)** | C3 | Each night a backup manifest (file hashes, size, job ID) is sealed as a version; after an attack, the verifier shows the last backup sealed before the first sign of intrusion and flags any backup edited later | Brief: "integrity of data, logs or documents" ✅ | Albania 2022: attackers were inside about 13 months before the July 2022 ransomware and wiper attack — [ITPro](https://www.itpro.com/security/cyber-warfare/369033/microsoft-iranian-hackers-breached-albanian-government-more-than-a-year-before-main-hack) ✅ | sentinelproof hashes generic files, a partial overlap. Not in ALL-IDEAS (KutiaZezë #14 = server logs; AccessTrail #12 = access) ✅ |
| 5 | **Public-sector permit card with authority view** | C1 | Municipality issues permits such as disabled parking, taxi or street-vendor; a police or inspector app scans and sees valid, expired or revoked from versions; the citizen card has no personal data on chain | The 2020 Infrachain winner used this exact use case (parking permits, €150k a year) — [Chronicle](https://www.chronicle.lu/category/awards/34083-neofacto-wins-1st-infrachain-challenge) ✅ | ❓ No Kosovo permit-fraud case found yet | Partly overlaps #41 "Licence validity check" (professional licences). Municipal permits for citizens are not listed ✅. Risk: e-Kosova may already cover it ❓ |
| 6 | **Public algorithm and AI-model register** | C3 | A municipality or ministry registers each AI or decision model version (model hash, data-sheet hash, test results, approver); a citizen checks which version made the decision on their case | 2025 TrustChain winner: city-owned auditable AI ✅; Compellio sector "AI & Cybersecurity" ✅ | EU AI Act logs and registration duties (dates in MARKET-TRENDS) ⚠️; no Kosovo public AI use found ❓ | Mandati #32 covers AI agent action mandates, which is different (model versions vs agent actions), but judges may see them as close. Not otherwise listed ✅ |

Considered and rejected as white space:
- **Event tickets**, the IETF draft's own POST example: off-brief for C1-C3.
- **Environmental sensor-data seals:** no source found in budget ❓.
- **Diaspora civil-status certificates:** this is the EBSI "Municipality credentials" use case, and the state eID and e-Kosova (3 Nov 2026) likely cover it.
- **Refurbished electronics and batteries:** taken by 3 rivals.

### Inferences
- **Most unique and best aligned: #1, the heritage passport.** It is the one domain where the organisers' own technology is named after the use case, no rival is near, and Kosovo has a well-documented public grievance (artefacts held in Serbia since 1999). Risks:
  - Compellio already has a cultural demonstrator. Differentiate with the Kosovo museum and loan workflow plus restitution evidence.
  - The buyer is the Ministry of Culture and museums: public, slow, low budget. That hurts the 30% unless a museum director gives a quote.
  - Whether culture counts as C1 or C2 needs confirming on Discord.
- **#2 is not an idea but a multiplier.** Adding issuer keys and JWS to any chosen idea (including OraZero or Ura) probably lifts the 70% more than a new domain would, because no rival proves authorship.
- **#3 wine** has a crisp EU legal hook and fits the agri-food logos, with small build effort. Its weakness: the EU rule allows a plain web page, so "why a registry" must be versioned, signed lab data rather than the e-label itself.
- **#4 backups** is the strongest C3 white space with a regional precedent (Albania). It must not drift into "generic file fingerprint", where sentinelproof and ChainLogic sit.
- **#5** matches a proven winning pattern but is the least unique, and the state may already do it.
- **#6** is fashionable but has no Kosovo demand, the same weakness that removed Mandati.

### Gaps
- No buyer contact exists yet for any of the six.
- Kosovo museum inventory or digitisation status is unknown: is there a central heritage register, and is it digital?
- Kosovo wine export volumes to the EU were not checked.
- No Kosovo ransomware case with backup corruption was confirmed. The Albania case is a regional analogue only.
- Whether a culture use case is accepted under C1 or C2 is unconfirmed.
