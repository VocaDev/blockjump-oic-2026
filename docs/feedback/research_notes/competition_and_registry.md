# BlockJump OIC 2026: organisers, briefs, Compellio, Registry practicalities and competition signals

Research date: 26 Nov 2026. How each source was read:
- READ IN FULL means fetched and summarised by the fetch tool. The tool would not give verbatim text, so wording is close but not exact.
- SNIPPET means only the search-result title or snippet was seen.
- FAILED means the page could not be retrieved.

Access limits:
- kutia.net could not be downloaded by curl (the proxy returned 403), so the PDFs were read only through WebFetch summaries.
- docs.compellio.com and github.com/.../tags and /issues are blocked by robots.txt for the fetch tool, and the gh API was not enabled for compellio repositories.

## 1. Official page and the three briefs: criteria, use cases, partners, eligibility, FAQ

### Takeaway
All three briefs share one rubric:
- 70% scope and functionality: it works, it uses the Registry API properly, and it matches the report.
- 30% plan to adoption: a real user and buyer, plus a credible way to reach them.
- Gate: no Registry API integration means no score, and missing any of the report, repo or video means no score.

The main differences between the briefs are the target sector and one extra tool. C1 targets public sector and academia. C2 targets industry. C3 targets IT companies, and only C3 points to Compellio's BCBCTI threat-intel tool. No brief names a buyer.

