# Research 6 Dec 2026: how we are judged, what changed, who could sign

Back to the [README](../README.md). Idea cards: [PROMISING-IDEAS.md](PROMISING-IDEAS.md). Registry notes: [REGISTRY.md](REGISTRY.md).

Decision research of 6 Dec 2026. It informs the choice; it does not make it. Marks: ✅ confirmed by the independent check of 6 Dec ("check N" = its claim number) · ⚠️ a researcher's finding, only partly confirmed, or an opinion · ❓ nobody could confirm. Fraud cases are allegations.

## Answer first

- **Manager's recommendation (the team lead has NOT locked it): OraZero (C3), with BCBCTI as the alert source.** A STIX alert lands in BCBCTI, the 4-hour clock starts, and no signed report in time turns it red. Why: Compellio does the first scoring on 14-16 Dec ✅ (check 1). BCBCTI is Compellio's own tool: it was put under test at a hackathon in Oct 2026 ⚠️ (check 15) and it creates Registry records by itself ⚠️ (check 16). C3 has 1 public rival repo, C1 has 5 ⚠️ (check 12). The legal duty is confirmed down to the article ✅ (checks 9, 10, 18). It is ground the team already knows.
- **Costs:** the highest technical risk (everything about time, see "Registry facts that changed") and no warm buyer yet.
- **Fallback: Ura (C1).** Written interest is in hand (an email from the UIBM career office, 26 Nov; not yet a signed letter). Against it: 5 public rival repos ⚠️, overlap with Compellio's own AlmaMint ⚠️, and a state eSign app launched on 3 Nov 2026 ✅ (check 17). Gemini suggests switching to Ura if there is no bank or banking-association letter by Wed 9 Dec ⚠️.
- **Gjurma e Pronës drops to honorable mention:** no buyer is reachable this week ⚠️ (no verified contact for the notaries' body).
- **Monday 7 Dec:** (1) call the Kosovo Banking Association, +383 38 246 171 ✅ (check 14), and ask for a letter through its Cybersecurity Committee; fallback Banka Ekonomike. (2) Run the day-1 Registry tests: clock, failed update, checksum. (3) Hold the UIBM meeting with a one-page letter text. (4) Get Shadownet test coins early: the faucet pays once per 24 hours ⚠️.

## How we are judged

- **Compellio scores first.** All three briefs show "Evaluation by Compellio" on 14-16 Dec, then Selection Day (online) on Thu 17 Dec and the ceremony on Fri 18 Dec ✅ (check 1). Only the PDFs say this; the web page does not ✅ (check 1).
- **The split:** 70% "Scope and functionality" (does it work, does it use the Registry API properly, does it match the report); 30% "Plan to adoption" (a real user and buyer, and a way to reach them). Without the report (max 4 pages), the repo, the 2-minute video and the Registry API integration, nothing is scored. Prizes EUR 1,500 / 800 / 400 per challenge ✅ (check 1).
- **No jury is named.** The page says only that a jury picks the winners in December ✅ (check 3). The EUR 2,500 Partner sponsor tier buys a seat on the jury ✅ (check 3), so paying sponsors we cannot see may sit on it. Organisers: Compellio, Kutia, Luxembourg Blockchain Lab ✅ (check 3). Press reports say the Lab was put to sleep for lack of public funds; the date is unread ⚠️ (check 13).
- **What the report template asks** ⚠️ (one researcher opened it): section 1 "Scope and features" = the 70%; sections 2 "Market potential" and 3 "Innovation and impact" = the 30%. Prompts: who would use it, who would pay, what people use today, how to reach first users, what a pilot needs, how impact could be measured, how someone runs it from the repo. A private repo needs access for Compellio.
- **What Compellio probably likes** ⚠️ (inference): a repo that starts with `docker compose` and matches the report line by line; real use of versions (update = new version, old one readable); `@context` profiles. **Probably dislikes:** mocked Registry calls, claims the code lacks, parallel registrations, secrets in the repo, a plain diploma QR that looks like AlmaMint. The briefs say AI tools may build the interface; the Registry integration is what is judged ⚠️.

## Registry facts that changed (must-read for whoever builds)

Our old notes came from DCAP.Web v0.0.7. Nothing here has been run by us yet; the checker read code and docs.

- **Latest is v0.0.9.** Tags v0.0.8 and v0.0.9 are both dated 1 Dec 2026, after the guide of 12 Nov; no GitHub releases; the default branch is `master` ✅ (check 4). The official page still lists only guide v1.1 ⚠️.
- **Port 6060, not 8080.** The compose file in the repo publishes the API on 6060 (6060 to 8080 inside), the chain on 8545 and the explorer on 5100. The README and the guide say 8080 ✅ (check 5). The BCBCTI stack uses BCBCTI on 8080 and the Registry on 6060 ✅ (checks 2, 5). Read the port from the compose you run.
- **An update can return 201 after a failed chain write.** On `PUT` the code catches every chain error and returns its text, still saves version N+1 and answers 201; the chain stays behind. If the id's third part does not start with "eip", the chain write is skipped but the version still rises. Create does check and fails with an error. Not tested: a deploy that is mined but reverts ⚠️ (check 6, partly). Rule: after every write, read `totalVersions()` and `getChecksum()` from the chain and compare. Never trust the 201.
- **No timestamp in the API.** A record has only `Id`, `Receipt` (a random GUID), `Data`, `Checksum`, `Version` and `_sdHashes` ✅ (check 7). Time comes only from the chain: the block time of the `Updated(version, checksum)` event. The contract stores no time ✅ (check 7).
- **Checksum = SHA-256 of the raw JSON text exactly as sent.** It is not JCS, though the guide says so; the "canonicalized" endpoint returns the same raw text ✅ (check 8). A verifier that re-formats an upload will not match. We must send canonical JSON ourselves and hash the raw text back.
- **Version numbers:** the chain counts from 0, the API from 1 ✅ (check 7). API version 1 = chain version 0.
- **`find` is a blunt tool** ⚠️ (code read, not re-checked): any value matches (OR), as a case-sensitive substring of the raw text; field names are ignored; every version of every record is returned; `CERT-1` also matches `CERT-10`. Look records up by id, keep our own index, and put the TAR id in the QR.
- **BCBCTI stack** ⚠️ (check 16, partly): one compose file starts BCBCTI, its own Registry, a local chain and an explorer; same ports as the page-1 stack, so stop one first; no login; it needs `MaxConcurrentIngestions=1`. It answers 202, and an object shows up in the collection only after the Registry has registered it; changing a pending STIX id is rejected. It anchors a STIX Artifact holding the object's URL and its SHA-256, not only a pointer; the indicator itself stays off-chain. The researcher advised against it for a 5-day build (3-5 hours to map OraZero events to STIX); the checker calls such time estimates opinions.
- **Shadownet is optional** ✅ (check 2). Guide step 6 gives it as an example for a few live tests, says the local chain is enough to build the PoC, and does not say submissions are tested there. RPC `https://node.shadownet.etherlink.com`, chain id 127823 ✅ (check 2). Outside tool (Perplexity) ⚠️: limit 1,000 requests a minute, blocks about 6 s, faucet once per 24 hours, maybe a CAPTCHA; browser access to the RPC is unknown. v0.0.9 has not been tried on it.
- **The local chain's clock is ours to set** ⚠️ (researcher, from the Anvil docs): we can set the next block time, reset the chain or edit its state file. So local block times prove nothing to an outsider, and a "1 minute = 1 hour" demo cannot prove "sealed hourly before anyone knew". Fix: film on Shadownet and run real hourly seals from day 2.

## The Top 3 compared

| Idea | Letter this week | Jury fit | Biggest technical risk | Mitigation |
|---|---|---|---|---|
| OraZero (C3) | Medium: KBA committee or a small bank; nobody warm | Good: logs and tamper-evidence are the brief's own examples; buyer has a legal deadline | The clock: local chain time is ours; block time means "no later than" | Film on Shadownet; real hourly seals from day 2; say "no later than" |
| Ura (C1) | High: UIBM career office already wrote; then STIKK, ICK | Medium: most crowded; overlaps AlmaMint; state eSign app | Version times are not in the API; date checks need chain logs | Log reader with cache; show claimed and anchored dates side by side |
| Gjurma e Pronës (C3) | Low: no verified contact; a walk-in to one Mitrovica notary | Low to medium: thin Registry use, heavy documents | No uniqueness or links in the Registry; `find` is a substring match | Own parcel directory plus an INDEX record; TAR id in the QR |

Letter chances and jury fit are researchers' judgement ⚠️. Their rough scores (works /70 + buyer /30, ⚠️): OraZero 58+18, Ura 56+20, Gjurma e Pronës 52+15, Dosja e Dëmit 55+19. The researcher on Registry risk rated Gjurma e Pronës the safest to build and OraZero the riskiest ⚠️.

**Biggest risk of each, with its day-1 test** (⚠️ code read by one researcher, nothing run):
- **OraZero:** the clock is only as honest as the chain clock, and block time proves "pushed no later than", not "known at". Test: on the local stack POST once, PUT 3 times 10 s apart, read the block times from the `Updated` logs; set the next block time a day ahead and PUT again (accepted?); repeat on Shadownet with a fresh wallet (seconds per write, coin drop, any "Contract deployment failed"). Also stop the chain and PUT: does it still answer 201?
- **Ura:** "valid on that date" needs a block time per version, and the API gives none. Test: POST, PUT 3 times, read the logs from block 0 on the local chain and on Shadownet, from a script and from a browser page (CORS).
- **Gjurma e Pronës:** two records for one parcel are possible, the very fraud it fights. Test: create two records with the same parcel number, `find` it, then `find` "123-4" and see "123-45" match.

## Who could sign a letter

Nobody was contacted. Chance = chance of a signed letter by Fri 11 Dec (researcher's guess ⚠️). Roles and office contacts only, from each organisation's own page ⚠️ unless marked. A letter that counts: signer's role and authority, letterhead, date; who they are and how big; the pain in their words; "we would pilot or buy, on this condition"; a next step and consent to be cited.

**OraZero**

| Organisation | Role to ask | Official channel | Chance |
|---|---|---|---|
| Kosovo Banking Association (KBA) | Its office; the chair of the Cybersecurity Committee (new chair elected 2 Nov 2026 ✅ check 14) | Tel +383 38 246 171 / 172 ✅ (check 14) | Medium: can endorse, slow |
| Banka Ekonomike (bank, "100% domestic capital" ✅ check 14) | CEO office; the IT or risk head | info@bekonomike.com, tel +383 38 500 500 | Medium |
| Arcus Security (security firm, Prishtina) | Management | Contact form on its site | Medium: small, wants clients |
| UFP (payments, e-money, lending) | Owner or manager | csc@ufp-ks.com, tel +383 38 549 840 | Medium: decides fast |
| KRK (microfinance) | Management | krk_imf@krk-ks.com, tel 038 660 345 | Low: no cyber staff |

Also low: BPB, AFK, Sigkos, the Pension Savings Trust. The Central Bank will not sign; do not cold-email it before a letter exists. Dosja e Dëmit would need the Kosovo Insurance Bureau or one motor insurer ❓ (untested).

**Ura**

| Organisation | Role to ask | Official channel | Chance |
|---|---|---|---|
| UIBM career office | The contact who wrote on 26 Nov; ask at this week's meeting | Reply to that email | High: warm, in writing |
| STIKK (ICT association) | Executive office | info@stikk.org, tel +383 48 21 05 55 | Medium |
| Innovation Centre Kosovo (ICK) | Training Department | Tel +383 49 819 555 | Medium: warm through the EDTH hackathon |
| jCoders Academy (private ICT academy) | Management | No email found; STIKK member profile | Medium: private, near Mitrovica |
| UBT (private university) | Registrar or career office | info@ubt-uni.net, tel +383 38 541 400 | Low: big, slow |

Weak spot: UIBM issues diplomas but is not the employer, so add one employer line. Low: Chamber of Commerce, KEK, the Accreditation Agency (regulators do not sign). ICK co-organised the EDTH hackathon (20-22 Nov); no jury, mentors or sponsors were published ⚠️.

**Gjurma e Pronës**

| Organisation | Role to ask | Official channel | Chance |
|---|---|---|---|
| A South Mitrovica notary office | The notary, in person | No contact found online ❓ | Medium: one person decides |
| Kosovo Bar Association | Its office | info@oak-ks.org, tel +383 38 610 101 | Low |
| Kosovo Chamber of Notaries | President's office | Own website not found ❓ | Low |
| Kosovo Cadastral Agency | HQ; the Mitrovica office needs HQ approval | akk@rks-gov.net, tel +383 38 512 353 | Low: public, slow |

Sources: the organisations' own contact pages (KBA: https://bankassoc-kos.com/about-us/contact-us/) · https://bekonomike.com · https://stikk.org · https://ickosovo.com/contact-us · https://www.oak-ks.org

## How crowded each challenge is

| Challenge | Public repos found | What they do | Overlap with us |
|---|---|---|---|
| C1 Certifications | 5 (4 say "Challenge 1", 1 does not say) | Diplomas and credentials with QR, JCS hash, revoke | Ura's core |
| C2 Product passports | 3 | A wood passport, EV battery passports on Shadownet, a pilot | None of ours |
| C3 Cybersecurity | 1 | Audit-log Merkle root anchored as record versions; CI badge | OraZero's hourly seals, KutiaZezë |
| Unclear | 1 | Hotel bookings as records on another chain | None |

⚠️ (check 12, partly: more exist than the first researcher showed). It is a GitHub search only, so private repos and late pushes are missing; one C1 repo was pushed on 6 Dec. Our own repo also shows up in the same search, so rivals can read our plans. Repo and owner names are left out here to avoid naming students; search GitHub for "blockjump" to see them.

## Central Bank rules in detail

Two regulations, side by side. Both read by the checker ✅ (checks 9, 10, 18). The 2026 text was read in Albanian.

| Point | Cyber regulation (2025) | Payment-incident regulation (2026) |
|---|---|---|
| Who | Banks, microfinance, non-bank FIs, insurers, the Kosovo Insurance Bureau, pension funds, crypto operators. Not: FX-only firms, insurance intermediaries | All payment service providers: banks, e-money and payment institutions, postal institutions. Microfinance and insurers only with a payment licence (not shown) |
| What counts | Any cyber incident or technology failure (Art. 31, 42) | "Major" payment-service incident: 1 high-impact or 3 low-impact criteria; classify within 24 h of detection |
| Clock starts | 4 h "after its discovery" (article); "of its identification" (Annex 1) | 4 h from the moment it is classified as major |
| Later reports | 72 h (Annex: "of the occurrence"); updates on every development; final 30 days (in the article only, not in the annexes) | Intermediate when business is restored, or within 3 working days; final within 20 working days after normal |
| Where it goes | dmsi@bqk-kos.org (Information Systems Supervision Division), after an immediate phone call, signed by the CISO | Not in the checker's notes ❓ |
| In force | In force 15 Sep 2025; compliance due since 1 Jun 2026 | About 14 Jul 2026; 6-month transition, to about mid-Jan 2027 |

- The 2025 report template asks for the time of the incident and the time of discovery, the affected systems, impact, corrective steps and the CISO's signature ✅ (check 18).
- The 2026 text has no repeal clause and does not mention the 2025 one. A bank incident that hits payments can start both clocks, and nothing says which prevails ✅ (check 10). For microfinance and insurers only the 2025 rule is sure. A product for banks should run both clocks.
- Older 2024 version of the incident rule exists; not read.

## New ideas this round

Our own scores say none beats OraZero or Ura; Dosja e Dëmit is the only close one ⚠️.

- **Dosja e Dëmit (C3):** each motor-insurance compensation claim is one record; every step (police report, assessment, two approvals, payment) is a version signed by whoever did it; a daily payment root is compared with the board's balance report. Hook: raids on the Kosovo Insurance Bureau on 8 Jan 2026, 39 arrests, alleged damage over EUR 1M, about EUR 1.3M frozen ⚠️ (check 11, partly). **Checker's correction:** this was insider embezzlement through fake "compensation" payments, mostly to two former officials, not manipulated claims by policyholders; EUR 1.3M is what was frozen, not the damage. Risk: a claim faked from version 1 passes unless an outside party (police, hospital) registers its own document; the market may be small. Swap in only if the Bureau or a motor insurer says yes before Tuesday.
- **Mandati (C3):** each AI agent gets a mandate record (approved model hash, allowed tools, limits, human approver) and its actions are sealed hourly. Hook: the Central Bank rule asks for "auditable" AI ⚠️. Risk: close to OraZero's log sealing; safer as an OraZero add-on.
- **Alarmi (C3):** banks, the Post and the Police post scam SMS senders and links as STIX records in BCBCTI; a public page says known scam, official or unknown. Weak: it is idea #26 (threat-sharing) with a face, and BCBCTI does most of the work. Best use: an OraZero add-on.
- **Pasqyra (C3):** a bank and each API partner seal the same hourly session fingerprints; a mismatch shows one side changed its log. Hook: Central Bank rule on API session logs ⚠️. Weak: no Kosovo abuse case; close to AccessTrail (#12).

| Idea | From | Challenge | One line | Overlap |
|---|---|---|---|---|
| ThreatClock | Gemini | C3 | OraZero with BCBCTI as the alarm source | Variant of OraZero |
| TenderSeal | Gemini | C3 | Sealed public-tender bid openings and scores | Tender file check (#7) |
| AuditPulse | Gemini | C3 | Audit-office recommendations vs each municipality's 30-day action plan | None found |
| MediPass KS | Gemini | C2 | Medicine batch passport with the medicines agency's suspensions | BanderolPass (#24, dropped) |
| Access-review receipt | Perplexity | C3 | Quarterly privileged-access review signed by manager and auditor | AccessTrail (#12) |
| Pentest remediation ledger | Perplexity | C3 | Each pentest finding and its fix as versions | PentestProof (#28, merged) |
| Licence validity check | Perplexity | C1 | "Was this licence valid on that day?" | Ura's accreditation checks |
| Construction-product passport | Perplexity | C2 | Passport for building products | CertPass (#9) |

All eight are outside-tool ideas, unverified ⚠️; challenge letters are our guess.

- **Team lead's idea, 6 Dec: tell real from AI-generated video, photo, audio and documents.** A registry cannot detect AI. It can prove that a known publisher registered an original at a given time. That is the same ground as Origjinali (honorable mention). Being researched; no verdict yet. An earlier researcher already rejected an "AI-content provenance register" as a duplicate of Origjinali with no Kosovo payer ⚠️.

## Outside views

Their own words, mostly unverified ⚠️. None of them is a decision.

- **Perplexity:** picks Ura, OraZero second; none of its new ideas beats the Top 3. It found no publicly reported cyber incident at a named Kosovo financial firm in 2025-26, so OraZero's hook is the rule, not a case.
- **Gemini** (opened no pages): picks ThreatClock, 85, against 76 for plain OraZero, 76 for Ura and 58 for Gjurma e Pronës. Fallback: Ura with accreditation checks if no bank or banking-association letter by Wednesday.
- **ChatGPT Deep Research:** still running, no result yet.
- **Manager:** OraZero with BCBCTI as the alert source; Ura as the fallback; not locked.

## Trends worth one line in the report

1. **The Central Bank cyber regulation applies since 1 Jun 2026** ✅ (check 9). It asks for logs of third-party API sessions and privileged access, threat-intel sharing and "auditable" AI ⚠️.
2. **The AI Act moves to logs:** the Digital Omnibus has been in force since 27 Jul 2026; high-risk duties, including Art. 12 logging, start 2 Dec 2027 ⚠️.
3. **Kosovo launched its eID platform, digital wallet and eSign app on 3 Nov 2026** ✅ (check 17). The official page mentions no e-seals and no "qualified" status; one secondary source says businesses can get e-seals ⚠️.
4. **EU wallets are due 24 Dec 2026;** most states will be late, and businesses must accept them from Dec 2027 ⚠️.
5. **The Cyber Resilience Act reporting duty applies since 11 Sep 2026** (24 h / 72 h / 14 days) ⚠️.

**Standards tip:** name credential fields the W3C Verifiable Credential way (`issuer`, `validFrom`, `credentialStatus`) and cite trends 3 and 4 in one paragraph. Never write "eIDAS qualified" or "wallet-compatible": the local Registry signs with one wallet. Cite the product-passport rules only if the team picks C2 ⚠️.

## Open questions

- Who sits on the jury ✅ (check 3: none named), and do they run our repo against a local or a hosted Registry? The Discord server was not opened.
- Is UMIB eligible? The page and the briefs word it differently ⚠️.
- Does v0.0.9 work on Shadownet, and what do coins, gas and block time look like? Can a browser call that RPC? Nobody has run it.
- Does the `latest` container image equal v0.0.9? The checker read `master` only ✅ (check 7).
- Which Central Bank rule governs a bank incident that triggers both ✅ (check 10). Where the 2026 reports go. Whether the Kosovo Insurance Bureau falls under the cyber regulation ❓.
- Does a deploy that is mined but reverts get noticed by the Registry? Not tested ⚠️.
- Who chairs the KBA Cybersecurity Committee, and will it sign? Nobody has been contacted.
- Dropped for lack of evidence: a claimed link between Compellio and BEYOND Expo (May 2026) ⚠️ (check 15). Not readable: the Luxembourg Lab articles' dates, one paywalled news page.
- ChatGPT Deep Research and the team lead's AI-or-real idea: no result yet.

## Late additions (6 Dec, evening)

All ⚠️ (outside tools, not re-checked) unless marked.

- **Our repo is private** ✅ (GitHub reports `PRIVATE`), so rivals cannot read these notes.
- **Gemini changed its pick when challenged.** Told that our code reader doubted BCBCTI, it dropped ThreatClock (85 → 72) without opening any page (its browsing was blocked). The checker, who did read the BCBCTI code, found it creates the registry record automatically and anchors the SHA-256 of the canonical object. Treat Gemini's scores as opinions.
- **A fair point from Gemini:** no live threat-intelligence feed for the private sector was found in Kosovo (the government CERT serves government networks). So the BCBCTI alert in an OraZero demo is a simulated one. Say so in the report; use BCBCTI as the alarm source, not as the product.
- **Gemini's second-round ideas:** software bill-of-materials and patch ledger for IT exporters (same family as ReleaseSeal and Pranimi, already judged hard to sell in Kosovo); audit working-paper freeze for audit firms; lab-result and consent check for private labs; loan-file freeze for microfinance institutions; a carbon passport for metal exporters (out of scope for this team).
- **"AI or real?" (team lead's idea), Perplexity's findings:** real fakes exist in Kosovo (a fake doctor advert in March 2026; election fakes caught by a fact-checker using an AI detector), but no Kosovo law requires labelling or any check, so nobody is forced to buy. AI detectors scored 44–70 on a 2026 benchmark. A registry can only prove that a known publisher registered an original at a certain time; an unregistered fake stays unlabelled. Most sellable shape: a small official-notice register for banks and institutions ("did this advert or notice really come from us?"). Gemini adds: chat and social apps strip the built-in content credentials, so an outside register still has a job. Verdict from both: weaker than the Top 3 on the 30%.
- **Shadownet (Perplexity):** public RPC `https://node.shadownet.etherlink.com`, chain 127823, blocks about 6 s, faucet once per 24 hours. Collect test coins early.
- **ChatGPT Deep Research:** finished, but its report could not be read by the manager; to be pasted in by the team lead.