### Cited Findings
**Official page** (READ IN FULL) — [Official page](https://kutia.net/block-jump-kosovo/open-innovation-challenges)
- Organisers are Compellio, Kutia and Luxembourg Blockchain Lab, as part of BlockJump Kosovo.
- The programme is co-financed by the Grand Duchy of Luxembourg and implemented by LuxDev. Luxembourg Aid & Development logo appears on the page.
- Timeline (CET):
  - Applications open Mon 16 Nov 2026.
  - Submission deadline Sun 13 Dec 2026, 23:59.
  - Selection Day (online) Thu 17 Dec.
  - Award ceremony Fri 18 Dec.
- Prizes in each challenge: €1,500 / €800 / €400.
- Eligibility on the page:
  - Participants must be BlockJump graduates or university students in Kosovo.
  - All team members must be registered residents of Kosovo.
  - Teams have 2 to 5 people, or one person can apply alone.
  - One challenge per team, and one team per person.
- The application form asks for:
  - team details
  - team lead contact
  - challenge choice
  - team type
  - an optional idea summary
- Downloads offered:
  - Getting Started guide (Registry API + BCBCTI)
  - the three briefs (v1.2)
  - a PoC report template
- Sponsorship tiers, with sponsors confirmed by 20 Nov 2026:
  - Supporter €1,500
  - Partner €2,500, which includes a jury seat
  - Challenge Owner €5,000, which lets the sponsor define the challenge problem
- The sponsorship contact is Liridona Syla (Kutia). Community and teammate search happen on Discord: https://discord.gg/HzqFk8MRv
- No evaluation rubric, jury list or FAQ appears on the page itself.

**C1 Certifications brief** (READ IN FULL) — [C1 brief](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_1_-_Certifications_v1.2.pdf)
- Labelled "Challenge 1 of 3: Public Sector and Academia". Tagline: "Certifications anyone can verify".
- Task: issue, register and verify certifications through the Registry API. An issuer records a credential and a third party checks that it is authentic.
- Example use cases: university diplomas, course certificates, professional accreditations and licences. These are starting points only, and teams may choose their own problem, users and design.
- Evaluation is 70/30 as above.
- Deliverables:
  - a working PoC
  - a report of up to 4 pages on Compellio's template
  - a repo, public or private (if private, give Compellio access)
  - a 2-minute video

**C2 Digital Product Passports brief** (READ IN FULL) — [C2 brief](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_2_-_Digital_Product_Passports_v1.2.pdf)
- Labelled "Challenge 2 of 3: Industry". Tagline: "Product passports buyers can trust".
- Task: create and manage DPPs through the Registry API, recording a product's origin, composition, lifecycle or compliance data.
- Example: a manufacturer creates a passport, and a buyer, regulator or recycler reads and verifies it.
- The brief says explicitly that a submission missing any of the three deliverables, or the API integration, is not scored.

**C3 Cybersecurity brief** (READ IN FULL) — [C3 brief](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_3_-_Cybersecurity_v1.2.pdf)
- Labelled "Challenge 3 of 3: IT companies, corporates, startups and SMEs". Theme: security records that cannot be changed without detection.
- Teams must address a concrete threat or trust problem and show how the PoC handles it. This requirement is specific to C3.
- Example use cases:
  - integrity of software or build artifacts
  - integrity of data, logs or documents
  - tamper-evident asset and access tracking
  - sharing cyber threat intelligence through BCBCTI

**"Good to know" notes common to all briefs** — [C1 brief](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_1_-_Certifications_v1.2.pdf)
- Teams keep ownership of their PoC. Compellio and Kutia may promote PoCs to attract pilot funding.
- AI tools may be used to build the interface, but the Registry API integration is what is judged technically.
- The briefs say a working PoC takes "a couple of days" to build.
- Questions go to the challenge support channel.

**Eligibility differs between the briefs and the official page** — [C1 brief](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_1_-_Certifications_v1.2.pdf); [Official page](https://kutia.net/block-jump-kosovo/open-innovation-challenges)
- The briefs open entry to "BlockJump graduates and students, University of Prishtina students, startups, companies, public-sector teams" who are registered residents of Kosovo.
- The official page says only "BlockJump graduates or university students in Kosovo".

**Garbled dates** — [C2 brief](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Challenge_2_-_Digital_Product_Passports_v1.2.pdf)
- The PDF date layout came out garbled in extraction. The fetch model read a possible 16 Dec deadline for C2 and C3.
- The official page and the C1 reading both give 13 Dec 23:59 CET, with evaluation on 14–16 Dec. Treat 13 Dec as the authoritative deadline.

### Inferences
- The judging weight on "uses the Registry API properly" and "matches the report" suggests depth of API use will separate entries. Depth here means versioning with PUT, reading historic versions, independent client-side JCS/SHA-256 verification against the on-chain checksum, and TAR Profiles. Simply POSTing JSON is unlikely to stand out.
- The 30% adoption score rewards naming a specific Kosovo user and buyer. Examples:
  - C1: the University of Prishtina registrar, or a Kosovo licensing chamber.
  - C2: a Kosovo exporter facing the EU ESPR DPP requirement.
  - C3: a Kosovo IT company or SOC.
- A letter of interest or interview quote would probably score well, though the briefs do not say this.
- The briefs let companies and startups enter. If that wording holds, experienced IT firms may compete, most likely in C3, which is labelled for IT companies. That would make student-versus-firm competition stiffest in C3.
- C3 has a ready-made Compellio tool (BCBCTI), so many C3 teams may submit near-identical "BCBCTI demo" PoCs. Software, log or document integrity is the less templated route.

### Gaps
- The full verbatim text of the briefs and of the PoC report template was not obtained.
- Whether the support channel is a specific Discord channel was not confirmed.
- No formal FAQ was found.
- The briefs and the official page conflict on eligibility (companies or students only). This should be asked on Discord.

## 2. Who is behind BlockJump, the jury or mentors, and past editions

### Takeaway
BlockJump Kosovo is a capacity-building project owned by Compellio, Kutia and Luxembourg Blockchain Lab. It is 50% co-financed by Luxembourg and implemented by LuxDev, so it is Luxembourg development aid, not EU funding. No jury, mentors or past winners are published.

### Cited Findings
- The initiative aims at "building unified decentralization capabilities to enable innovation leapfrogging in Kosovo". Its owners are Compellio, Kutia and Infrachain / Luxembourg Blockchain Lab — [kutia.net BlockJump](https://kutia.net/block-jump-kosovo) (READ IN FULL)
- Funding: the Grand Duchy of Luxembourg co-finances 50%, and LuxDev implements — [kutia.net BlockJump](https://kutia.net/block-jump-kosovo)
- Luxembourg Blockchain Lab is a non-profit that brings together Infrachain, The LHoFT, LIST, SnT and Letzblock. It supports educational content, student assessments, open challenges, business development and networking — [kutia.net BlockJump](https://kutia.net/block-jump-kosovo)
- Programme content — [kutia.net BlockJump](https://kutia.net/block-jump-kosovo)
  - Three training tracks: beginners, developers and business.
  - An online academy that issues certificates on-chain so employers can verify them. This is the same theme as C1.
  - Training of local trainers.
  - "Two bootstrapping proofs of concept".
  - Open challenges and hackathons on real local problems.
  - PoC building for qualifying public and private cases.
  - Cascade funding for local teams and small companies.
  - Internships.
  - Links to European RDI projects through Compellio and the Lab.
- The page was last modified 23 Nov 2026. It lists no cohort sizes, graduates, trainers or past winners — [kutia.net BlockJump](https://kutia.net/block-jump-kosovo)
- A Telegrafi article titled "BlockJump Kosovo hap thirrjen për bursa për trajnim në Blockchain dhe Web3" exists, i.e. BlockJump opened a call for blockchain/Web3 training scholarships. The article itself failed to load — [Telegrafi](https://telegrafi.com/blockjump-kosovo-hap-thirrjen-per-bursa-per-trajnim-ne-blockchain-dhe-web3/) (SNIPPET)
- LuxDev's Kosovo ICT work runs under "Skills for sustainable jobs in Kosovo", with the Ministry of Education, Science, Technology and Innovation. The KosICT 2025 article does not mention BlockJump — [LuxDev KosICT 2025](https://luxdev.lu/en/news/kosovos-digital-future-focus-kosict-2025) (READ IN FULL)
- LuxDev has backed earlier Kosovo hackathons, for example an Energy Saving Hackathon. Winners were not checked — [LuxDev](https://www.luxdev.lu/en/news/luxdev-backed-energy-saving-hackathon-ignites-new-ideas) (SNIPPET)

### Inferences
- The jury will almost certainly be Compellio-led:
  - The briefs say Compellio evaluates and runs a "Compellio Selection Day".
  - Any sponsor who paid the €2,500 Partner tier gets a jury seat.
- Judges will likely be technical (Registry/TAR experts) and impact-minded (LuxDev development outcomes such as jobs, the local ecosystem and pilots in Kosovo public bodies).
- Framing a PoC as a pilot ready for a Kosovo institution fits the funder's logic and the "pilot funding" line in the briefs.
- This appears to be the first Open Innovation Challenges edition (the "2026" label, and no earlier results found), so there is no winners' history to copy.

### Gaps
- No jury names, mentor names or confirmed sponsors were found.
- No past BlockJump cohorts, graduate counts or hackathon winners were found.
- LinkedIn and Facebook posts by Kutia and Compellio were not reachable within the tool budget.

## 3. Compellio: products, clients, use cases (what not to copy, what to showcase)

### Takeaway
Compellio (Compellio S.A., Luxembourg) sells three main products:
- an EUDI Wallet backend and app (eIDAS 2.0)
- a Tokenisation Gateway & Registry
- AlmaMint, which issues verifiable education-credential tokens

It also has a DPP solution for sustainability and circular economy. Both C1 and C2 overlap with Compellio's own products, so teams should differentiate by niche, user or workflow rather than rebuild AlmaMint or the DPP.

### Cited Findings
- Products — [compellio.com](https://www.compellio.com/) (READ IN FULL)
  - EUDI Wallet Backend & App: follows the eIDAS 2.0 Architecture Reference Framework, white-label iOS and Android app, issuer/verifier backend, credential lifecycle. Used in the WE BUILD large-scale pilot.
  - Tokenisation Gateway & Registry: on- and off-chain state sync, asset-centric records, lifecycle traceability. The page claims a patent and MiCA compliance.
  - AlmaMint: issues verifiable tokens for education credentials.
  - Digital Product Passport: a sustainability reporting solution.
- The promoted use case is Tokenised Fund Onboarding — [compellio.com](https://www.compellio.com/)
  - Step 1: a bank uses reusable KYC/AML credentials from the EUDI Wallet.
  - Step 2: the Gateway verifies asset provenance and rights before settlement.
- Logo wall on the site (not labelled as clients): European Commission, World Bank Group, MIT, University of Luxembourg and Fraunhofer. A collaboration with Uni Systems is also mentioned — [compellio.com](https://www.compellio.com/)
- Compellio claims a collaboration with MIT Connection Science, a USPTO blockchain patent, and work for European institutions, public bodies and private firms — [kutia.net BlockJump](https://kutia.net/block-jump-kosovo)
- In April 2023 Compellio launched a blockchain DPP solution for the circular economy. The article redirected and was not read — [Corporate News](https://corporatenews.lu/en/archives-shortcut/archives/article/2023/04/compellio-drives-blockchain-innovation-with-a-new-digital-product-passport-solution-for-the-circular-economy) (SNIPPET)
- An NGI-funded "Product Circularity Data Sheets Digital Passport" (ESSIF) project appeared in the same search. Its link to Compellio is NOT confirmed — [NGI](https://ngi.eu/funded_solution/essif_cfoc_01/) (SNIPPET)

### Inferences
- **C1:** a generic "university diploma on blockchain" duplicates AlmaMint and the academy's own on-chain certificates. Less-covered angles that show the Registry well:
  - professional licences or accreditations, such as Kosovo chambers for engineers, nurses or accountants
  - VET or short-course certificates
  - licence revocation and renewal using PUT versioning
  - employer verification by QR scan with local recomputation of JCS and SHA-256
  - optional alignment with the EUDI Wallet, which is Compellio's strategic direction
- **C2:** Compellio already has a sustainability DPP. Value comes from a concrete Kosovo export product and lifecycle events recorded as versions, with different readers (buyer, regulator, recycler) seeing appropriate data. Possible products:
  - wine
  - honey or ajvar
  - furniture or wood
  - textiles
  - batteries/electronics repair
- **C3:** this is the least overlapping with Compellio's marketed products. The main BCBCTI tool is Compellio's own open-source work, so a novel C3 use extends what Compellio can showcase. Examples:
  - CI/CD artifact or SBOM attestation
  - tamper-evident audit logs
  - signed-document integrity for a municipality

### Gaps
- No full AlmaMint product page or client list was found.
- The details of Compellio's DPP product were not read.
- Founders were not identified on the site.

## 4. Registry practicalities: DCAP.Web, endpoints, Etherlink Shadownet, BCBCTI

### Takeaway
The documented workflow is a local Docker stack (Registry plus a local chain), then a switch to Etherlink Shadownet (chain ID 127823) by changing three environment variables. The core API is POST/GET/PUT on /api/v1/TAR plus GET by version, with verification by JCS (RFC 8785) followed by SHA-256 against the on-chain checksum.

The DCAP.Web repository has no GitHub releases and its tags could not be read. The features named in the assignment (find, sd selective disclosure, DELETE) are not documented in the README or the guide and must be checked in Swagger at localhost:8080/swagger.

### Cited Findings
**Setup** — [Getting Started guide](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf) (READ IN FULL)
- Install Docker Desktop (Git Bash on Windows), save docker-compose.yml, and run `docker compose up -d`.
- Images come from ghcr.io, so nothing needs to be cloned.
- API at localhost:8080, Swagger at /swagger, chain RPC at :8545, with prefunded local accounts.

**API** — [Getting Started guide](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf)
- `POST /api/v1/TAR` returns 201 with the TAR id, version, checksum and data.
- `GET /{id}` returns the latest version.
- `PUT /{id}` adds a new version, and old versions stay readable.
- `GET /version/{id}:{n}` returns a specific version.
- Verification: canonicalise with JCS (RFC 8785), compute SHA-256, and compare with the on-chain checksum for that version.

**Rules and errors** — [Getting Started guide](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf)
- Any JSON is accepted, but records "are meant to point to a TAR Profile" describing their type.
- "Contract deployment failed" means the Registry cannot reach the chain or the wallet has no funds.
- Register one TAR at a time; parallel registrations are not supported.

**Shadownet** — [Getting Started guide](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf)
- Set `DCAP__PrivateKey`, `DCAP__BlockchainUrl=https://node.shadownet.etherlink.com` and `DCAP__BlockchainId=127823`.
- Faucet: shadownet.faucet.etherlink.com. Explorer: shadownet.explorer.etherlink.com.
- Use a fresh wallet. The compose example key is public, so use it only on the local chain.
- Keep keys in a git-ignored .env file.

**Concepts** — [Getting Started guide](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf)
- There is one smart contract per TAR, holding the checksum of each version.
- TAR ID format: `urn:tar:eip155.<chainId>:<contractAddress>`.
- The record stays off-chain and only the checksum is anchored.
- Each registration or update is a gas-paying transaction from the Registry wallet.

**BCBCTI** — [Getting Started guide](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf)
- An open-source TAXII 2.1 server (github.com/compellio/bcbcti). Each STIX 2.1 object becomes a TAR with the StixBundle profile.
- Run `docker compose -f docker-compose.dcap.yaml up -d`. Ports: BCBCTI 8080, Registry 6060, chain 8545, explorer 5100. Stop the C1 stack first because the ports clash.
- Workflow:
  - `POST /api/collections/default/objects` returns 202 and a status ID.
  - Poll `/api/status/<id>` until the job completes.
  - The manifest lists `x_bcbcti_registry_tar_id` for each object.
  - Verify via `localhost:6060/api/v1/TAR/<tar-id>`.
- Resending an ID with new content creates a new TAR version.
- There is no authentication, so keep the instance private.
- Related repos: compellio/dcap-asset-explorer, and the BCBCTI docs/architecture.md for verification.

**Gaps in the guide** — [Getting Started guide](https://kutia.net/wp-content/uploads/2026/11/BlockJump_Getting_Started_Guide_Registry_API_BCBCTI_v1.1.pdf)
- No Registry authentication scheme is described.
- No software versions are listed.

**DCAP.Web repo** — [GitHub DCAP.Web](https://github.com/compellio/DCAP.Web) (READ IN FULL, README page)
- Described as "an implementation of the IETF SATP 3.0 API spec using file-based storage" and a file-based Registry component of Compellio's Gateway.
- Needs an EVM chain and a funded wallet.
- Config variables:
  - `DCAP__PrivateKey` (required)
  - `DCAP__BlockchainUrl` (defaults to local Hardhat)
  - `DCAP__BlockchainId`
  - `DCAP__UriPrefix` (prefix for the contract `dataUri` method)
  - `ASPNETCORE_ENVIRONMENT`
- Docker image: `ghcr.io/compellio/dcap-web:latest`.
- About 20 commits on master. GPL-3.0. 0 stars, 0 forks.
- The README documents only `POST /api/v1/TAR`.
- The Releases page says "There aren't any releases here" — [GitHub releases](https://github.com/compellio/DCAP.Web/releases) (READ IN FULL)
- The /tags and /issues pages and docs.compellio.com/registry/ were blocked by robots.txt (FAILED) — [GitHub tags](https://github.com/compellio/DCAP.Web/tags); [docs](https://docs.compellio.com/registry/)

### Inferences
- The `:latest` image tag and the absence of releases mean behaviour may change before 13 Dec. Teams should pin the image digest they test with and note it in the report.
- The rule "Register one TAR at a time" means bulk demos (for example 500 diplomas) need a sequential queue. Showing that queue handling would show API competence.
- Shadownet gas is free from the faucet. Running the demo on Shadownet, with TAR IDs shown in the explorer, is a cheap way to look more "real" than local-chain entries.
- Given the judging wording, a verifier that recomputes JCS and SHA-256 independently of the Registry, and compares the result with the on-chain value, is probably the single most convincing "uses the API properly" signal.

### Gaps
- Whether v0.0.7 exists, and what changed after it (find, sd selective disclosure, DELETE, checksum JCS endpoint), could NOT be verified: there are no releases, the tags and docs were blocked, and the gh API was not enabled.
- Known GitHub issues could not be listed.
- Recommendation: run the stack and inspect /swagger, or ask on Discord.

## 5. Signals on number of entrants and what similar hackathons rewarded

### Takeaway
No public figures were found on applicants per challenge, Discord size or social engagement. Any statement about where competition is lowest is an inference only.

### Cited Findings
- Applications opened 16 Nov 2026. Selection Day is online on 17 Dec, and the award ceremony is on 18 Dec — [Official page](https://kutia.net/block-jump-kosovo/open-innovation-challenges)
- The Discord invite (https://discord.gg/HzqFk8MRv) is the community and teammate channel. Its member count was not checked — [Official page](https://kutia.net/block-jump-kosovo/open-innovation-challenges)
- Kosovo has an active Web3 audience: Telegrafi reported over 2,000 Web3 enthusiasts gathering in Prishtina — [Telegrafi](https://telegrafi.com/mbi-2000-entuziaste-te-web3-mblidhen-ne-prishtine-kyrylo-khomiakov-binance-thote-se-kosova-ka-te-ardhme-te-ndritshme-digjitale/) (SNIPPET)

### Inferences
- **C1 is likely the most crowded.** Diplomas are the most familiar blockchain student project, the BlockJump academy itself issues on-chain certificates, and students relate to it directly. It is also the most likely to produce look-alike entries.
- **C2 likely has moderate competition.** It needs domain knowledge (EU ESPR/DPP regulation, supply chains) that fewer students have. That makes a well-researched Kosovo-exporter case more distinctive, and it has a clearer buyer story for the 30%.
- **C3 is ambiguous.** It may draw fewer student teams because it feels harder, but it is labelled for IT companies, which per the briefs may enter. BCBCTI gives a ready path, so expect some near-identical STIX demos.
- In C3, a non-BCBCTI integrity use case would likely stand out, for example:
  - build-artifact or SBOM anchoring in GitHub Actions
  - log-chain sealing
- With three podium places per challenge and a likely small applicant pool (a Kosovo-only, first edition with a four-week window), a complete, working, well-documented submission has a reasonable chance of placing in any challenge.

### Gaps
- No LinkedIn, Facebook or Discord counts were found.
- No data on how many applied per challenge was found.
- Winners of comparable Compellio, LuxDev or Kosovo blockchain hackathons were not found within the tool budget.
